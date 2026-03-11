import { motion } from "framer-motion";
import { Bike, Car, CircleDot } from "lucide-react";

export type RideType = "all" | "bike" | "auto" | "car";

const filters: { type: RideType; label: string; icon: React.ElementType }[] = [
  { type: "all", label: "All", icon: CircleDot },
  { type: "bike", label: "Bike", icon: Bike },
  { type: "auto", label: "Auto", icon: Car },
  { type: "car", label: "Car", icon: Car },
];

interface RideFilterProps {
  active: RideType;
  onChange: (type: RideType) => void;
}

const RideFilter = ({ active, onChange }: RideFilterProps) => {
  return (
    <div className="flex gap-2">
      {filters.map(({ type, label, icon: Icon }) => (
        <motion.button
          key={type}
          whileTap={{ scale: 0.95 }}
          onClick={() => onChange(type)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-display font-medium transition-all ${
            active === type
              ? "bg-primary text-primary-foreground shadow-glow-primary"
              : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </motion.button>
      ))}
    </div>
  );
};

export default RideFilter;
