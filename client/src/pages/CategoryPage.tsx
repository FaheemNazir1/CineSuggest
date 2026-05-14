import { useParams, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MovieCard } from "@/components/MovieCard";
import { useMovies } from "@/hooks/useMovies";
import type { TMDbMovie } from "@/types";

export default function CategoryPage() {
  const { category } = useParams<{ category: string }>();
  const [, setLocation] = useLocation();
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("popularity.desc");

  // Reset page when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [category]);

  const genreMap: Record<string, string> = {
    "28": "Action Movies",
    "35": "Comedy Movies",
    "18": "Drama Movies",
    "878": "Sci-Fi Movies",
    "27": "Horror Movies",
    "10749": "Romance Movies",
  };

  const getCategoryTitle = (cat?: string) => {
    if (cat?.startsWith("genre/")) {
      const genreId = cat.split("/")[1];
      return genreMap[genreId] || "Genre Movies";
    }
    switch (cat) {
      case "trending":
        return "Trending Now";
      case "popular":
        return "Popular Movies";
      case "indian":
        return "Indian Cinema";
      case "international":
        return "International Movies";
      case "upcoming":
        return "Coming Soon";
      default:
        return "Movies";
    }
  };

  const getCategoryHook = (cat?: string) => {
    if (cat?.startsWith("genre/")) {
      const genreId = parseInt(cat.split("/")[1]);
      return useMovies.genre(genreId, currentPage);
    }
    switch (cat) {
      case "trending":
        return useMovies.trending(currentPage);
      case "popular":
        return useMovies.popular(currentPage);
      case "indian":
        return useMovies.indian(currentPage);
      case "international":
        return useMovies.international(currentPage);
      case "upcoming":
        return useMovies.upcoming(currentPage);
      default:
        return useMovies.popular(currentPage);
    }
  };

  const {
    data: moviesResponse,
    isLoading,
    error,
  } = getCategoryHook(category);

  const movies = moviesResponse?.results || [];
  const totalPages = Math.min(moviesResponse?.total_pages || 1, 500); // Limit to 500 pages for performance

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const title = getCategoryTitle(category);

  if (isLoading && currentPage === 1) {
    return (
      <div className="min-h-screen pt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center" data-testid="category-loading">
            <div className="text-2xl font-bold mb-4">Loading {title}...</div>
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
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center" data-testid="category-error">
          <div className="text-xl text-destructive mb-4">
            Failed to load {title.toLowerCase()}
          </div>
          <Button onClick={() => setLocation("/")} variant="outline">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16" data-testid="category-page">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <Button
              onClick={() => setLocation("/")}
              variant="ghost"
              className="mb-4 p-0"
              data-testid="back-to-home"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
            <h1 className="text-3xl md:text-4xl font-bold section-header" data-testid="category-title">
              {title}
            </h1>
            {moviesResponse && (
              <p className="text-muted-foreground mt-2" data-testid="results-count">
                Showing {movies.length} of {moviesResponse.total_results.toLocaleString()} results
              </p>
            )}
          </div>

          {/* Filters - Placeholder for future implementation */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy} disabled>
                <SelectTrigger className="w-48" data-testid="sort-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity.desc">Most Popular</SelectItem>
                  <SelectItem value="vote_average.desc">Highest Rated</SelectItem>
                  <SelectItem value="release_date.desc">Newest First</SelectItem>
                  <SelectItem value="title.asc">A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Movies Grid */}
        {movies.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-12" data-testid="movies-grid">
              {movies.map((movie: TMDbMovie) => (
                <div key={movie.id} className="flex justify-center">
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4" data-testid="pagination">
                <Button
                  variant="outline"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1 || isLoading}
                  data-testid="prev-page"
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
                        data-testid="page-1"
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
                      data-testid={`page-${currentPage - 1}`}
                    >
                      {currentPage - 1}
                    </Button>
                  )}

                  <Button variant="default" size="sm" disabled data-testid={`current-page-${currentPage}`}>
                    {currentPage}
                  </Button>

                  {currentPage < totalPages && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={isLoading}
                      data-testid={`page-${currentPage + 1}`}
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
                        data-testid={`page-${totalPages}`}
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
                  data-testid="next-page"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16" data-testid="no-movies">
            <div className="text-xl text-muted-foreground">
              No movies found in this category.
            </div>
          </div>
        )}

        {/* Loading overlay for page changes */}
        {isLoading && currentPage > 1 && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" data-testid="page-loading">
            <div className="bg-card p-6 rounded-lg">
              <div className="text-lg">Loading page {currentPage}...</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
