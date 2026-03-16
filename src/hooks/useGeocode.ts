import { useState, useCallback } from "react";

export interface GeoLocation {
  lat: number;
  lng: number;
  name: string;
}

export interface GeocodeSuggestion {
  display_name: string;
  lat: string;
  lon: string;
}

export const useGeocode = () => {
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (query: string) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&countrycodes=in`
      );
      const data: GeocodeSuggestion[] = await res.json();
      setSuggestions(data);
    } catch {
      setSuggestions([]);
    }
    setLoading(false);
  }, []);

  const clearSuggestions = useCallback(() => setSuggestions([]), []);

  return { suggestions, loading, search, clearSuggestions };
};

export const geocode = async (address: string): Promise<GeoLocation | null> => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=in`
    );
    const data = await res.json();
    if (data.length === 0) return null;
    return { lat: +data[0].lat, lng: +data[0].lon, name: data[0].display_name };
  } catch {
    return null;
  }
};
