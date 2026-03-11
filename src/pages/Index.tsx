import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import SearchForm from "@/components/SearchForm";
import FeatureBadges from "@/components/FeatureBadges";
import ComparisonResults from "@/components/ComparisonResults";

const Index = () => {
  const [searchData, setSearchData] = useState<{ pickup: string; dropoff: string } | null>(null);

  const handleSearch = (pickup: string, dropoff: string) => {
    setSearchData({ pickup, dropoff });
  };

  return (
    <div className="min-h-screen px-4 py-12 md:py-20">
      <div className="max-w-6xl mx-auto">
        <HeroSection />
        <SearchForm onSearch={handleSearch} />
        <FeatureBadges />

        {searchData && (
          <ComparisonResults
            pickup={searchData.pickup}
            dropoff={searchData.dropoff}
          />
        )}
      </div>
    </div>
  );
};

export default Index;
