import { motion } from "framer-motion";
import { Clock, Route, IndianRupee, Star, Crown, AlertTriangle, ExternalLink } from "lucide-react";
import type { GeoLocation } from "@/hooks/useGeocode";

export interface RideOption {
  id: string;
  provider: "uber" | "ola" | "rapido";
  type: string;
  price: number;
  eta: number;
  distance: string;
  duration: string;
  rating: number;
  isBest: boolean;
  savings?: number;
  surge?: boolean;
}

const providerConfig = {
  uber: {
    name: "Uber",
    gradient: "var(--gradient-card-uber)",
    borderColor: "border-uber-accent/30",
    accentClass: "text-uber-accent",
    badgeClass: "bg-uber-accent/10 text-uber-accent",
  },
  ola: {
    name: "Ola",
    gradient: "var(--gradient-card-ola)",
    borderColor: "border-ola/30",
    accentClass: "text-ola",
    badgeClass: "bg-ola/10 text-ola",
  },
  rapido: {
    name: "Rapido",
    gradient: "var(--gradient-card-rapido)",
    borderColor: "border-rapido/30",
    accentClass: "text-rapido",
    badgeClass: "bg-rapido/10 text-rapido",
  },
};

interface RideCardProps {
  ride: RideOption;
  index: number;
  pickup?: string;
  dropoff?: string;
  pickupLocation?: GeoLocation;
  dropoffLocation?: GeoLocation;
}

const getBookingUrl = (
  provider: string,
  pickup?: string,
  dropoff?: string,
  pickupLoc?: GeoLocation,
  dropoffLoc?: GeoLocation
) => {
  if (pickupLoc && dropoffLoc) {
    switch (provider) {
      case "uber":
        return `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${pickupLoc.lat}&pickup[longitude]=${pickupLoc.lng}&pickup[nickname]=${encodeURIComponent(pickupLoc.name)}&dropoff[latitude]=${dropoffLoc.lat}&dropoff[longitude]=${dropoffLoc.lng}&dropoff[nickname]=${encodeURIComponent(dropoffLoc.name)}`;
      case "ola":
        return `https://book.olacabs.com/?pickup_lat=${pickupLoc.lat}&pickup_lng=${pickupLoc.lng}&drop_lat=${dropoffLoc.lat}&drop_lng=${dropoffLoc.lng}`;
      case "rapido":
        return `https://play.google.com/store/apps/details?id=com.rapido.passenger`;
      default:
        return "#";
    }
  }
  const p = encodeURIComponent(pickup || "");
  const d = encodeURIComponent(dropoff || "");
  switch (provider) {
    case "uber":
      return `https://m.uber.com/ul/?action=setPickup&pickup[nickname]=${p}&dropoff[nickname]=${d}`;
    case "ola":
      return `https://book.olacabs.com/?pickup=${p}&drop=${d}`;
    case "rapido":
      return `https://play.google.com/store/apps/details?id=com.rapido.passenger`;
    default:
      return "#";
  }
};

const RideCard = ({ ride, index, pickup, dropoff, pickupLocation, dropoffLocation }: RideCardProps) => {
  const config = providerConfig[ride.provider];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ y: -4, scale: 1.01 }}
      className={`relative rounded-2xl border ${config.borderColor} overflow-hidden shadow-card transition-all ${
        ride.isBest ? "ring-2 ring-primary/50 shadow-glow-primary" : ""
      }`}
      style={{ background: config.gradient }}
    >
      {ride.isBest && (
        <div className="absolute top-0 left-0 right-0 bg-primary/10 border-b border-primary/20 px-4 py-1.5 flex items-center gap-2">
          <Crown className="w-4 h-4 text-primary" />
          <span className="text-xs font-display font-semibold text-primary">
            Best Option — Save ₹{ride.savings}
          </span>
        </div>
      )}

      <div className={`p-5 ${ride.isBest ? "pt-10" : ""}`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-lg font-display font-bold ${config.accentClass}`}>
                {config.name}
              </span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.badgeClass}`}>
                {ride.type}
              </span>
              {ride.surge && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-destructive/10 text-destructive flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Surge
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Star className="w-3.5 h-3.5 fill-accent text-accent" />
              <span className="text-sm">{ride.rating}</span>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-center gap-0.5">
              <IndianRupee className={`w-5 h-5 ${config.accentClass}`} />
              <span className={`text-3xl font-display font-bold ${config.accentClass}`}>
                {ride.price}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="bg-secondary/50 rounded-xl p-2.5 sm:p-3 text-center">
            <Clock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">ETA</p>
            <p className="text-sm font-semibold text-foreground">{ride.eta} min</p>
          </div>
          <div className="bg-secondary/50 rounded-xl p-2.5 sm:p-3 text-center">
            <Route className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Distance</p>
            <p className="text-sm font-semibold text-foreground">{ride.distance}</p>
          </div>
          <div className="bg-secondary/50 rounded-xl p-2.5 sm:p-3 text-center">
            <Clock className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Duration</p>
            <p className="text-sm font-semibold text-foreground">{ride.duration}</p>
          </div>
        </div>

        <motion.a
          href={getBookingUrl(ride.provider, pickup, dropoff, pickupLocation, dropoffLocation)}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`mt-4 w-full py-3.5 rounded-xl font-display font-semibold text-sm transition-all text-center flex items-center justify-center gap-2 ${
            ride.isBest
              ? "bg-primary text-primary-foreground shadow-glow-primary"
              : "bg-secondary text-foreground hover:bg-secondary/80"
          }`}
        >
          <span>Book on {config.name}</span>
          <ExternalLink className="w-4 h-4" />
        </motion.a>
      </div>
    </motion.div>
  );
};

export default RideCard;
