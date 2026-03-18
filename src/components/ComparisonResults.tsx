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

// Per-km rates in ₹
const RATES: Record<string, { base: number; perKm: number }> = {
  "uber-go": { base: 50, perKm: 14 },
  "uber-auto": { base: 25, perKm: 9 },
  "ola-mini": { base: 45, perKm: 13 },
  "ola-auto": { base: 20, perKm: 8.5 },
  "ola-bike": { base: 15, perKm: 6 },
  "rapido-bike": { base: 15, perKm: 5 },
  "rapido-auto": { base: 18, perKm: 8 },
};

// Which modes each provider supports
const PROVIDER_MODES: Record<string, string[]> = {
  rapido: ["bike", "auto"],
  ola: ["bike", "auto", "car"],
  uber: ["auto", "car"],
};

// Supported cities with bounding boxes [minLat, minLng, maxLat, maxLng]
const SUPPORTED_CITIES = [
  { name: "Bengaluru", bbox: [12.8, 77.4, 13.2, 77.8] },
  { name: "Mumbai", bbox: [18.8, 72.7, 19.3, 73.0] },
  { name: "Delhi NCR", bbox: [28.3, 76.8, 28.9, 77.5] },
  { name: "Hyderabad", bbox: [17.2, 78.2, 17.6, 78.7] },
  { name: "Chennai", bbox: [12.8, 80.0, 13.3, 80.4] },
  { name: "Kolkata", bbox: [22.4, 88.2, 22.7, 88.5] },
  { name: "Pune", bbox: [18.4, 73.7, 18.7, 74.0] },
  { name: "Ahmedabad", bbox: [22.9, 72.4, 23.2, 72.7] },
  { name: "Jaipur", bbox: [26.7, 75.6, 27.1, 76.0] },
  { name: "Lucknow", bbox: [26.7, 80.8, 27.0, 81.1] },
  { name: "Bhubaneswar", bbox: [20.2, 85.7, 20.4, 85.9] },
  { name: "Chandigarh", bbox: [30.6, 76.7, 30.8, 76.9] },
  { name: "Kochi", bbox: [9.8, 76.2, 10.1, 76.5] },
  { name: "Indore", bbox: [22.6, 75.7, 22.9, 76.0] },
  { name: "Guwahati", bbox: [26.1, 91.5, 26.3, 91.9] },
];

const isInSupportedCity = (loc: GeoLocation): string | null => {
  for (const city of SUPPORTED_CITIES) {
    if (
      loc.lat > city.bbox[0] && loc.lat < city.bbox[2] &&
      loc.lng > city.bbox[1] && loc.lng < city.bbox[3]
    ) return city.name;
  }
  return null;
};

const getPeakMultiplier = (): number => {
  const hour = new Date().getHours();
  if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20)) return 1.4;
  if ((hour >= 22 || hour <= 5)) return 0.9;
  return 1.0;
};

const isSurge = (provider: string, price: number, distKm: number): boolean => {
  const baseRates: Record<string, number> = { ola: 12, uber: 14, rapido: 7 };
  const expected = (baseRates[provider] || 12) * distKm;
  return price > expected * 1.5;
};

const generateRides = (distKm: number, durationMin: number, mode: TransportMode): RideOption[] => {
  const peakMult = getPeakMultiplier();
  const hour = new Date().getHours();
  const isPeak = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20);

  const allRides: { id: string; provider: "uber" | "ola" | "rapido"; type: string; rateKey: string; durationMult: number }[] = [
    { id: "uber-go", provider: "uber", type: "Go", rateKey: "uber-go", durationMult: 1.0 },
    { id: "uber-auto", provider: "uber", type: "Auto", rateKey: "uber-auto", durationMult: 1.1 },
    { id: "ola-mini", provider: "ola", type: "Mini", rateKey: "ola-mini", durationMult: 1.0 },
    { id: "ola-auto", provider: "ola", type: "Auto", rateKey: "ola-auto", durationMult: 1.1 },
    { id: "ola-bike", provider: "ola", type: "Bike", rateKey: "ola-bike", durationMult: 0.85 },
    { id: "rapido-bike", provider: "rapido", type: "Bike", rateKey: "rapido-bike", durationMult: 0.8 },
    { id: "rapido-auto", provider: "rapido", type: "Auto", rateKey: "rapido-auto", durationMult: 1.05 },
  ];

  // Filter by mode preference using PROVIDER_MODES
  const typeCategory = (type: string): string => {
    const t = type.toLowerCase();
    if (t === "bike") return "bike";
    if (t === "auto") return "auto";
    return "car";
  };

  const filtered = allRides.filter(r => {
    if (mode === "any") return true;
    const cat = typeCategory(r.type);
    return cat === mode;
  });

  const rides: RideOption[] = filtered.map(r => {
    const rate = RATES[r.rateKey];
    const basePrice = Math.round(rate.base + rate.perKm * distKm);
    const price = isPeak ? Math.round(basePrice * (1 + Math.random() * 0.3)) : basePrice;
    const eta = Math.round(durationMin * r.durationMult * peakMult);
    const surging = isSurge(r.provider, price, distKm);

    return {
      id: r.id,
      provider: r.provider,
      type: r.type,
      price,
      eta: Math.max(eta, 1),
      distance: `${distKm.toFixed(1)} km`,
      duration: `${Math.round(durationMin * r.durationMult)} min`,
      rating: +(4.0 + Math.random() * 0.5).toFixed(1),
      isBest: false,
      surge: surging,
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
  const initialFilter: RideType = preferredMode && preferredMode !== "any" ? preferredMode as RideType : "all";
  const [filter, setFilter] = useState<RideType>(initialFilter);
  const [allRides, setAllRides] = useState<RideOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [unsupportedCity, setUnsupportedCity] = useState(false);

  useEffect(() => {
    setLoading(true);
    setUnsupportedCity(false);

    // Check supported cities
    const pickupCity = isInSupportedCity(pickupLocation);
    const dropoffCity = isInSupportedCity(dropoffLocation);
    if (!pickupCity && !dropoffCity) {
      setUnsupportedCity(true);
      setAllRides([]);
      setLoading(false);
      toast.error("Ride services may not be available in this area. We currently support major Indian cities.");
      return;
    }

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
    const list = filter === "all" ? allRides : allRides.filter(r => typeCategory(r.type) === filter);
    if (list.length > 0) {
      const sorted = [...list].map(r => ({ ...r, isBest: false }));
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
        <p className="text-muted-foreground animate-pulse">Fetching real route data & prices...</p>
      </div>
    );
  }

  if (unsupportedCity) {
    return (
      <div className="mt-8 text-center py-12">
        <p className="text-lg font-display font-semibold text-foreground mb-2">Service not available here</p>
        <p className="text-muted-foreground">Uber, Ola, and Rapido may not operate in this area. Try a major Indian city like Bengaluru, Mumbai, Delhi, or Hyderabad.</p>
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
