import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import SearchForm from "@/components/SearchForm";
import FeatureBadges from "@/components/FeatureBadges";
import ComparisonResults from "@/components/ComparisonResults";
import RouteMap from "@/components/RouteMap";
import ScrollingBackground from "@/components/ScrollingBackground";
import type { TransportMode } from "@/components/TransportPreference";

const Index = () => {
  const [searchData, setSearchData] = useState<{ pickup: string; dropoff: string; mode: TransportMode } | null>(null);

  const handleSearch = (pickup: string, dropoff: string, mode: TransportMode) => {
    setSearchData({ pickup, dropoff, mode });
  };

  return (
    <>
      <ScrollingBackground />
      <div className="relative z-10 min-h-screen px-4 pt-24 pb-12">
        <div className="max-w-6xl mx-auto">
          <HeroSection />
          <SearchForm onSearch={handleSearch} />
          <FeatureBadges />

          {searchData && (
            <>
              <RouteMap pickup={searchData.pickup} dropoff={searchData.dropoff} />
              <ComparisonResults
                pickup={searchData.pickup}
                dropoff={searchData.dropoff}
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
