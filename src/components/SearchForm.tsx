import { useState } from "react";
import { MapPin, Navigation, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import TransportPreference, { type TransportMode } from "./TransportPreference";
import LocationInput from "./LocationInput";
import type { GeoLocation } from "@/hooks/useGeocode";

interface SearchFormProps {
  onSearch: (pickup: string, dropoff: string, mode: TransportMode, pickupLocation: GeoLocation, dropoffLocation: GeoLocation) => void;
}

const SearchForm = ({ onSearch }: SearchFormProps) => {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickupLocation, setPickupLocation] = useState<GeoLocation | null>(null);
  const [dropoffLocation, setDropoffLocation] = useState<GeoLocation | null>(null);
  const [mode, setMode] = useState<TransportMode>("any");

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
          <LocationInput
            value={pickup}
            onChange={(val, loc) => { setPickup(val); if (loc) setPickupLocation(loc); }}
            placeholder="Pickup location"
            icon={<MapPin className="w-5 h-5 text-primary" />}
          />

          <div className="hidden md:flex items-center justify-center">
            <ArrowRight className="w-5 h-5 text-muted-foreground" />
          </div>

          <LocationInput
            value={dropoff}
            onChange={(val, loc) => { setDropoff(val); if (loc) setDropoffLocation(loc); }}
            placeholder="Drop-off location"
            icon={<Navigation className="w-5 h-5 text-accent" />}
          />

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-primary text-primary-foreground font-display font-semibold px-8 py-3.5 rounded-xl hover:brightness-110 transition-all shadow-glow-primary"
          >
            Compare
          </motion.button>
        </div>

        <TransportPreference active={mode} onChange={setMode} />
      </div>
    </motion.form>
  );
};

export default SearchForm;
