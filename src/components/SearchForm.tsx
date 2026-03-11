import { useState } from "react";
import { MapPin, Navigation, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import TransportPreference, { type TransportMode } from "./TransportPreference";

interface SearchFormProps {
  onSearch: (pickup: string, dropoff: string, mode: TransportMode) => void;
}

const SearchForm = ({ onSearch }: SearchFormProps) => {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [mode, setMode] = useState<TransportMode>("any");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pickup.trim() && dropoff.trim()) {
      onSearch(pickup, dropoff, mode);
    }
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
          <div className="flex-1 relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
            <input
              type="text"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              placeholder="Pickup location"
              className="w-full bg-secondary rounded-xl py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-body"
            />
          </div>

          <div className="hidden md:flex items-center justify-center">
            <ArrowRight className="w-5 h-5 text-muted-foreground" />
          </div>

          <div className="flex-1 relative">
            <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-accent" />
            <input
              type="text"
              value={dropoff}
              onChange={(e) => setDropoff(e.target.value)}
              placeholder="Drop-off location"
              className="w-full bg-secondary rounded-xl py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all font-body"
            />
          </div>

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
