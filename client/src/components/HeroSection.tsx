import { useState } from "react";
import { Search, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";

interface HeroSectionProps {
  onMLRecommendations: () => void;
}

export function HeroSection({ onMLRecommendations }: HeroSectionProps) {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center hero-gradient" data-testid="hero-section">
      {/* Background Image */}
      <div className="absolute inset-0 opacity-20">
        <div className="w-full h-full bg-gradient-to-br from-primary/20 via-transparent to-accent/20" />
      </div>
      
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight" data-testid="hero-title">
          Discover Indian & <br />
          <span className="text-primary">International Movies</span> <br />
          You'll Love
        </h1>
        
        <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed" data-testid="hero-description">
          Get personalized movie recommendations powered by AI and discover your next favorite film
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center max-w-2xl mx-auto">
          <form onSubmit={handleSearch} className="relative flex-1 w-full" data-testid="hero-search-form">
            <Input
              type="search"
              placeholder="Search for movies, actors, directors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-6 py-4 text-lg rounded-full bg-card border-2 border-border focus:border-primary focus:ring-2 focus:ring-ring outline-none pr-14"
              data-testid="hero-search-input"
            />
            <Button
              type="submit"
              size="sm"
              className="absolute right-2 top-2 p-2 rounded-full"
              data-testid="hero-search-button"
            >
              <Search className="w-4 h-4" />
            </Button>
          </form>
          
          <Button
            onClick={onMLRecommendations}
            className="px-8 py-4 bg-accent hover:bg-accent/80 text-accent-foreground font-semibold rounded-full transition-all button-action whitespace-nowrap"
            data-testid="ml-recommendations-button"
          >
            <Brain className="w-5 h-5 mr-2" />
            ML-Based Recommendations
          </Button>
        </div>
      </div>
    </section>
  );
}
