import { motion } from "framer-motion";
import { Zap } from "lucide-react";

const HeroSection = () => {
  return (
    <div className="text-center mb-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-6"
      >
        <Zap className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-primary">
          Compare rides instantly
        </span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-2 leading-tight"
      >
        <span className="text-gradient-primary">RideWise</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="text-xl md:text-2xl font-display font-semibold text-foreground mb-2"
      >
        Find the <span className="text-primary">cheapest ride</span> in seconds
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto font-body"
      >
        Compare prices across Uber, Ola & Rapido. Get the best fare, shortest
        route, and fastest pickup — all in one place.
      </motion.p>
    </div>
  );
};

export default HeroSection;
