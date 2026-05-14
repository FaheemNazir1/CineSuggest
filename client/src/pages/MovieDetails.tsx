import { useParams, Link } from "wouter";
import { ArrowLeft, Star, Calendar, Clock, Globe, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MovieReviewSection } from "@/components/MovieReviewSection";
import { useMovieInteractions } from "@/hooks/useMovieInteractions";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { TMDbMovie, MovieReview } from "@/types";

export default function MovieDetails() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const {
    like,
    dislike,
    addToWatched,
    addToWatchLater,
    isLiking,
    isDisliking,
    isAddingToWatched,
    isAddingToWatchLater,
  } = useMovieInteractions();

  const {
    data: movie,
    isLoading: movieLoading,
    error: movieError,
  } = useQuery<TMDbMovie>({
    queryKey: [`/api/movies/${id}`],
    enabled: !!id,
    retry: false,
  });

  const {
    data: reviews = [],
    isLoading: reviewsLoading,
  } = useQuery<MovieReview[]>({
    queryKey: [`/api/movies/${id}/reviews`],
    enabled: !!id,
    retry: false,
  });

  const handleInteraction = async (action: string, interactionFn: () => Promise<any>) => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: `Please log in to ${action}`,
        variant: "destructive",
      });
      return;
    }

    if (!id) return;

    try {
      await interactionFn();
    } catch (error: any) {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Error",
        description: `Failed to ${action}`,
        variant: "destructive",
      });
    }
  };

  const getImageUrl = (path?: string, size: "w500" | "w780" | "original" = "w780") => {
    return path ? `https://image.tmdb.org/t/p/${size}${path}` : "/api/placeholder/800/450";
  };

  const formatRuntime = (minutes?: number) => {
    if (!minutes) return "N/A";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatReleaseDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (movieLoading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center" data-testid="movie-loading">
          <div className="text-xl">Loading movie details...</div>
        </div>
      </div>
    );
  }

  if (movieError || !movie) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center" data-testid="movie-error">
          <div className="text-xl text-destructive mb-4">
            Failed to load movie details
          </div>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const backdropUrl = getImageUrl(movie.backdrop_path, "original");
  const posterUrl = getImageUrl(movie.poster_path, "w500");
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  // Parse genres if it's a string (from database)
  const parsedGenres = movie.genres ? (typeof movie.genres === 'string' ? JSON.parse(movie.genres) : movie.genres) : [];

  return (
    <div className="min-h-screen pt-16" data-testid="movie-details-page">
      {/* Hero Section with Backdrop */}
      <div className="relative h-96 bg-gradient-to-t from-background to-transparent">
        <img
          src={backdropUrl}
          alt={`${movie.title} backdrop`}
          className="w-full h-full object-cover"
          data-testid="movie-backdrop"
        />
        <div className="absolute inset-0 bg-black/60" />
        
        {/* Back Button */}
        <Link href="/" className="absolute top-8 left-8">
          <Button variant="secondary" size="sm" data-testid="back-button">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>

        {/* Movie Title and Rating */}
        <div className="absolute bottom-8 left-8 right-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="movie-title">
            {movie.title}
          </h1>
          <div className="flex items-center gap-4 text-lg">
            <div className="flex items-center gap-2 bg-accent text-accent-foreground px-3 py-1 rounded-full">
              <span className="font-semibold" data-testid="movie-rating">
                {rating}
              </span>
              <Star className="w-4 h-4" />
            </div>
            {movie.release_date && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span data-testid="movie-year">
                  {new Date(movie.release_date).getFullYear()}
                </span>
              </div>
            )}
            {parsedGenres.length > 0 && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <span data-testid="movie-genres">
                  {parsedGenres.map(g => g.name).join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Movie Info */}
          <div className="md:col-span-2 space-y-8">
            {/* Synopsis */}
            <div>
              <h2 className="text-2xl font-bold mb-4">Synopsis</h2>
              <p className="text-muted-foreground leading-relaxed" data-testid="movie-overview">
                {movie.overview || "No synopsis available."}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button
                onClick={() => handleInteraction("like this movie", () => like(id!))}
                disabled={isLiking}
                className="button-action"
                data-testid="like-movie-button"
              >
                <i className="fas fa-thumbs-up mr-2"></i>
                {isLiking ? "Liking..." : "Like"}
              </Button>
              
              <Button
                variant="secondary"
                onClick={() => handleInteraction("dislike this movie", () => dislike(id!))}
                disabled={isDisliking}
                className="button-action"
                data-testid="dislike-movie-button"
              >
                <i className="fas fa-thumbs-down mr-2"></i>
                {isDisliking ? "Disliking..." : "Dislike"}
              </Button>
              
              <Button
                variant="secondary"
                onClick={() => handleInteraction("add to watched", () => addToWatched(id!))}
                disabled={isAddingToWatched}
                className="button-action bg-accent hover:bg-accent/80 text-accent-foreground"
                data-testid="add-to-watched-button"
              >
                <i className="fas fa-plus mr-2"></i>
                {isAddingToWatched ? "Adding..." : "Add to Watched"}
              </Button>
              
              <Button
                variant="secondary"
                onClick={() => handleInteraction("add to watch later", () => addToWatchLater(id!))}
                disabled={isAddingToWatchLater}
                className="button-action"
                data-testid="watch-later-movie-button"
              >
                <i className="fas fa-bookmark mr-2"></i>
                {isAddingToWatchLater ? "Adding..." : "Watch Later"}
              </Button>
            </div>

            {/* Reviews Section */}
            <MovieReviewSection movieId={id!} reviews={reviews} reviewsLoading={reviewsLoading} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Movie Poster */}
            <img
              src={posterUrl}
              alt={`${movie.title} poster`}
              className="w-full rounded-lg shadow-lg"
              data-testid="movie-poster-details"
            />

            {/* Movie Details */}
            <div className="bg-secondary rounded-lg p-6 space-y-4">
              <h3 className="text-lg font-semibold mb-4">Movie Details</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 mt-1 text-muted-foreground flex-shrink-0" />
                  <div>
                    <div className="text-muted-foreground">Release Date</div>
                    <div data-testid="release-date">{formatReleaseDate(movie.release_date)}</div>
                  </div>
                </div>

                {movie.runtime && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 mt-1 text-muted-foreground flex-shrink-0" />
                    <div>
                      <div className="text-muted-foreground">Runtime</div>
                      <div data-testid="runtime">{formatRuntime(movie.runtime)}</div>
                    </div>
                  </div>
                )}

                {movie.original_language && (
                  <div className="flex items-start gap-3">
                    <Globe className="w-4 h-4 mt-1 text-muted-foreground flex-shrink-0" />
                    <div>
                      <div className="text-muted-foreground">Language</div>
                      <div data-testid="language">{movie.original_language.toUpperCase()}</div>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Star className="w-4 h-4 mt-1 text-muted-foreground flex-shrink-0" />
                  <div>
                    <div className="text-muted-foreground">IMDb Rating</div>
                    <div data-testid="imdb-rating">{rating}/10</div>
                  </div>
                </div>

                {movie.vote_count && (
                  <div className="flex items-start gap-3">
                    <User className="w-4 h-4 mt-1 text-muted-foreground flex-shrink-0" />
                    <div>
                      <div className="text-muted-foreground">Vote Count</div>
                      <div data-testid="vote-count">{movie.vote_count.toLocaleString()}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Genres */}
              {parsedGenres.length > 0 && (
                <div className="pt-4 border-t border-border">
                  <div className="text-muted-foreground text-sm mb-2">Genres</div>
                  <div className="flex flex-wrap gap-2" data-testid="movie-genre-badges">
                    {parsedGenres.map((genre) => (
                      <Badge key={genre.id} variant="secondary">
                        {genre.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
