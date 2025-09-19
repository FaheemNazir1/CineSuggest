import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MovieCard } from "@/components/MovieCard";
import type { TMDbResponse, TMDbMovie } from "@/types";

export default function SearchResults() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Get query from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get("q");
    if (query) {
      setSearchQuery(query);
    }
  }, []);

  // Reset page when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const {
    data: searchResults,
    isLoading,
    error,
  } = useQuery<TMDbResponse>({
    queryKey: [`/api/movies/search?q=${encodeURIComponent(searchQuery)}&page=${currentPage}`],
    enabled: !!searchQuery.trim(),
    retry: false,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const newUrl = `/search?q=${encodeURIComponent(searchQuery)}`;
      window.history.pushState(null, "", newUrl);
      setCurrentPage(1);
    }
  };

  const handlePageChange = (newPage: number) => {
    const totalPages = Math.min(searchResults?.total_pages || 1, 500);
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const movies = searchResults?.results || [];
  const totalPages = Math.min(searchResults?.total_pages || 1, 500);

  return (
    <div className="min-h-screen pt-16" data-testid="search-results-page">
      <div className="container mx-auto px-4 py-12">
        {/* Header with Search */}
        <div className="mb-8">
          <Button
            onClick={() => setLocation("/")}
            variant="ghost"
            className="mb-4 p-0"
            data-testid="back-to-home"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>

          <h1 className="text-3xl md:text-4xl font-bold section-header mb-6" data-testid="search-title">
            Search Movies
          </h1>

          <form onSubmit={handleSearch} className="flex gap-4 max-w-2xl" data-testid="search-form">
            <Input
              type="search"
              placeholder="Search for movies, actors, directors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
              data-testid="search-input"
            />
            <Button type="submit" data-testid="search-submit">
              <Search className="w-4 h-4" />
            </Button>
          </form>
        </div>

        {/* Results */}
        {!searchQuery.trim() ? (
          <div className="text-center py-16" data-testid="search-prompt">
            <Search className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <div className="text-xl text-muted-foreground">
              Enter a search term to find movies
            </div>
          </div>
        ) : isLoading ? (
          <div className="text-center py-8" data-testid="search-loading">
            <div className="text-xl mb-4">Searching for "{searchQuery}"...</div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="bg-secondary rounded-lg animate-pulse">
                  <div className="w-full h-80 bg-muted rounded-t-lg" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-muted rounded" />
                    <div className="h-3 bg-muted rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-16" data-testid="search-error">
            <div className="text-xl text-destructive mb-4">
              Search failed. Please try again.
            </div>
            <Button onClick={() => window.location.reload()} variant="outline">
              Try Again
            </Button>
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-16" data-testid="no-search-results">
            <div className="text-xl text-muted-foreground mb-4">
              No movies found for "{searchQuery}"
            </div>
            <div className="text-muted-foreground">
              Try searching with different keywords or check your spelling
            </div>
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="mb-8" data-testid="search-results-header">
              <h2 className="text-2xl font-bold mb-2">
                Search Results for "{searchQuery}"
              </h2>
              <p className="text-muted-foreground">
                Found {searchResults?.total_results.toLocaleString()} movies
                {currentPage > 1 && ` (Page ${currentPage} of ${totalPages})`}
              </p>
            </div>

            {/* Movies Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-12" data-testid="search-results-grid">
              {movies.map((movie: TMDbMovie) => (
                <div key={movie.id} className="flex justify-center">
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4" data-testid="search-pagination">
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1 || isLoading}
                  data-testid="search-prev-page"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                <div className="flex items-center gap-2">
                  {currentPage > 2 && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePageChange(1)}
                        disabled={isLoading}
                        data-testid="search-page-1"
                      >
                        1
                      </Button>
                      {currentPage > 3 && <span className="text-muted-foreground">...</span>}
                    </>
                  )}

                  {currentPage > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={isLoading}
                      data-testid={`search-page-${currentPage - 1}`}
                    >
                      {currentPage - 1}
                    </Button>
                  )}

                  <Button variant="default" size="sm" disabled data-testid={`search-current-page-${currentPage}`}>
                    {currentPage}
                  </Button>

                  {currentPage < totalPages && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={isLoading}
                      data-testid={`search-page-${currentPage + 1}`}
                    >
                      {currentPage + 1}
                    </Button>
                  )}

                  {currentPage < totalPages - 1 && (
                    <>
                      {currentPage < totalPages - 2 && <span className="text-muted-foreground">...</span>}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePageChange(totalPages)}
                        disabled={isLoading}
                        data-testid={`search-page-${totalPages}`}
                      >
                        {totalPages}
                      </Button>
                    </>
                  )}
                </div>

                <Button
                  variant="outline"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages || isLoading}
                  data-testid="search-next-page"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
