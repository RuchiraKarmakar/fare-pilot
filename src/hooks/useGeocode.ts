import { useState, useCallback, useRef } from "react";
import { MAPBOX_TOKEN } from "./useLocationSearch";

export interface GeoLocation {
  lat: number;
  lng: number;
  name: string;
}

export const useGeocode = () => {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=in&limit=8`;
      const res = await fetch(url, {
        signal: controller.signal,
      });
      const data = await res.json();
      if (!controller.signal.aborted) {
        setSuggestions(data.features || []);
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
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${MAPBOX_TOKEN}&country=in&limit=1`
    );
    const data = await res.json();
    if (!data.features || data.features.length === 0) return null;
    const f = data.features[0];
    return { lat: f.center[1], lng: f.center[0], name: f.place_name };
  } catch {
    return null;
  }
};
