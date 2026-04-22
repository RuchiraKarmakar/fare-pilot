import { useState, useCallback, useEffect, useRef } from "react";

const MAPBOX_TOKEN = "pk.eyJ1IjoicnVoaTEyMyIsImEiOiJjbW84dmxkYzgwMnJ5MnBzOGNlNmFqcDBxIn0.JIN7J8r7jo8bNOvI6evzRg";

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
  { name: "Patia", displayName: "Patia, Bhubaneswar, Odisha", lat: 20.3559, lng: 85.8189 },
  { name: "Saheed Nagar", displayName: "Saheed Nagar, Bhubaneswar, Odisha", lat: 20.2862, lng: 85.8467 },
  { name: "Jaydev Vihar", displayName: "Jaydev Vihar, Bhubaneswar, Odisha", lat: 20.2965, lng: 85.8147 },
  { name: "Nayapalli", displayName: "Nayapalli, Bhubaneswar, Odisha", lat: 20.3013, lng: 85.8015 },
  { name: "Rasulgarh", displayName: "Rasulgarh, Bhubaneswar, Odisha", lat: 20.2950, lng: 85.8650 },
  { name: "Kalinga Stadium", displayName: "Kalinga Stadium, Bhubaneswar, Odisha", lat: 20.2867, lng: 85.8194 },
  { name: "AIIMS Bhubaneswar", displayName: "AIIMS Bhubaneswar, Sijua, Odisha", lat: 20.2359, lng: 85.7747 },
  { name: "Infocity", displayName: "Infocity, Chandrasekharpur, Bhubaneswar", lat: 20.3390, lng: 85.8086 },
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
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&country=IN&limit=8&bbox=85.7004,20.1736,85.9764,20.4178&proximity=85.8245,20.2961&types=place,locality,neighborhood,address,poi&language=en`;

        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();

        if (!controller.signal.aborted && data.features) {
          setSuggestions(
            data.features.map((f: any) => ({
              name: f.text || f.place_name.split(",")[0],
              displayName: f.place_name,
              lat: f.center[1],
              lng: f.center[0],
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

export { MAPBOX_TOKEN };
