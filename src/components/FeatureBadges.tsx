import { motion } from "framer-motion";
import { Shield, TrendingDown, Timer } from "lucide-react";

const features = [
  { icon: TrendingDown, label: "Lowest fares" },
  { icon: Timer, label: "Real-time ETA" },
  { icon: Shield, label: "Trusted platforms" },
];

const FeatureBadges = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="flex flex-wrap items-center justify-center gap-4 mt-8"
    >
      {features.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="flex items-center gap-2 text-muted-foreground"
        >
          <Icon className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">{label}</span>
        </div>
      ))}
    </motion.div>
  );
};

export default FeatureBadges;
