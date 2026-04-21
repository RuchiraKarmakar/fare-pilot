import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import RideCard, { type RideOption } from "./RideCard";
import RideFilter, { type RideType } from "./RideFilter";
import type { TransportMode } from "./TransportPreference";
import type { GeoLocation } from "@/hooks/useGeocode";
import { fetchRoute } from "@/hooks/useOSRM";
import { toast } from "sonner";

interface ComparisonResultsProps {
  pickup: string;
  dropoff: string;
  pickupLocation: GeoLocation;
  dropoffLocation: GeoLocation;
  preferredMode?: TransportMode;
}

// Updated fare structure
const RIDE_SERVICES: {
  id: string;
  provider: "ola" | "uber" | "rapido";
  type: string;
  category: "auto" | "car" | "bike";
  perKm: number;
  minimum: number;
  durationMult: number;
}[] = [
  { id: "ola-auto",    provider: "ola",    type: "Auto",  category: "auto", perKm: 12, minimum: 30,  durationMult: 1.1 },
  { id: "ola-cab",     provider: "ola",    type: "Cab",   category: "car",  perKm: 18, minimum: 80,  durationMult: 1.0 },
  { id: "uber-auto",   provider: "uber",   type: "Auto",  category: "auto", perKm: 11, minimum: 30,  durationMult: 1.1 },
  { id: "uber-cab",    provider: "uber",   type: "Cab",   category: "car",  perKm: 17, minimum: 80,  durationMult: 1.0 },
  { id: "rapido-bike", provider: "rapido", type: "Bike",  category: "bike", perKm: 8,  minimum: 20,  durationMult: 0.8 },
  { id: "rapido-auto", provider: "rapido", type: "Auto",  category: "auto", perKm: 11, minimum: 30,  durationMult: 1.05 },
];

const getPeakMultiplier = (): number => {
  const hour = new Date().getHours();
  if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)) return 1.4;
  if (hour >= 22 || hour <= 5) return 0.9;
  return 1.0;
};

const generateRides = (distKm: number, durationMin: number, mode: TransportMode): RideOption[] => {
  const peakMult = getPeakMultiplier();
  const hour = new Date().getHours();
  const isPeak = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20);

  const filtered = RIDE_SERVICES.filter((s) => {
    if (mode === "any") return true;
    return s.category === mode;
  });

  const rides: RideOption[] = filtered.map((s) => {
    const rawFare = Math.round(s.perKm * distKm);
    const baseFare = Math.max(rawFare, s.minimum);
    const price = isPeak ? Math.round(baseFare * (1 + Math.random() * 0.3)) : baseFare;
    const etaMin = Math.round(durationMin * s.durationMult * peakMult);
    const surge = price > baseFare * 1.5;

    return {
      id: s.id,
      provider: s.provider,
      type: s.type,
      price,
      eta: Math.max(etaMin, 1),
      distance: `${distKm.toFixed(1)} km`,
      duration: `${Math.round(durationMin * s.durationMult)} min`,
      rating: +(4.0 + Math.random() * 0.5).toFixed(1),
      isBest: false,
      surge,
    };
  });

  rides.sort((a, b) => a.price - b.price);
  if (rides.length > 0) {
    rides[0].isBest = true;
    if (rides.length > 1) rides[0].savings = rides[1].price - rides[0].price;
  }
  return rides;
};

const typeCategory = (type: string): RideType => {
  const t = type.toLowerCase();
  if (t === "bike") return "bike";
  if (t === "auto") return "auto";
  return "car";
};

const ComparisonResults = ({ pickup, dropoff, pickupLocation, dropoffLocation, preferredMode }: ComparisonResultsProps) => {
  const initialFilter: RideType = preferredMode && preferredMode !== "any" ? (preferredMode as RideType) : "all";
  const [filter, setFilter] = useState<RideType>(initialFilter);
  const [allRides, setAllRides] = useState<RideOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchRoute(pickupLocation, dropoffLocation).then((route) => {
      if (!route) {
        toast.error("Could not find a route between these locations. Try different addresses.");
        setAllRides([]);
        setLoading(false);
        return;
      }
      const distKm = route.distance / 1000;
      const durationMin = Math.round(route.duration / 60);
      setAllRides(generateRides(distKm, durationMin, preferredMode || "any"));
      setLoading(false);
    });
  }, [pickupLocation, dropoffLocation, preferredMode]);

  const filtered = useMemo(() => {
    const list = filter === "all" ? allRides : allRides.filter((r) => typeCategory(r.type) === filter);
    if (list.length > 0) {
      const sorted = [...list].map((r) => ({ ...r, isBest: false }));
      sorted.sort((a, b) => a.price - b.price);
      sorted[0].isBest = true;
      if (sorted.length > 1) sorted[0].savings = sorted[1].price - sorted[0].price;
      return sorted;
    }
    return list;
  }, [allRides, filter]);

  if (loading) {
    return (
      <div className="mt-8 text-center py-12">
        <p className="text-muted-foreground animate-pulse">Calculating fares via Mapbox route…</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="mt-8"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">
            {filtered.length} rides found
          </h2>
          <p className="text-sm text-muted-foreground">
            {pickup} → {dropoff}
          </p>
        </div>
        <RideFilter active={filter} onChange={setFilter} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((ride, index) => (
          <RideCard
            key={ride.id}
            ride={ride}
            index={index}
            pickup={pickup}
            dropoff={dropoff}
            pickupLocation={pickupLocation}
            dropoffLocation={dropoffLocation}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-12">No rides available for this category.</p>
      )}
    </motion.div>
  );
};

export default ComparisonResults;
