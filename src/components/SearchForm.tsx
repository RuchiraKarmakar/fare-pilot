import { useState } from "react";
import { MapPin, Navigation, ArrowUpDown, Loader2, LocateFixed, Search } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import TransportPreference, { type TransportMode } from "./TransportPreference";
import LocationInput from "./LocationInput";
import type { GeoLocation } from "@/hooks/useGeocode";
import { MAPBOX_TOKEN } from "@/hooks/useLocationSearch";

interface SearchFormProps {
  onSearch: (pickup: string, dropoff: string, mode: TransportMode, pickupLocation: GeoLocation, dropoffLocation: GeoLocation) => void;
  loading?: boolean;
}

const SearchForm = ({ onSearch, loading }: SearchFormProps) => {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickupLocation, setPickupLocation] = useState<GeoLocation | null>(null);
  const [dropoffLocation, setDropoffLocation] = useState<GeoLocation | null>(null);
  const [mode, setMode] = useState<TransportMode>("any");
  const [locating, setLocating] = useState(false);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_TOKEN}&types=address,poi,neighborhood,locality&limit=1`
          );
          const data = await res.json();
          if (data.features && data.features.length > 0) {
            const f = data.features[0];
            const name = f.text || f.place_name.split(",")[0];
            setPickup(name);
            setPickupLocation({ lat: latitude, lng: longitude, name });
            toast.success("Current location detected");
          } else {
            toast.error("Could not determine your address");
          }
        } catch {
          toast.error("Failed to reverse geocode your location");
        }
        setLocating(false);
      },
      () => {
        toast.error("Location access denied. Please enable location permissions.");
        setLocating(false);
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const swapLocations = () => {
    const tmpVal = pickup;
    const tmpLoc = pickupLocation;
    setPickup(dropoff);
    setPickupLocation(dropoffLocation);
    setDropoff(tmpVal);
    setDropoffLocation(tmpLoc);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickupLocation || !dropoffLocation) {
      toast.error("Please select locations from the suggestions dropdown");
      return;
    }
    onSearch(pickup, dropoff, mode, pickupLocation, dropoffLocation);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="bg-card rounded-2xl p-4 md:p-5 shadow-card border border-border">
        {/* Location inputs – stacked on mobile, side-by-side on desktop */}
        <div className="flex flex-col gap-3">
          {/* Pickup row */}
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <LocationInput
                value={pickup}
                onChange={(val, loc) => { setPickup(val); if (loc) setPickupLocation(loc); }}
                placeholder="Where from?"
                icon={<div className="w-3 h-3 rounded-full bg-primary ring-4 ring-primary/20" />}
              />
            </div>
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating}
              title="Use my current location"
              className="shrink-0 h-12 w-12 flex items-center justify-center rounded-xl bg-primary/10 hover:bg-primary/20 active:bg-primary/30 text-primary transition-colors disabled:opacity-50"
            >
              {locating ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <LocateFixed className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Swap button */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <button
              type="button"
              onClick={swapLocations}
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-secondary hover:bg-secondary/80 active:bg-secondary/60 transition-colors border border-border"
              title="Swap locations"
            >
              <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
            </button>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Dropoff row */}
          <LocationInput
            value={dropoff}
            onChange={(val, loc) => { setDropoff(val); if (loc) setDropoffLocation(loc); }}
            placeholder="Where to?"
            icon={<div className="w-3 h-3 rounded-sm bg-accent ring-4 ring-accent/20" />}
          />
        </div>

        {/* Transport preference */}
        <TransportPreference active={mode} onChange={setMode} />

        {/* Compare button – full width */}
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.01 }}
          whileTap={{ scale: loading ? 1 : 0.98 }}
          className="mt-3 w-full bg-primary text-primary-foreground font-display font-semibold py-3.5 rounded-xl hover:brightness-110 transition-all shadow-glow-primary disabled:opacity-70 flex items-center justify-center gap-2 text-base"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Finding best rides…
            </>
          ) : (
            <>
              <Search className="w-5 h-5" />
              Compare Rides
            </>
          )}
        </motion.button>
      </div>
    </motion.form>
  );
};

export default SearchForm;
