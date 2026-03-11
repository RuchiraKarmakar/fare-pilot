import { motion } from "framer-motion";
import { Bike, Car, Truck } from "lucide-react";

export type TransportMode = "any" | "bike" | "auto" | "car";

const modes: { mode: TransportMode; label: string; icon: React.ElementType; desc: string }[] = [
  { mode: "any", label: "Any", icon: Truck, desc: "Best price" },
  { mode: "bike", label: "Bike", icon: Bike, desc: "Fastest" },
  { mode: "auto", label: "Auto", icon: Car, desc: "Affordable" },
  { mode: "car", label: "Car", icon: Car, desc: "Comfortable" },
];

interface TransportPreferenceProps {
  active: TransportMode;
  onChange: (mode: TransportMode) => void;
}

const TransportPreference = ({ active, onChange }: TransportPreferenceProps) => {
  return (
    <div className="grid grid-cols-4 gap-2 mt-4">
      {modes.map(({ mode, label, icon: Icon, desc }) => (
        <motion.button
          key={mode}
          whileTap={{ scale: 0.95 }}
          onClick={() => onChange(mode)}
          className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all border ${
            active === mode
              ? "bg-primary/10 border-primary/30 text-primary"
              : "bg-secondary border-border text-muted-foreground hover:text-foreground hover:border-border"
          }`}
        >
          <Icon className="w-5 h-5" />
          <span className="text-xs font-display font-semibold">{label}</span>
          <span className="text-[10px] opacity-70">{desc}</span>
        </motion.button>
      ))}
    </div>
  );
};

export default TransportPreference;
