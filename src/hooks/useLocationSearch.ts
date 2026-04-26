import { useState, useCallback, useEffect, useRef } from "react";

const MAPBOX_TOKEN = (import.meta.env.VITE_MAPBOX_TOKEN as string | undefined) ?? "";

if (!MAPBOX_TOKEN && typeof window !== "undefined") {
  // eslint-disable-next-line no-console
  console.warn(
    "VITE_MAPBOX_TOKEN is not set. Add it in your environment to enable Mapbox geocoding, directions, and maps."
  );
}

// Default bias: Bhubaneswar, Odisha
const DEFAULT_PROXIMITY = { lat: 20.2961, lng: 85.8245 };

export interface PlaceSuggestion {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
}

export const POPULAR_BHUBANESWAR: PlaceSuggestion[] = [
  { name: "Bhubaneswar Railway Station", displayName: "Bhubaneswar Railway Station, Bhubaneswar, Odisha", lat: 20.2706, lng: 85.8399 },
  { name: "Biju Patnaik Airport", displayName: "Biju Patnaik International Airport, Bhubaneswar", lat: 20.2444, lng: 85.8178 },
  { name: "Baramunda Bus Stand", displayName: "Baramunda Bus Stand, Bhubaneswar, Odisha", lat: 20.2753, lng: 85.7932 },
  { name: "Patia", displayName: "Patia, Bhubaneswar, Odisha", lat: 20.3559, lng: 85.8189 },
  { name: "Saheed Nagar", displayName: "Saheed Nagar, Bhubaneswar, Odisha", lat: 20.2862, lng: 85.8467 },
  { name: "Jaydev Vihar", displayName: "Jaydev Vihar, Bhubaneswar, Odisha", lat: 20.2965, lng: 85.8147 },
  { name: "Nayapalli", displayName: "Nayapalli, Bhubaneswar, Odisha", lat: 20.3013, lng: 85.8015 },
  { name: "Rasulgarh", displayName: "Rasulgarh, Bhubaneswar, Odisha", lat: 20.2950, lng: 85.8650 },
  { name: "Mancheswar", displayName: "Mancheswar, Bhubaneswar, Odisha", lat: 20.3100, lng: 85.8600 },
  { name: "Kalinga Nagar", displayName: "Kalinga Nagar, Bhubaneswar, Odisha", lat: 20.2800, lng: 85.8300 },
  { name: "VSS Nagar", displayName: "VSS Nagar, Bhubaneswar, Odisha", lat: 20.2830, lng: 85.8420 },
  { name: "Bomikhal", displayName: "Bomikhal, Bhubaneswar, Odisha", lat: 20.2880, lng: 85.8530 },
  { name: "Khandagiri", displayName: "Khandagiri, Bhubaneswar, Odisha", lat: 20.2557, lng: 85.7762 },
  { name: "Udayagiri", displayName: "Udayagiri, Bhubaneswar, Odisha", lat: 20.2550, lng: 85.7800 },
  { name: "Tamando", displayName: "Tamando, Bhubaneswar, Odisha", lat: 20.3200, lng: 85.7700 },
  { name: "Infocity", displayName: "Infocity, Chandrasekharpur, Bhubaneswar", lat: 20.3390, lng: 85.8086 },
  { name: "Chandrasekharpur", displayName: "Chandrasekharpur, Bhubaneswar, Odisha", lat: 20.3350, lng: 85.8150 },
  { name: "Niladri Vihar", displayName: "Niladri Vihar, Bhubaneswar, Odisha", lat: 20.3250, lng: 85.8350 },
  { name: "Dumduma", displayName: "Dumduma, Bhubaneswar, Odisha", lat: 20.2600, lng: 85.8200 },
  { name: "Aiginia", displayName: "Aiginia, Bhubaneswar, Odisha", lat: 20.2500, lng: 85.8350 },
  { name: "AIIMS Bhubaneswar", displayName: "AIIMS Bhubaneswar, Sijua, Odisha", lat: 20.2359, lng: 85.7747 },
  { name: "KIMS Hospital", displayName: "KIMS Hospital, Bhubaneswar, Odisha", lat: 20.2910, lng: 85.8240 },
  { name: "Sum Hospital", displayName: "Sum Hospital, Bhubaneswar, Odisha", lat: 20.3000, lng: 85.8170 },
  { name: "Capital Hospital", displayName: "Capital Hospital, Bhubaneswar, Odisha", lat: 20.2720, lng: 85.8380 },
  { name: "Kalinga Stadium", displayName: "Kalinga Stadium, Bhubaneswar, Odisha", lat: 20.2867, lng: 85.8194 },
  { name: "Janpath", displayName: "Janpath, Bhubaneswar, Odisha", lat: 20.2780, lng: 85.8400 },
  { name: "Master Canteen", displayName: "Master Canteen, Bhubaneswar, Odisha", lat: 20.2730, lng: 85.8410 },
  { name: "Rupali Square", displayName: "Rupali Square, Bhubaneswar, Odisha", lat: 20.2850, lng: 85.8450 },
  { name: "Vani Vihar", displayName: "Vani Vihar, Bhubaneswar, Odisha", lat: 20.2990, lng: 85.8390 },
  { name: "Unit 1", displayName: "Unit 1, Bhubaneswar, Odisha", lat: 20.2730, lng: 85.8340 },
  { name: "Unit 2", displayName: "Unit 2, Bhubaneswar, Odisha", lat: 20.2760, lng: 85.8360 },
  { name: "Unit 3", displayName: "Unit 3, Bhubaneswar, Odisha", lat: 20.2720, lng: 85.8300 },
  { name: "Unit 4", displayName: "Unit 4, Bhubaneswar, Odisha", lat: 20.2700, lng: 85.8280 },
  { name: "Unit 6", displayName: "Unit 6, Bhubaneswar, Odisha", lat: 20.2680, lng: 85.8260 },
  { name: "Unit 9", displayName: "Unit 9, Bhubaneswar, Odisha", lat: 20.2810, lng: 85.8380 },
  { name: "Satya Nagar", displayName: "Satya Nagar, Bhubaneswar, Odisha", lat: 20.2870, lng: 85.8430 },
  { name: "Old Town", displayName: "Old Town, Bhubaneswar, Odisha", lat: 20.2470, lng: 85.8340 },
  { name: "Lingaraj Temple", displayName: "Lingaraj Temple, Bhubaneswar, Odisha", lat: 20.2385, lng: 85.8318 },
  { name: "Ekamra Haat", displayName: "Ekamra Haat, Bhubaneswar, Odisha", lat: 20.2640, lng: 85.8200 },
  { name: "Rajmahal Square", displayName: "Rajmahal Square, Bhubaneswar, Odisha", lat: 20.2670, lng: 85.8390 },
];

