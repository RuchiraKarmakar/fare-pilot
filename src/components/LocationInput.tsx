import { useState, useRef, useEffect } from "react";
import { useGeocode, type GeocodeSuggestion } from "@/hooks/useGeocode";
import type { GeoLocation } from "@/hooks/useGeocode";

interface LocationInputProps {
  value: string;
  onChange: (value: string, location: GeoLocation | null) => void;
  placeholder: string;
  icon: React.ReactNode;
}

const LocationInput = ({ value, onChange, placeholder, icon }: LocationInputProps) => {
  const { suggestions, search, clearSuggestions } = useGeocode();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (text: string) => {
    onChange(text, null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(text), 300);
    setShowSuggestions(true);
  };

  const handleSelect = (s: GeocodeSuggestion) => {
    const shortName = s.display_name.split(",").slice(0, 3).join(",").trim();
    onChange(shortName, { lat: +s.lat, lng: +s.lon, name: shortName });
    clearSuggestions();
    setShowSuggestions(false);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="flex-1 relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5">{icon}</div>
      <input
        type="text"
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
        placeholder={placeholder}
        className="w-full bg-secondary rounded-xl py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-body"
      />
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-card border border-border rounded-xl shadow-card overflow-hidden max-h-60 overflow-y-auto">
          {suggestions.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSelect(s)}
              className="w-full text-left px-4 py-3 text-sm text-foreground hover:bg-secondary/80 transition-colors border-b border-border/50 last:border-0"
            >
              {s.display_name.split(",").slice(0, 3).join(",")}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationInput;
