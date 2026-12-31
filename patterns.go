package main

import (
	"errors"
	"fmt"
	"math"
	"strings"
	"time"
	"unicode/utf8"
)

// MeasurementSpec describes one editable measurement of a pattern template.
type MeasurementSpec struct {
	Key     string
	Label   string
	Hint    string
	Abbr    string
	Min     float64
	Max     float64
	Default float64
}

// TemplateSpec describes a kind of pattern that the app can draft.
type TemplateSpec struct {
	Key          string
	Name         string
	Short        string
	Description  string
	Measurements []MeasurementSpec
}

// PatternInput is the payload for creating or updating a pattern.
type PatternInput struct {
	Name         string             `json:"name"`
	Template     string             `json:"template"`
	Notes        string             `json:"notes"`
	Measurements map[string]float64 `json:"measurements"`
}

// Pattern is a stored clothing pattern.
type Pattern struct {
	ID           string             `json:"id"`
	Name         string             `json:"name"`
	Template     string             `json:"template"`
	Notes        string             `json:"notes"`
	Measurements map[string]float64 `json:"measurements"`
	CreatedAt    time.Time          `json:"createdAt"`
	UpdatedAt    time.Time          `json:"updatedAt"`
}

var templates = []TemplateSpec{
	{
		Key:         "blus",
		Name:        "Blus Dasar",
		Short:       "Blus",
		Description: "Badan depan, badan belakang, dan lengan untuk blus sehari-hari.",
		Measurements: []MeasurementSpec{
			{Key: "lingkar_dada", Label: "Lingkar dada", Hint: "Dada terbesar", Abbr: "LD", Min: 60, Max: 140, Default: 88},
			{Key: "lingkar_pinggang", Label: "Lingkar pinggang", Hint: "Pinggang tersempit", Abbr: "LP", Min: 50, Max: 130, Default: 72},
			{Key: "panjang_badan", Label: "Panjang badan", Hint: "Bahu sampai pinggul", Abbr: "PB", Min: 40, Max: 80, Default: 58},
			{Key: "lebar_bahu", Label: "Lebar bahu", Hint: "Bahu kiri ke kanan", Abbr: "LB", Min: 30, Max: 52, Default: 38},
			{Key: "lingkar_lengan", Label: "Lingkar lengan atas", Hint: "Lengan atas", Abbr: "LL", Min: 20, Max: 50, Default: 28},
			{Key: "panjang_lengan", Label: "Panjang lengan", Hint: "Puncak bahu ke ujung lengan", Abbr: "PL", Min: 15, Max: 65, Default: 24},
		},
	},
	{
		Key:         "rok",
		Name:        "Rok Dasar",
		Short:       "Rok",
		Description: "Rok suai dengan potongan depan dan belakang berkupnat.",
		Measurements: []MeasurementSpec{
			{Key: "lingkar_pinggang", Label: "Lingkar pinggang", Hint: "Pinggang tersempit", Abbr: "LP", Min: 50, Max: 130, Default: 72},
			{Key: "lingkar_pinggul", Label: "Lingkar pinggul", Hint: "Pinggul terbesar", Abbr: "LPg", Min: 70, Max: 150, Default: 94},
			{Key: "panjang_rok", Label: "Panjang rok", Hint: "Pinggang ke bawah", Abbr: "PR", Min: 35, Max: 100, Default: 62},
			{Key: "tinggi_pinggul", Label: "Tinggi pinggul", Hint: "Pinggang ke pinggul", Abbr: "TP", Min: 12, Max: 28, Default: 20},
		},
	},
	{
		Key:         "lengan",
		Name:        "Lengan Dasar",
		Short:       "Lengan",
		Description: "Pola lengan dengan puncak lengan yang bisa diatur.",
		Measurements: []MeasurementSpec{
			{Key: "lingkar_lengan", Label: "Lingkar lengan atas", Hint: "Lengan atas", Abbr: "LL", Min: 20, Max: 50, Default: 30},
			{Key: "panjang_lengan", Label: "Panjang lengan", Hint: "Puncak ke ujung lengan", Abbr: "PL", Min: 15, Max: 65, Default: 55},
			{Key: "lingkar_pergelangan", Label: "Lingkar pergelangan", Hint: "Pergelangan tangan", Abbr: "LPr", Min: 14, Max: 40, Default: 24},
			{Key: "tinggi_puncak", Label: "Tinggi puncak lengan", Hint: "Puncak ke ketiak", Abbr: "TPu", Min: 8, Max: 22, Default: 14},
		},
	},
}