let cachedProximity = { ...DEFAULT_PROXIMITY };
let geoRequested = false;

function requestGeo() {
  if (geoRequested) return;
  geoRequested = true;
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        cachedProximity = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      },
      () => {},
      { timeout: 5000, maximumAge: 300000 }
    );
  }
}

export const useLocationSearch = () => {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    requestGeo();
  }, []);

  const search = useCallback((query: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      try {
        // 1. Local matches first
        const q = query.toLowerCase();
        const localMatches = POPULAR_BHUBANESWAR.filter(
          (s) => s.name.toLowerCase().includes(q) || s.displayName.toLowerCase().includes(q)
        );

        // 2. Mapbox results
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=IN&limit=8&bbox=85.7004,20.1736,85.9764,20.4178&proximity=85.8245,20.2961&types=place,locality,neighborhood,address,poi&language=en`;

        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();

        if (!controller.signal.aborted) {
          const mapboxResults: PlaceSuggestion[] = (data.features || []).map((f: any) => ({
            name: f.text || f.place_name.split(",")[0],
            displayName: f.place_name,
            lat: f.center[1],
            lng: f.center[0],
          }));

          // 3. Merge: local first, then mapbox without duplicates
          const seen = new Set(localMatches.map((s) => s.name.toLowerCase()));
          const deduped = mapboxResults.filter((s) => !seen.has(s.name.toLowerCase()));
          setSuggestions([...localMatches, ...deduped]);
        }
      } catch (e: any) {
        if (e?.name !== "AbortError") {
          // On network error, still show local matches
          const q2 = query.toLowerCase();
          setSuggestions(POPULAR_BHUBANESWAR.filter(
            (s) => s.name.toLowerCase().includes(q2) || s.displayName.toLowerCase().includes(q2)
          ));
        }
      }
      if (!controller.signal.aborted) setLoading(false);
    }, 400);
  }, []);

  const clear = useCallback(() => setSuggestions([]), []);

  return { suggestions, loading, search, clear };
};

export { MAPBOX_TOKEN };
