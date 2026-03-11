import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { motion } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";

interface RouteMapProps {
  pickup: string;
  dropoff: string;
}

// Generate deterministic pseudo-random coords from a string
const stringToCoords = (str: string, baseLat: number, baseLng: number): [number, number] => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  const latOffset = ((hash % 100) / 100) * 0.08 - 0.04;
  const lngOffset = (((hash >> 8) % 100) / 100) * 0.08 - 0.04;
  return [baseLat + latOffset, baseLng + lngOffset];
};

const RouteMap = ({ pickup, dropoff }: RouteMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Bangalore center as base
    const pickupCoords = stringToCoords(pickup, 12.9716, 77.5946);
    const dropoffCoords = stringToCoords(dropoff, 12.9716, 77.5946);

    if (mapInstance.current) {
      mapInstance.current.remove();
    }

    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false,
    });
    mapInstance.current = map;

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
    }).addTo(map);

    // Custom icons
    const pickupIcon = L.divIcon({
      className: "custom-marker",
      html: `<div style="width:32px;height:32px;border-radius:50%;background:hsl(160,84%,44%);display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px hsl(160,84%,44%,0.5)"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="hsl(220,20%,4%)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    const dropoffIcon = L.divIcon({
      className: "custom-marker",
      html: `<div style="width:32px;height:32px;border-radius:50%;background:hsl(45,96%,58%);display:flex;align-items:center;justify-content:center;box-shadow:0 0 20px hsl(45,96%,58%,0.5)"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="hsl(220,20%,4%)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    L.marker(pickupCoords, { icon: pickupIcon }).addTo(map);
    L.marker(dropoffCoords, { icon: dropoffIcon }).addTo(map);

    // Draw route line
    const midLat = (pickupCoords[0] + dropoffCoords[0]) / 2 + 0.008;
    const midLng = (pickupCoords[1] + dropoffCoords[1]) / 2 - 0.005;
    const routeLine = L.polyline(
      [pickupCoords, [midLat, midLng], dropoffCoords],
      { color: "hsl(160, 84%, 44%)", weight: 4, opacity: 0.8, dashArray: "8 8" }
    ).addTo(map);

    const bounds = L.latLngBounds([pickupCoords, dropoffCoords]);
    map.fitBounds(bounds, { padding: [50, 50] });

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [pickup, dropoff]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-8 rounded-2xl overflow-hidden border border-border shadow-card"
    >
      <div className="bg-card px-4 py-3 flex items-center justify-between border-b border-border">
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
      <div ref={mapRef} className="h-[300px] w-full" />
    </motion.div>
  );
};

export default RouteMap;
