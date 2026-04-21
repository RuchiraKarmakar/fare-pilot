import type { GeoLocation } from "./useGeocode";
import { MAPBOX_TOKEN } from "./useLocationSearch";

export interface RouteData {
  distance: number; // meters
  duration: number; // seconds
  geometry: [number, number][]; // [lat, lng] pairs
}

export const fetchRoute = async (
  pickup: GeoLocation,
  dropoff: GeoLocation
): Promise<RouteData | null> => {
  try {
    const res = await fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${pickup.lng},${pickup.lat};${dropoff.lng},${dropoff.lat}?overview=full&geometries=geojson&access_token=${MAPBOX_TOKEN}`
    );
    const data = await res.json();
    if (!data.routes || data.routes.length === 0) return null;
    const route = data.routes[0];
    // GeoJSON coords are [lng, lat], flip to [lat, lng] for Leaflet
    const geometry: [number, number][] = route.geometry.coordinates.map(
      (c: [number, number]) => [c[1], c[0]]
    );
    return {
      distance: route.distance,
      duration: route.duration,
      geometry,
    };
  } catch {
    return null;
  }
};
