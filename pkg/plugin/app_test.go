package plugin

import (
	"testing"
	"time"
)

func TestCacheLifetime(t *testing.T) {
	cases := []struct {
		name string
		in   time.Duration
		want time.Duration
	}{
		{"missing falls back to default", 0, defaultTokenLifetime},
		{"negative falls back to default", -time.Second, defaultTokenLifetime},
		{"long lifetime keeps a buffer", 12 * time.Hour, 12*time.Hour - tokenExpiryBuffer},
		{"short lifetime is halved", 90 * time.Second, 45 * time.Second},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := cacheLifetime(c.in); got != c.want {
				t.Fatalf("cacheLifetime(%v) = %v, want %v", c.in, got, c.want)
			}
		})
	}
}
