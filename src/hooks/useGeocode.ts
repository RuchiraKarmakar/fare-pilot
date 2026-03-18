import { useState, useCallback, useEffect, useRef } from "react";

export interface GeoLocation {
  lat: number;
  lng: number;
  name: string;
}

export interface GeocodeSuggestion {
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
  address?: {
    road?: string;
    suburb?: string;
    city?: string;
    state?: string;
    postcode?: string;
    [key: string]: string | undefined;
  };
}

interface UserPosition {
  lat: number;
  lng: number;
}

let cachedPosition: UserPosition | null = null;
let positionRequested = false;

function requestUserPosition() {
  if (positionRequested) return;
  positionRequested = true;
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        cachedPosition = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      },
      () => { /* silent fail */ },
      { timeout: 5000, maximumAge: 300000 }
    );
  }
}

// Rate limiter: max 1 request per second for Nominatim
let lastRequestTime = 0;

export const useGeocode = () => {
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    requestUserPosition();
  }, []);

  const search = useCallback(async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    // Cancel previous in-flight request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Enforce 1 req/sec rate limit
    const now = Date.now();
    const wait = Math.max(0, 1000 - (now - lastRequestTime));
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));

    setLoading(true);
    try {
      let url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=8&countrycodes=in&addressdetails=1&namedetails=1`;

      // Bias toward user's location with a ~50km viewbox
      if (cachedPosition) {
        const { lat, lng } = cachedPosition;
        url += `&viewbox=${lng - 0.5},${lat + 0.5},${lng + 0.5},${lat - 0.5}&bounded=0`;
      }

      lastRequestTime = Date.now();
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { "User-Agent": "RideCompareIndia/1.0" },
      });
      const data: GeocodeSuggestion[] = await res.json();
      if (!controller.signal.aborted) {
        setSuggestions(data);
      }
    } catch (e: any) {
      if (e?.name !== "AbortError") setSuggestions([]);
    }
    if (!controller.signal.aborted) setLoading(false);
  }, []);

  const clearSuggestions = useCallback(() => setSuggestions([]), []);

  return { suggestions, loading, search, clearSuggestions };
};

export const geocode = async (address: string): Promise<GeoLocation | null> => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=in`,
      { headers: { "User-Agent": "RideCompareIndia/1.0" } }
    );
    const data = await res.json();
    if (data.length === 0) return null;
    return { lat: +data[0].lat, lng: +data[0].lon, name: data[0].display_name };
  } catch {
    return null;
  }
};
