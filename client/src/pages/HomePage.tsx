import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HeroSection } from "@/components/HeroSection";
import { MovieCarousel } from "@/components/MovieCarousel";
import { AIRecommendationModal } from "@/components/AIRecommendationModal";
import { useMovies } from "@/hooks/useMovies";
import { useLocation } from "wouter";
import type { TMDbMovie } from "@/types";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [showAIModal, setShowAIModal] = useState(false);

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

  const {
    data: actionResponse,
    isLoading: actionLoading,
    error: actionError,
  } = useMovies.genre(28); // Action
  const actionMovies = actionResponse?.results || [];

  const {
    data: comedyResponse,
    isLoading: comedyLoading,
    error: comedyError,
  } = useMovies.genre(35); // Comedy
  const comedyMovies = comedyResponse?.results || [];

  const {
    data: dramaResponse,
    isLoading: dramaLoading,
    error: dramaError,
  } = useMovies.genre(18); // Drama
  const dramaMovies = dramaResponse?.results || [];

  const handleViewAll = (category: string) => {
    setLocation(`/category/${category}`);
  };

  const handleAIRecommendations = () => {
    setShowAIModal(true);
  };

  return (
    <div className="pt-16">
      <HeroSection onAIRecommendations={handleAIRecommendations} />
      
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

        {/* Indian Movies Heading */}
        <h2 className="text-3xl font-bold mb-6 text-left text-primary">Indian</h2>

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

        {/* International Movies Heading */}
        <h2 className="text-3xl font-bold mb-6 text-left text-primary">International</h2>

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

        {/* Upcoming Movies Heading */}
        <h2 className="text-3xl font-bold mb-6 text-left text-primary">Upcoming</h2>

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

        {/* Action Movies Heading */}
        <h2 className="text-3xl font-bold mb-6 text-left text-primary">Action</h2>

        {/* Action Movies Section */}
        {actionLoading ? (
          <div className="text-center py-8" data-testid="action-loading">
            Loading action movies...
          </div>
        ) : actionError ? (
          <div className="text-center py-8 text-destructive" data-testid="action-error">
            Failed to load action movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="Action Movies"
            movies={actionMovies}
            onViewAll={() => handleViewAll("genre/28")}
          />
        )}

        {/* Comedy Movies Heading */}
        <h2 className="text-3xl font-bold mb-6 text-left text-primary">Comedy</h2>

        {/* Comedy Movies Section */}
        {comedyLoading ? (
          <div className="text-center py-8" data-testid="comedy-loading">
            Loading comedy movies...
          </div>
        ) : comedyError ? (
          <div className="text-center py-8 text-destructive" data-testid="comedy-error">
            Failed to load comedy movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="Comedy Movies"
            movies={comedyMovies}
            onViewAll={() => handleViewAll("genre/35")}
          />
        )}

        {/* Drama Movies Heading */}

        {/* Drama Movies Section */}
        {dramaLoading ? (
          <div className="text-center py-8" data-testid="drama-loading">
            Loading drama movies...
          </div>
        ) : dramaError ? (
          <div className="text-center py-8 text-destructive" data-testid="drama-error">
            Failed to load drama movies. Please try again later.
          </div>
        ) : (
          <MovieCarousel
            title="Drama Movies"
            movies={dramaMovies}
            onViewAll={() => handleViewAll("genre/18")}
          />
        )}
      </div>

      <AIRecommendationModal
        isOpen={showAIModal}
        onClose={() => setShowAIModal(false)}
      />
    </div>
  );
}
