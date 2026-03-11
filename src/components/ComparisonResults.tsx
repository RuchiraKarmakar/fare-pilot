import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import RideCard, { type RideOption } from "./RideCard";
import RideFilter, { type RideType } from "./RideFilter";

interface ComparisonResultsProps {
  pickup: string;
  dropoff: string;
}

const generateMockRides = (pickup: string, dropoff: string): RideOption[] => {
  const baseDistance = Math.floor(Math.random() * 15) + 5;
  const baseDuration = Math.floor(baseDistance * 3.5);

  const rides: RideOption[] = [
    {
      id: "uber-go",
      provider: "uber",
      type: "Go",
      price: Math.floor(baseDistance * 14 + Math.random() * 40 + 60),
      eta: Math.floor(Math.random() * 6) + 3,
      distance: `${baseDistance}.${Math.floor(Math.random() * 9)} km`,
      duration: `${baseDuration} min`,
      rating: 4.5,
      isBest: false,
    },
    {
      id: "uber-auto",
      provider: "uber",
      type: "Auto",
      price: Math.floor(baseDistance * 9 + Math.random() * 20 + 30),
      eta: Math.floor(Math.random() * 4) + 2,
      distance: `${baseDistance}.${Math.floor(Math.random() * 9)} km`,
      duration: `${baseDuration + Math.floor(Math.random() * 5)} min`,
      rating: 4.3,
      isBest: false,
    },
    {
      id: "ola-mini",
      provider: "ola",
      type: "Mini",
      price: Math.floor(baseDistance * 13 + Math.random() * 35 + 55),
      eta: Math.floor(Math.random() * 5) + 3,
      distance: `${baseDistance}.${Math.floor(Math.random() * 9)} km`,
      duration: `${baseDuration + Math.floor(Math.random() * 3)} min`,
      rating: 4.4,
      isBest: false,
    },
    {
      id: "ola-auto",
      provider: "ola",
      type: "Auto",
      price: Math.floor(baseDistance * 8.5 + Math.random() * 18 + 25),
      eta: Math.floor(Math.random() * 4) + 2,
      distance: `${baseDistance}.${Math.floor(Math.random() * 9)} km`,
      duration: `${baseDuration + Math.floor(Math.random() * 6)} min`,
      rating: 4.2,
      isBest: false,
    },
    {
      id: "rapido-bike",
      provider: "rapido",
      type: "Bike",
      price: Math.floor(baseDistance * 5 + Math.random() * 15 + 15),
      eta: Math.floor(Math.random() * 3) + 1,
      distance: `${baseDistance}.${Math.floor(Math.random() * 9)} km`,
      duration: `${baseDuration - Math.floor(Math.random() * 5) - 3} min`,
      rating: 4.1,
      isBest: false,
    },
    {
      id: "rapido-auto",
      provider: "rapido",
      type: "Auto",
      price: Math.floor(baseDistance * 8 + Math.random() * 15 + 20),
      eta: Math.floor(Math.random() * 5) + 2,
      distance: `${baseDistance}.${Math.floor(Math.random() * 9)} km`,
      duration: `${baseDuration + Math.floor(Math.random() * 4)} min`,
      rating: 4.0,
      isBest: false,
    },
  ];

  // Sort by price and mark best
  rides.sort((a, b) => a.price - b.price);
  rides[0].isBest = true;
  rides[0].savings = rides[1].price - rides[0].price;

  return rides;
};

const ComparisonResults = ({ pickup, dropoff }: ComparisonResultsProps) => {
  const rides = generateMockRides(pickup, dropoff);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="mt-12"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">
            {rides.length} rides found
          </h2>
          <p className="text-sm text-muted-foreground">
            {pickup} → {dropoff}
          </p>
        </div>
        <span className="text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
          Sorted by price
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rides.map((ride, index) => (
          <RideCard key={ride.id} ride={ride} index={index} />
        ))}
      </div>
    </motion.div>
  );
};

export default ComparisonResults;
