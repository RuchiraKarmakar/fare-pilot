import { motion } from "framer-motion";
import ridewiseLogo from "@/assets/ridewise-logo.png";

const letterVariants = {
  hidden: { opacity: 0, y: 40, rotateX: -90 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: {
      delay: 0.3 + i * 0.08,
      duration: 0.6,
      type: "spring" as const,
      stiffness: 120,
    },
  }),
};

const HeroSection = () => {
  const title = "RideWise";

  return (
    <div className="text-center mb-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 mb-4"
      >
        <img src={ridewiseLogo} alt="" className="w-4 h-4" width={16} height={16} />
        <span className="text-sm font-medium text-primary">
          Compare rides instantly
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
        className="flex justify-center mb-4"
      >
        <img src={ridewiseLogo} alt="RideWise" className="w-20 h-20 md:w-24 md:h-24" width={96} height={96} />
      </motion.div>

      <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-2 leading-tight flex justify-center" style={{ perspective: "600px" }}>
        {title.split("").map((letter, i) => (
          <motion.span
            key={i}
            custom={i}
            variants={letterVariants}
            initial="hidden"
            animate="visible"
            className="text-gradient-primary inline-block"
          >
            {letter}
          </motion.span>
        ))}
      </h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="text-xl md:text-2xl font-display font-semibold text-foreground mb-2"
      >
        Find the <span className="text-primary">cheapest ride</span> in seconds
      </motion.p>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.9 }}
        className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto font-body"
      >
        Compare prices across Uber, Ola & Rapido. Get the best fare, shortest
        route, and fastest pickup — all in one place.
      </motion.p>
    </div>
  );
};

export default HeroSection;
