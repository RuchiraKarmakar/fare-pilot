import { useState } from "react";
import { MapPin, Navigation, ArrowLeftRight, Loader2, LocateFixed } from "lucide-react";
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
      <div className="bg-card rounded-2xl p-4 shadow-card border border-border">
        <div className="flex flex-col md:flex-row gap-2">
          <div className="flex-1 flex gap-1.5 items-center">
            <LocationInput
              value={pickup}
              onChange={(val, loc) => { setPickup(val); if (loc) setPickupLocation(loc); }}
              placeholder="Pickup location"
              icon={<MapPin className="w-5 h-5 text-primary" />}
            />
            <button
              type="button"
              onClick={useCurrentLocation}
              disabled={locating}
              title="Use my current location"
              className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-primary/10 hover:bg-primary/20 text-primary transition-colors disabled:opacity-50"
            >
              <LocateFixed className={`w-5 h-5 ${locating ? "animate-pulse" : ""}`} />
            </button>
          </div>

          <button
            type="button"
            onClick={swapLocations}
            className="hidden md:flex items-center justify-center hover:bg-secondary/80 rounded-lg p-1 transition-colors"
            title="Swap locations"
          >
            <ArrowLeftRight className="w-5 h-5 text-muted-foreground" />
          </button>

          <button
            type="button"
            onClick={swapLocations}
            className="md:hidden flex items-center justify-center py-1 hover:bg-secondary/80 rounded-lg transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4 text-muted-foreground mr-1" />
            <span className="text-xs text-muted-foreground">Swap</span>
          </button>

          <LocationInput
            value={dropoff}
            onChange={(val, loc) => { setDropoff(val); if (loc) setDropoffLocation(loc); }}
            placeholder="Drop-off location"
            icon={<Navigation className="w-5 h-5 text-accent" />}
          />

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            className="bg-primary text-primary-foreground font-display font-semibold px-8 py-3.5 rounded-xl hover:brightness-110 transition-all shadow-glow-primary disabled:opacity-70 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Comparing...
              </>
            ) : (
              "Compare"
            )}
          </motion.button>
        </div>

        <TransportPreference active={mode} onChange={setMode} />
      </div>
    </motion.form>
  );
};

export default SearchForm;
