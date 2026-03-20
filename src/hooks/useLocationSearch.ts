import { useState, useCallback, useEffect, useRef } from "react";

export interface PlaceSuggestion {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
}

interface UserCoords {
  lat: number;
  lng: number;
}

let cachedCoords: UserCoords | null = null;
let coordsRequested = false;

function requestCoords() {
  if (coordsRequested) return;
  coordsRequested = true;
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        cachedCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      },
      () => {},
      { timeout: 5000, maximumAge: 300000 }
    );
  }
}

let lastRequestTime = 0;

export const useLocationSearch = () => {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    requestCoords();
  }, []);

  const search = useCallback((query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      // Enforce 1 req/sec rate limit
      const now = Date.now();
      const wait = Math.max(0, 1000 - (now - lastRequestTime));
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));

      setLoading(true);
      try {
        let url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&countrycodes=in&format=json&limit=8&addressdetails=1`;

        if (cachedCoords) {
          const { lat, lng } = cachedCoords;
          url += `&viewbox=${lng - 0.5},${lat + 0.5},${lng + 0.5},${lat - 0.5}&bounded=0`;
        }

        lastRequestTime = Date.now();
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            "Accept-Language": "en",
            "User-Agent": "RideWise/1.0",
          },
        });
        const data = await res.json();

        if (!controller.signal.aborted) {
          setSuggestions(
            data.map((item: any) => ({
              name: item.display_name.split(",").slice(0, 3).join(", ").trim(),
              displayName: item.display_name,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
            }))
          );
        }
      } catch (e: any) {
        if (e?.name !== "AbortError") setSuggestions([]);
      }
      if (!controller.signal.aborted) setLoading(false);
    }, 400);
  }, []);

  const clear = useCallback(() => setSuggestions([]), []);

  return { suggestions, loading, search, clear };
};
