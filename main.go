package main

import (
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"
	"time"
)

//go:embed all:static
var embeddedStatic embed.FS

// Server holds the HTTP handlers of the app.
type Server struct {
	store *Store
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}
	dataDir := os.Getenv("DATA_DIR")
	if dataDir == "" {
		dataDir = "data"
	}

	store, err := NewStore(filepath.Join(dataDir, "patterns.json"))
	if err != nil {
		log.Fatalf("Gagal membuka data pola: %v", err)
	}

	handler, err := newHandler(store)
	if err != nil {
		log.Fatalf("Gagal menyiapkan aplikasi: %v", err)
	}

	httpServer := &http.Server{
		Addr:              ":" + port,
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	log.Printf("Jelujur berjalan di http://localhost:%s", port)
	if err := httpServer.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatalf("Server berhenti: %v", err)
	}
}

func newHandler(store *Store) (http.Handler, error) {
	s := &Server{store: store}

	api := http.NewServeMux()
	api.HandleFunc("GET /api/patterns", s.handleList)
	api.HandleFunc("POST /api/patterns", s.handleCreate)
	api.HandleFunc("GET /api/patterns/{id}", s.handleGet)
	api.HandleFunc("PUT /api/patterns/{id}", s.handleUpdate)
	api.HandleFunc("DELETE /api/patterns/{id}", s.handleDelete)
	api.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusNotFound, "Endpoint tidak ditemukan.")
	})

	staticFS, err := fs.Sub(embeddedStatic, "static")
	if err != nil {
		return nil, fmt.Errorf("static files: %w", err)
	}

	root := http.NewServeMux()
	root.Handle("/api/", api)
	root.Handle("/", spaHandler(staticFS))
	return root, nil
}

func (s *Server) handleList(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, s.store.List())
}

func (s *Server) handleGet(w http.ResponseWriter, r *http.Request) {
	p, err := s.store.Get(r.PathValue("id"))
	if errors.Is(err, errNotFound) {
		writeError(w, http.StatusNotFound, "Pola tidak ditemukan.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Pola gagal dimuat.")
		return
	}
	writeJSON(w, http.StatusOK, p)
}

func (s *Server) handleCreate(w http.ResponseWriter, r *http.Request) {
	in, err := decodeInput(w, r)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	in, err = normalizeInput(in)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	p, err := s.store.Create(in)
	if err != nil {
		log.Printf("create pattern: %v", err)
		writeError(w, http.StatusInternalServerError, "Pola gagal disimpan.")
		return
	}
	writeJSON(w, http.StatusCreated, p)
}

func (s *Server) handleUpdate(w http.ResponseWriter, r *http.Request) {
	in, err := decodeInput(w, r)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	in, err = normalizeInput(in)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	p, err := s.store.Update(r.PathValue("id"), in)
	if errors.Is(err, errNotFound) {
		writeError(w, http.StatusNotFound, "Pola tidak ditemukan.")
		return
	}
	if err != nil {
		log.Printf("update pattern: %v", err)
		writeError(w, http.StatusInternalServerError, "Perubahan pola gagal disimpan.")
		return
	}
	writeJSON(w, http.StatusOK, p)
}

func (s *Server) handleDelete(w http.ResponseWriter, r *http.Request) {
	err := s.store.Delete(r.PathValue("id"))
	if errors.Is(err, errNotFound) {
		writeError(w, http.StatusNotFound, "Pola tidak ditemukan.")
		return
	}
	if err != nil {
		log.Printf("delete pattern: %v", err)
		writeError(w, http.StatusInternalServerError, "Pola gagal dihapus.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func decodeInput(w http.ResponseWriter, r *http.Request) (PatternInput, error) {
	var in PatternInput
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)

	dec := json.NewDecoder(r.Body)
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		var tooLarge *http.MaxBytesError
		var syntaxErr *json.SyntaxError
		var typeErr *json.UnmarshalTypeError
		switch {
		case errors.As(err, &tooLarge):
			return in, errors.New("Data yang dikirim terlalu besar.")
		case errors.As(err, &syntaxErr), errors.As(err, &typeErr), errors.Is(err, io.EOF):
			return in, errors.New("Format data tidak valid.")
		case strings.HasPrefix(err.Error(), "json: unknown field"):
			return in, errors.New("Data berisi kolom yang tidak dikenal.")
		default:
			return in, errors.New("Format data tidak valid.")
		}
	}
	if err := dec.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return in, errors.New("Format data tidak valid.")
	}
	return in, nil
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(v); err != nil {
		log.Printf("write response: %v", err)
	}
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

// spaHandler serves files from the embedded static folder. Unknown paths
// without a file extension get index.html so the browser can handle client
// routes such as /pola/<id>.
func spaHandler(staticFS fs.FS) http.Handler {
	fileServer := http.FileServerFS(staticFS)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			w.Header().Set("Allow", "GET, HEAD")
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}

		name := strings.TrimPrefix(path.Clean("/"+r.URL.Path), "/")
		if name == "" {
			w.Header().Set("Cache-Control", "no-cache")
			r2 := r.Clone(r.Context())
			r2.URL.Path = "/"
			fileServer.ServeHTTP(w, r2)
			return
		}

		if f, err := staticFS.Open(name); err == nil {
			f.Close()
			if strings.HasPrefix(name, "fonts/") {
				w.Header().Set("Cache-Control", "public, max-age=86400")
			} else {
				w.Header().Set("Cache-Control", "no-cache")
			}
			fileServer.ServeHTTP(w, r)
			return
		}

		// A missing asset should be a real 404, not the app page.
		if path.Ext(name) != "" {
			http.NotFound(w, r)
			return
		}

		w.Header().Set("Cache-Control", "no-cache")
		r2 := r.Clone(r.Context())
		r2.URL.Path = "/"
		fileServer.ServeHTTP(w, r2)
	})
}
