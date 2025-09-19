import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HeroSection } from "@/components/HeroSection";
import { MovieCarousel } from "@/components/MovieCarousel";
import { MLRecommendationModal } from "@/components/MLRecommendationModal";
import { useMovies } from "@/hooks/useMovies";
import { useLocation } from "wouter";
import type { TMDbMovie } from "@/types";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [showMLModal, setShowMLModal] = useState(false);

  const {
    data: trendingResponse,
    isLoading: trendingLoading,
    error: trendingError,
  } = useMovies.trending();
  const trendingMovies = trendingResponse?.results || [];

  const {
    data: popularResponse,
    isLoading: popularLoading,
    error: popularError,
  } = useMovies.popular();
  const popularMovies = popularResponse?.results || [];

  const {
    data: indianResponse,
    isLoading: indianLoading,
    error: indianError,
  } = useMovies.indian();
  const indianMovies = indianResponse?.results || [];

  const {
    data: internationalResponse,
    isLoading: internationalLoading,
    error: internationalError,
  } = useMovies.international();
  const internationalMovies = internationalResponse?.results || [];

  const {
    data: upcomingResponse,
    isLoading: upcomingLoading,
    error: upcomingError,
  } = useMovies.upcoming();
  const upcomingMovies = upcomingResponse?.results || [];

  const handleViewAll = (category: string) => {
    setLocation(`/category/${category}`);
  };

  const handleMLRecommendations = () => {
    setShowMLModal(true);
  };

  return (
    <div className="pt-16">
      <HeroSection onMLRecommendations={handleMLRecommendations} />
      
      <div className="container mx-auto px-4 py-12 space-y-16">
        {/* Trending Now Section */}
        {trendingLoading ? (
          <div className="text-center py-8" data-testid="trending-loading">
            Loading trending movies...
          </div>
        ) : trendingError ? (
          <div className="text-center py-8 text-destructive" data-testid="trending-error">
            Failed to load trending movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="Trending Now"
            movies={trendingMovies}
            onViewAll={() => handleViewAll("trending")}
          />
        )}

        {/* Popular Movies Section */}
        {popularLoading ? (
          <div className="text-center py-8" data-testid="popular-loading">
            Loading popular movies...
          </div>
        ) : popularError ? (
          <div className="text-center py-8 text-destructive" data-testid="popular-error">
            Failed to load popular movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="Popular Movies"
            movies={popularMovies}
            onViewAll={() => handleViewAll("popular")}
          />
        )}

        {/* Indian Cinema Section */}
        {indianLoading ? (
          <div className="text-center py-8" data-testid="indian-loading">
            Loading Indian cinema...
          </div>
        ) : indianError ? (
          <div className="text-center py-8 text-destructive" data-testid="indian-error">
            Failed to load Indian movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="Indian Cinema"
            movies={indianMovies}
            onViewAll={() => handleViewAll("indian")}
          />
        )}

        {/* International Movies Section */}
        {internationalLoading ? (
          <div className="text-center py-8" data-testid="international-loading">
            Loading international movies...
          </div>
        ) : internationalError ? (
          <div className="text-center py-8 text-destructive" data-testid="international-error">
            Failed to load international movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="International Movies"
            movies={internationalMovies}
            onViewAll={() => handleViewAll("international")}
          />
        )}

        {/* Coming Soon Section */}
        {upcomingLoading ? (
          <div className="text-center py-8" data-testid="upcoming-loading">
            Loading upcoming movies...
          </div>
        ) : upcomingError ? (
          <div className="text-center py-8 text-destructive" data-testid="upcoming-error">
            Failed to load upcoming movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="Coming Soon"
            movies={upcomingMovies}
            onViewAll={() => handleViewAll("upcoming")}
          />
        )}
      </div>

      <MLRecommendationModal
        isOpen={showMLModal}
        onClose={() => setShowMLModal(false)}
      />
    </div>
  );
}
