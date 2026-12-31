package main

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"sync"
	"time"
)

var errNotFound = errors.New("pattern not found")

// Store keeps the patterns in memory and writes them to a JSON file.
type Store struct {
	mu       sync.RWMutex
	file     string
	patterns []Pattern
}

// NewStore loads the pattern file. When the file does not exist yet, the store
// starts with three example patterns so the list is not empty on first run.
func NewStore(file string) (*Store, error) {
	s := &Store{file: file}

	raw, err := os.ReadFile(file)
	switch {
	case errors.Is(err, os.ErrNotExist):
		s.patterns = seedPatterns(time.Now().UTC())
		if err := s.saveLocked(); err != nil {
			return nil, fmt.Errorf("write seed data: %w", err)
		}
		return s, nil
	case err != nil:
		return nil, fmt.Errorf("read pattern file: %w", err)
	}

	if len(raw) == 0 {
		s.patterns = []Pattern{}
		return s, nil
	}
	if err := json.Unmarshal(raw, &s.patterns); err != nil {
		return nil, fmt.Errorf("parse pattern file: %w", err)
	}
	if s.patterns == nil {
		s.patterns = []Pattern{}
	}
	return s, nil
}

// List returns all patterns, most recently updated first.
func (s *Store) List() []Pattern {
	s.mu.RLock()
	defer s.mu.RUnlock()

	out := make([]Pattern, len(s.patterns))
	copy(out, s.patterns)
	sort.SliceStable(out, func(i, j int) bool {
		return out[i].UpdatedAt.After(out[j].UpdatedAt)
	})
	return out
}

// Get returns one pattern by ID.
func (s *Store) Get(id string) (Pattern, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, p := range s.patterns {
		if p.ID == id {
			return p, nil
		}
	}
	return Pattern{}, errNotFound
}

// Create adds a new pattern with a fresh ID.
func (s *Store) Create(in PatternInput) (Pattern, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	id, err := s.newIDLocked()
	if err != nil {
		return Pattern{}, err
	}
	now := time.Now().UTC()
	p := Pattern{
		ID:           id,
		Name:         in.Name,
		Template:     in.Template,
		Notes:        in.Notes,
		Measurements: in.Measurements,
		CreatedAt:    now,
		UpdatedAt:    now,
	}

	s.patterns = append(s.patterns, p)
	if err := s.saveLocked(); err != nil {
		s.patterns = s.patterns[:len(s.patterns)-1]
		return Pattern{}, err
	}
	return p, nil
}

// Update replaces the editable fields of an existing pattern.
func (s *Store) Update(id string, in PatternInput) (Pattern, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for i := range s.patterns {
		if s.patterns[i].ID != id {
			continue
		}
		old := s.patterns[i]
		updated := old
		updated.Name = in.Name
		updated.Template = in.Template
		updated.Notes = in.Notes
		updated.Measurements = in.Measurements
		updated.UpdatedAt = time.Now().UTC()

		s.patterns[i] = updated
		if err := s.saveLocked(); err != nil {
			s.patterns[i] = old
			return Pattern{}, err
		}
		return updated, nil
	}
	return Pattern{}, errNotFound
}

// Delete removes a pattern by ID.
func (s *Store) Delete(id string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	for i, p := range s.patterns {
		if p.ID != id {
			continue
		}
		old := s.patterns
		next := make([]Pattern, 0, len(old)-1)
		next = append(next, old[:i]...)
		next = append(next, old[i+1:]...)

		s.patterns = next
		if err := s.saveLocked(); err != nil {
			s.patterns = old
			return err
		}
		return nil
	}
	return errNotFound
}

func (s *Store) newIDLocked() (string, error) {
	for attempt := 0; attempt < 5; attempt++ {
		buf := make([]byte, 6)
		if _, err := rand.Read(buf); err != nil {
			return "", fmt.Errorf("generate id: %w", err)
		}
		id := hex.EncodeToString(buf)
		unique := true
		for _, p := range s.patterns {
			if p.ID == id {
				unique = false
				break
			}
		}
		if unique {
			return id, nil
		}
	}
	return "", errors.New("could not generate a unique id")
}

// saveLocked writes the data atomically: write a temp file, then rename it.
// The caller must hold s.mu.
func (s *Store) saveLocked() error {
	dir := filepath.Dir(s.file)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return fmt.Errorf("create data directory: %w", err)
	}
	raw, err := json.MarshalIndent(s.patterns, "", "  ")
	if err != nil {
		return fmt.Errorf("encode patterns: %w", err)
	}
	raw = append(raw, '\n')

	tmp, err := os.CreateTemp(dir, ".patterns-*.tmp")
	if err != nil {
		return fmt.Errorf("create temp file: %w", err)
	}
	tmpName := tmp.Name()
	cleanup := func() {
		tmp.Close()
		os.Remove(tmpName)
	}
	if _, err := tmp.Write(raw); err != nil {
		cleanup()
		return fmt.Errorf("write patterns: %w", err)
	}
	if err := tmp.Chmod(0o644); err != nil {
		cleanup()
		return fmt.Errorf("set file mode: %w", err)
	}
	if err := tmp.Close(); err != nil {
		os.Remove(tmpName)
		return fmt.Errorf("close temp file: %w", err)
	}
	if err := os.Rename(tmpName, s.file); err != nil {
		os.Remove(tmpName)
		return fmt.Errorf("replace pattern file: %w", err)
	}
	return nil
}
