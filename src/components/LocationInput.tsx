import { useState, useRef, useEffect } from "react";
import { useLocationSearch, POPULAR_BHUBANESWAR, type PlaceSuggestion } from "@/hooks/useLocationSearch";
import type { GeoLocation } from "@/hooks/useGeocode";
import { MapPin, Loader2 } from "lucide-react";

interface LocationInputProps {
  value: string;
  onChange: (value: string, location: GeoLocation | null) => void;
  placeholder: string;
  icon: React.ReactNode;
}

const LocationInput = ({ value, onChange, placeholder, icon }: LocationInputProps) => {
  const { suggestions, loading, search, clear } = useLocationSearch();
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (text: string) => {
    onChange(text, null);
    search(text);
    setShowDropdown(true);
  };

  const handleFocus = () => {
    if (suggestions.length > 0) {
      setShowDropdown(true);
    } else if (!value || value.length < 2) {
      // Show popular suggestions when empty
      setShowDropdown(true);
    }
  };

  const handleSelect = (s: PlaceSuggestion) => {
    onChange(s.name, { lat: s.lat, lng: s.lng, name: s.name });
    clear();
    setShowDropdown(false);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displaySuggestions = suggestions.length > 0
    ? suggestions
    : value && value.length >= 2
      ? POPULAR_BHUBANESWAR.filter((s) => s.name.toLowerCase().includes(value.toLowerCase()))
      : POPULAR_BHUBANESWAR;

  return (
    <div ref={containerRef} className="flex-1 relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5">{icon}</div>
      <input
        type="text"
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={handleFocus}
        placeholder={placeholder}
        className="w-full bg-secondary rounded-xl py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-body"
        autoComplete="off"
      />
      {/* Clear button when there's text */}
      {value && (
        <button
          type="button"
          onClick={() => { onChange("", null); clear(); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full bg-muted-foreground/10 hover:bg-muted-foreground/20 transition-colors"
        >
          <span className="text-muted-foreground text-xs font-bold">✕</span>
        </button>
      )}
      {showDropdown && displaySuggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1.5 bg-card border border-border rounded-xl shadow-lg overflow-hidden max-h-64 overflow-y-auto">
          {suggestions.length === 0 && (!value || value.length < 2) && (
            <div className="px-4 py-2 border-b border-border/50">
              <p className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider">Popular places</p>
            </div>
          )}
          {displaySuggestions.map((s, i) => {
            const parts = s.displayName.split(",").map((p) => p.trim());
            const primary = parts.slice(0, 2).join(", ");
            const secondary = parts.slice(2, 5).join(", ");
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelect(s)}
                className="w-full text-left px-4 py-3 hover:bg-secondary/80 active:bg-secondary transition-colors border-b border-border/50 last:border-0 flex items-start gap-3"
              >
                <MapPin className="w-4 h-4 text-primary/60 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{primary}</p>
                  {secondary && <p className="text-xs text-muted-foreground truncate mt-0.5">{secondary}</p>}
                </div>
              </button>
            );
          })}
        </div>
      )}
      {showDropdown && loading && suggestions.length === 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1.5 bg-card border border-border rounded-xl shadow-lg p-4 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Searching places…</span>
        </div>
      )}
    </div>
  );
};

export default LocationInput;
