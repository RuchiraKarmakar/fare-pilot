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
  // Metros
  { name: "Bengaluru", bbox: [12.7, 77.3, 13.3, 77.9] },
  { name: "Mumbai", bbox: [18.8, 72.7, 19.4, 73.1] },
  { name: "Delhi NCR", bbox: [28.2, 76.7, 29.0, 77.6] },
  { name: "Hyderabad", bbox: [17.1, 78.1, 17.7, 78.8] },
  { name: "Chennai", bbox: [12.7, 79.9, 13.4, 80.5] },
  { name: "Kolkata", bbox: [22.3, 88.1, 22.8, 88.6] },
  // Tier 1
  { name: "Pune", bbox: [18.3, 73.6, 18.8, 74.1] },
  { name: "Ahmedabad", bbox: [22.8, 72.3, 23.3, 72.8] },
  { name: "Jaipur", bbox: [26.6, 75.5, 27.2, 76.1] },
  { name: "Lucknow", bbox: [26.6, 80.7, 27.1, 81.2] },
  { name: "Chandigarh", bbox: [30.5, 76.6, 30.9, 77.0] },
  { name: "Kochi", bbox: [9.7, 76.1, 10.2, 76.6] },
  { name: "Indore", bbox: [22.5, 75.6, 23.0, 76.1] },
  { name: "Guwahati", bbox: [26.0, 91.4, 26.4, 92.0] },
  { name: "Bhubaneswar", bbox: [20.1, 85.5, 20.5, 86.0] },
  // Tier 2
  { name: "Nagpur", bbox: [21.0, 78.9, 21.3, 79.2] },
  { name: "Visakhapatnam", bbox: [17.6, 83.1, 17.9, 83.5] },
  { name: "Coimbatore", bbox: [10.9, 76.8, 11.2, 77.1] },
  { name: "Thiruvananthapuram", bbox: [8.3, 76.8, 8.7, 77.1] },
  { name: "Vadodara", bbox: [22.2, 73.0, 22.5, 73.4] },
  { name: "Surat", bbox: [21.0, 72.7, 21.4, 73.0] },
  { name: "Bhopal", bbox: [23.1, 77.2, 23.4, 77.6] },
  { name: "Patna", bbox: [25.5, 84.9, 25.8, 85.3] },
  { name: "Mysuru", bbox: [12.2, 76.5, 12.5, 76.8] },
  { name: "Mangaluru", bbox: [12.8, 74.7, 13.1, 75.0] },
  { name: "Ranchi", bbox: [23.2, 85.2, 23.5, 85.5] },
  { name: "Raipur", bbox: [21.1, 81.5, 21.4, 81.8] },
  { name: "Dehradun", bbox: [30.2, 77.9, 30.5, 78.2] },
  { name: "Agra", bbox: [27.0, 77.8, 27.3, 78.2] },
  { name: "Varanasi", bbox: [25.2, 82.8, 25.5, 83.2] },
  { name: "Amritsar", bbox: [31.5, 74.7, 31.8, 75.0] },
  { name: "Jodhpur", bbox: [26.2, 72.9, 26.5, 73.2] },
  { name: "Udaipur", bbox: [24.4, 73.5, 24.8, 73.9] },
  { name: "Goa", bbox: [15.2, 73.7, 15.7, 74.2] },
  { name: "Vijayawada", bbox: [16.4, 80.5, 16.7, 80.8] },
  { name: "Madurai", bbox: [9.8, 78.0, 10.1, 78.3] },
  { name: "Tiruchirappalli", bbox: [10.7, 78.6, 11.0, 78.9] },
  { name: "Kanpur", bbox: [26.3, 80.2, 26.6, 80.5] },
  { name: "Nashik", bbox: [19.8, 73.6, 20.2, 74.0] },
  { name: "Aurangabad", bbox: [19.7, 75.2, 20.1, 75.6] },
  { name: "Rajkot", bbox: [22.2, 70.6, 22.5, 71.0] },
  // Tier 3
  { name: "Hubli-Dharwad", bbox: [15.2, 74.9, 15.6, 75.3] },
  { name: "Cuttack", bbox: [20.3, 85.7, 20.6, 86.0] },
  { name: "Jammu", bbox: [32.6, 74.7, 32.9, 75.0] },
  { name: "Gwalior", bbox: [26.1, 78.0, 26.4, 78.3] },
  { name: "Jalandhar", bbox: [31.2, 75.4, 31.5, 75.7] },
  { name: "Meerut", bbox: [28.9, 77.6, 29.1, 77.9] },
  { name: "Noida", bbox: [28.4, 77.2, 28.7, 77.6] },
  { name: "Gurugram", bbox: [28.3, 76.9, 28.6, 77.2] },
  { name: "Faridabad", bbox: [28.3, 77.2, 28.5, 77.5] },
  { name: "Ghaziabad", bbox: [28.5, 77.3, 28.8, 77.6] },
  { name: "Navi Mumbai", bbox: [18.9, 72.9, 19.2, 73.2] },
  { name: "Thane", bbox: [19.1, 72.9, 19.4, 73.2] },
  { name: "Howrah", bbox: [22.4, 88.2, 22.7, 88.5] },
];

const isInSupportedCity = (loc: GeoLocation): string | null => {
  for (const city of SUPPORTED_CITIES) {
    if (
      loc.lat > city.bbox[0] && loc.lat < city.bbox[2] &&
      loc.lng > city.bbox[1] && loc.lng < city.bbox[3]
    ) return city.name;
  }
  // Fallback: if within India's bounds, allow it
  if (loc.lat > 6 && loc.lat < 37 && loc.lng > 68 && loc.lng < 98) {
    return "India";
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
