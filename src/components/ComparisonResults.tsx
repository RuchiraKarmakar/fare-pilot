import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import RideCard, { type RideOption } from "./RideCard";
import RideFilter, { type RideType } from "./RideFilter";
import type { TransportMode } from "./TransportPreference";
import type { GeoLocation } from "@/hooks/useGeocode";
import { fetchRoute } from "@/hooks/useOSRM";

interface ComparisonResultsProps {
  pickup: string;
  dropoff: string;
  pickupLocation: GeoLocation;
  dropoffLocation: GeoLocation;
  preferredMode?: TransportMode;
}

// Per-km rates in ₹
const RATES: Record<string, { base: number; perKm: number }> = {
  "uber-go": { base: 50, perKm: 14 },
  "uber-auto": { base: 25, perKm: 9 },
  "ola-mini": { base: 45, perKm: 13 },
  "ola-auto": { base: 20, perKm: 8.5 },
  "rapido-bike": { base: 15, perKm: 5 },
  "rapido-auto": { base: 18, perKm: 8 },
};

const generateRides = (distKm: number, durationMin: number): RideOption[] => {
  const rides: RideOption[] = [
    {
      id: "uber-go",
      provider: "uber",
      type: "Go",
      price: Math.round(RATES["uber-go"].base + RATES["uber-go"].perKm * distKm),
      eta: Math.floor(Math.random() * 6) + 3,
      distance: `${distKm.toFixed(1)} km`,
      duration: `${durationMin} min`,
      rating: 4.5,
      isBest: false,
    },
    {
      id: "uber-auto",
      provider: "uber",
      type: "Auto",
      price: Math.round(RATES["uber-auto"].base + RATES["uber-auto"].perKm * distKm),
      eta: Math.floor(Math.random() * 4) + 2,
      distance: `${distKm.toFixed(1)} km`,
      duration: `${Math.round(durationMin * 1.1)} min`,
      rating: 4.3,
      isBest: false,
    },
    {
      id: "ola-mini",
      provider: "ola",
      type: "Mini",
      price: Math.round(RATES["ola-mini"].base + RATES["ola-mini"].perKm * distKm),
      eta: Math.floor(Math.random() * 5) + 3,
      distance: `${distKm.toFixed(1)} km`,
      duration: `${durationMin} min`,
      rating: 4.4,
      isBest: false,
    },
    {
      id: "ola-auto",
      provider: "ola",
      type: "Auto",
      price: Math.round(RATES["ola-auto"].base + RATES["ola-auto"].perKm * distKm),
      eta: Math.floor(Math.random() * 4) + 2,
      distance: `${distKm.toFixed(1)} km`,
      duration: `${Math.round(durationMin * 1.1)} min`,
      rating: 4.2,
      isBest: false,
    },
    {
      id: "rapido-bike",
      provider: "rapido",
      type: "Bike",
      price: Math.round(RATES["rapido-bike"].base + RATES["rapido-bike"].perKm * distKm),
      eta: Math.floor(Math.random() * 3) + 1,
      distance: `${distKm.toFixed(1)} km`,
      duration: `${Math.round(durationMin * 0.8)} min`,
      rating: 4.1,
      isBest: false,
    },
    {
      id: "rapido-auto",
      provider: "rapido",
      type: "Auto",
      price: Math.round(RATES["rapido-auto"].base + RATES["rapido-auto"].perKm * distKm),
      eta: Math.floor(Math.random() * 5) + 2,
      distance: `${distKm.toFixed(1)} km`,
      duration: `${Math.round(durationMin * 1.05)} min`,
      rating: 4.0,
      isBest: false,
    },
  ];

  rides.sort((a, b) => a.price - b.price);
  rides[0].isBest = true;
  if (rides.length > 1) rides[0].savings = rides[1].price - rides[0].price;

  return rides;
};

const typeCategory = (type: string): RideType => {
  const t = type.toLowerCase();
  if (t === "bike") return "bike";
  if (t === "auto") return "auto";
  return "car";
};

const ComparisonResults = ({ pickup, dropoff, pickupLocation, dropoffLocation, preferredMode }: ComparisonResultsProps) => {
  const initialFilter: RideType = preferredMode && preferredMode !== "any" ? preferredMode as RideType : "all";
  const [filter, setFilter] = useState<RideType>(initialFilter);
  const [allRides, setAllRides] = useState<RideOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchRoute(pickupLocation, dropoffLocation).then((route) => {
      const distKm = route ? route.distance / 1000 : 10;
      const durationMin = route ? Math.round(route.duration / 60) : 30;
      setAllRides(generateRides(distKm, durationMin));
      setLoading(false);
    });
  }, [pickupLocation, dropoffLocation]);

  const filtered = useMemo(() => {
    const list = filter === "all" ? allRides : allRides.map(r => ({ ...r, isBest: false })).filter(r => typeCategory(r.type) === filter);
    if (list.length > 0) {
      const sorted = [...list].sort((a, b) => a.price - b.price);
      sorted[0].isBest = true;
      if (sorted.length > 1) sorted[0].savings = sorted[1].price - sorted[0].price;
      return sorted;
    }
    return list;
  }, [allRides, filter]);

  if (loading) {
    return (
      <div className="mt-8 text-center py-12">
        <p className="text-muted-foreground animate-pulse">Fetching real route data & prices...</p>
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