func templateByKey(key string) (TemplateSpec, bool) {
	for _, t := range templates {
		if t.Key == key {
			return t, true
		}
	}
	return TemplateSpec{}, false
}

func defaultMeasurements(t TemplateSpec) map[string]float64 {
	out := make(map[string]float64, len(t.Measurements))
	for _, m := range t.Measurements {
		out[m.Key] = m.Default
	}
	return out
}

func formatNumber(v float64) string {
	return strings.TrimRight(strings.TrimRight(fmt.Sprintf("%.1f", v), "0"), ".")
}

// normalizeInput cleans the input and fills measurements that were not sent
// with the defaults of the chosen template.
func normalizeInput(in PatternInput) (PatternInput, error) {
	in.Name = strings.Join(strings.Fields(in.Name), " ")
	if in.Name == "" {
		return in, errors.New("Nama pola wajib diisi.")
	}
	if utf8.RuneCountInString(in.Name) > 80 {
		return in, errors.New("Nama pola maksimal 80 karakter.")
	}

	in.Notes = strings.TrimSpace(in.Notes)
	if utf8.RuneCountInString(in.Notes) > 500 {
		return in, errors.New("Catatan maksimal 500 karakter.")
	}

	in.Template = strings.ToLower(strings.TrimSpace(in.Template))
	spec, ok := templateByKey(in.Template)
	if !ok {
		return in, errors.New("Jenis pola tidak dikenal. Pilih blus, rok, atau lengan.")
	}

	clean := make(map[string]float64, len(spec.Measurements))
	for _, ms := range spec.Measurements {
		v, sent := in.Measurements[ms.Key]
		if !sent {
			v = ms.Default
		}
		if math.IsNaN(v) || math.IsInf(v, 0) {
			return in, fmt.Errorf("%s harus berupa angka.", ms.Label)
		}
		if v < ms.Min || v > ms.Max {
			return in, fmt.Errorf("%s harus antara %s dan %s cm.", ms.Label, formatNumber(ms.Min), formatNumber(ms.Max))
		}
		clean[ms.Key] = math.Round(v*10) / 10
	}
	for key := range in.Measurements {
		if _, exists := clean[key]; !exists {
			return in, fmt.Errorf("Ukuran tidak dikenal untuk jenis pola ini: %s.", key)
		}
	}
	in.Measurements = clean
	return in, nil
}

func seedPatterns(now time.Time) []Pattern {
	seed := func(id, name, tmpl, notes string, measurements map[string]float64, createdAgo, updatedAgo time.Duration) Pattern {
		return Pattern{
			ID:           id,
			Name:         name,
			Template:     tmpl,
			Notes:        notes,
			Measurements: measurements,
			CreatedAt:    now.Add(-createdAgo),
			UpdatedAt:    now.Add(-updatedAgo),
		}
	}

	return []Pattern{
		seed("contoh-blus", "Blus Klasik Wanita", "blus",
			"Blus lengan pendek dengan siluet semi-fit. Cocok untuk kain katun atau linen.",
			map[string]float64{
				"lingkar_dada":     90,
				"lingkar_pinggang": 74,
				"panjang_badan":    59,
				"lebar_bahu":       38.5,
				"lingkar_lengan":   29,
				"panjang_lengan":   25,
			},
			7*24*time.Hour, 2*time.Hour),
		seed("contoh-rok", "Rok A-line Kantor", "rok",
			"Rok suai dengan sedikit flare di bagian bawah. Tambahkan ritsleting di tengah belakang.",
			map[string]float64{
				"lingkar_pinggang": 72,
				"lingkar_pinggul":  96,
				"panjang_rok":      64,
				"tinggi_pinggul":   20,
			},
			4*24*time.Hour, 26*time.Hour),
		seed("contoh-lengan", "Lengan Panjang Dasar", "lengan",
			"Pola lengan panjang dasar dengan puncak lengan sedang. Bisa dikembangkan untuk variasi balon.",
			map[string]float64{
				"lingkar_lengan":      32,
				"panjang_lengan":      56,
				"lingkar_pergelangan": 24,
				"tinggi_puncak":       15,
			},
			11*24*time.Hour, 3*24*time.Hour),
	}
}
