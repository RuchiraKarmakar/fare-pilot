import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { fetchRoute, type RouteData } from "@/hooks/useOSRM";
import { MAPBOX_TOKEN } from "@/hooks/useLocationSearch";
import type { GeoLocation } from "@/hooks/useGeocode";

mapboxgl.accessToken = MAPBOX_TOKEN;

interface RouteMapProps {
  pickupLocation: GeoLocation;
  dropoffLocation: GeoLocation;
}

const RouteMap = ({ pickupLocation, dropoffLocation }: RouteMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<mapboxgl.Map | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteData | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    const map = new mapboxgl.Map({
      container: mapRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: [
        (pickupLocation.lng + dropoffLocation.lng) / 2,
        (pickupLocation.lat + dropoffLocation.lat) / 2,
      ],
      zoom: 12,
    });
    mapInstance.current = map;

    // Pickup marker
    const pickupEl = document.createElement("div");
    pickupEl.innerHTML = `<div style="width:32px;height:32px;border-radius:50%;background:hsl(160,84%,44%);display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px hsl(160,84%,44%,0.5)"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0a0c10" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`;
    new mapboxgl.Marker({ element: pickupEl })
      .setLngLat([pickupLocation.lng, pickupLocation.lat])
      .addTo(map);

    // Dropoff marker
    const dropoffEl = document.createElement("div");
    dropoffEl.innerHTML = `<div style="width:32px;height:32px;border-radius:50%;background:hsl(45,96%,58%);display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px hsl(45,96%,58%,0.5)"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0a0c10" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg></div>`;
    new mapboxgl.Marker({ element: dropoffEl })
      .setLngLat([dropoffLocation.lng, dropoffLocation.lat])
      .addTo(map);

    map.on("load", () => {
      fetchRoute(pickupLocation, dropoffLocation).then((route) => {
        if (!mapInstance.current) return;
        if (route) {
          setRouteInfo(route);
          const geojsonCoords = route.geometry.map(([lat, lng]) => [lng, lat]);
          map.addSource("route", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: { type: "LineString", coordinates: geojsonCoords },
            },
          });
          map.addLayer({
            id: "route",
            type: "line",
            source: "route",
            layout: { "line-join": "round", "line-cap": "round" },
            paint: { "line-color": "hsl(160, 84%, 44%)", "line-width": 4, "line-opacity": 0.8 },
          });
          const bounds = new mapboxgl.LngLatBounds();
          geojsonCoords.forEach((c: number[]) => bounds.extend(c as [number, number]));
          map.fitBounds(bounds, { padding: 50 });
        } else {
          const bounds = new mapboxgl.LngLatBounds()
            .extend([pickupLocation.lng, pickupLocation.lat])
            .extend([dropoffLocation.lng, dropoffLocation.lat]);
          map.fitBounds(bounds, { padding: 50 });
        }
      });
    });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [pickupLocation, dropoffLocation]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-6 rounded-2xl overflow-hidden border border-border shadow-card"
    >
      {routeInfo && (
        <div className="bg-card px-4 py-3 flex items-center justify-center gap-4 sm:gap-8 border-b border-border">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Distance</span>
            <span className="text-xl font-display font-bold text-foreground">{(routeInfo.distance / 1000).toFixed(1)} <span className="text-sm font-medium text-muted-foreground">km</span></span>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Travel Time</span>
            <span className="text-xl font-display font-bold text-foreground">{Math.round(routeInfo.duration / 60)} <span className="text-sm font-medium text-muted-foreground">min</span></span>
          </div>
        </div>
      )}
      {!routeInfo && (
        <div className="bg-card px-4 py-3 flex items-center justify-center gap-2 border-b border-border">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Calculating route…</span>
        </div>
      )}
      <div className="bg-card/80 px-4 py-2 flex items-center justify-between border-b border-border">
        <h3 className="font-display font-semibold text-foreground text-sm">Route Map</h3>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-primary" />
            Pickup
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-accent" />
            Drop-off
          </span>
        </div>
      </div>
      <div ref={mapRef} className="h-[250px] sm:h-[350px] w-full" />
    </motion.div>
  );
};

export default RouteMap;
