import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import SearchForm from "@/components/SearchForm";
import FeatureBadges from "@/components/FeatureBadges";
import ComparisonResults from "@/components/ComparisonResults";
import RouteMap from "@/components/RouteMap";
import ScrollingBackground from "@/components/ScrollingBackground";
import type { TransportMode } from "@/components/TransportPreference";
import type { GeoLocation } from "@/hooks/useGeocode";

interface SearchData {
  pickup: string;
  dropoff: string;
  mode: TransportMode;
  pickupLocation: GeoLocation;
  dropoffLocation: GeoLocation;
}

const Index = () => {
  const [searchData, setSearchData] = useState<SearchData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = (pickup: string, dropoff: string, mode: TransportMode, pickupLocation: GeoLocation, dropoffLocation: GeoLocation) => {
    setLoading(true);
    // Brief delay to show loading state, then render results (which fetch route internally)
    setSearchData({ pickup, dropoff, mode, pickupLocation, dropoffLocation });
    setTimeout(() => setLoading(false), 500);
  };

  return (
    <>
      <ScrollingBackground />
      <div className="relative z-10 min-h-screen px-4 pt-24 pb-12">
        <div className="max-w-6xl mx-auto">
          <HeroSection />
          <SearchForm onSearch={handleSearch} loading={loading} />
          <FeatureBadges />

          {searchData && (
            <>
              <RouteMap
                pickupLocation={searchData.pickupLocation}
                dropoffLocation={searchData.dropoffLocation}
              />
              <ComparisonResults
                pickup={searchData.pickup}
                dropoff={searchData.dropoff}
                pickupLocation={searchData.pickupLocation}
                dropoffLocation={searchData.dropoffLocation}
                preferredMode={searchData.mode}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Index;
