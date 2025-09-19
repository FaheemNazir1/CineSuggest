import { useState } from "react";
import { Link } from "wouter";
import { ThumbsUp, ThumbsDown, Plus, Bookmark, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { TMDbMovie } from "@/types";

interface MovieCardProps {
  movie: TMDbMovie;
  showInteractionButtons?: boolean;
}

export function MovieCard({ movie, showInteractionButtons = true }: MovieCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isHovered, setIsHovered] = useState(false);

  const interactionMutation = useMutation({
    mutationFn: async (interaction: any) => {
      const response = await apiRequest("POST", `/api/movies/${movie.id}/interact`, interaction);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/watched"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/watch-later"] });
      toast({
        title: "Success",
        description: "Movie interaction saved successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in to interact with movies",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save interaction",
        variant: "destructive",
      });
    },
  });

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to like movies",
        variant: "destructive",
      });
      return;
    }
    interactionMutation.mutate({ liked: true, disliked: false });
  };

  const handleDislike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to dislike movies",
        variant: "destructive",
      });
      return;
    }
    interactionMutation.mutate({ liked: false, disliked: true });
  };

  const handleAddToWatched = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to add movies to watched list",
        variant: "destructive",
      });
      return;
    }
    interactionMutation.mutate({ watched: true });
  };

  const handleWatchLater = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to add movies to watch later",
        variant: "destructive",
      });
      return;
    }
    interactionMutation.mutate({ watchLater: true });
  };

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : "/api/placeholder/300/450";

  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : "";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  return (
    <div
      className="movie-card flex-shrink-0 w-64 bg-card rounded-xl overflow-hidden cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`movie-card-${movie.id}`}
    >
      <Link href={`/movie/${movie.id}`}>
        <div className="relative">
          <img
            src={posterUrl}
            alt={`${movie.title} poster`}
            className="w-full h-80 object-cover"
            loading="lazy"
            data-testid={`movie-poster-${movie.id}`}
          />
          <div className="absolute top-4 right-4 bg-accent text-accent-foreground px-2 py-1 rounded-full text-sm font-semibold">
            {rating} <Star className="inline w-3 h-3 ml-1" />
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/movie/${movie.id}`}>
          <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors" data-testid={`movie-title-${movie.id}`}>
            {movie.title}
          </h3>
        </Link>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          {releaseYear && <span data-testid={`movie-year-${movie.id}`}>{releaseYear}</span>}
          {movie.genres && movie.genres.length > 0 && (
            <>
              <span>•</span>
              <span data-testid={`movie-genre-${movie.id}`}>{movie.genres[0].name}</span>
            </>
          )}
          {movie.runtime && (
            <>
              <span>•</span>
              <span data-testid={`movie-runtime-${movie.id}`}>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span>
            </>
          )}
        </div>

        {showInteractionButtons && (
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={handleLike}
                disabled={interactionMutation.isPending}
                className="button-action p-2"
                data-testid={`like-button-${movie.id}`}
              >
                <ThumbsUp className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleDislike}
                disabled={interactionMutation.isPending}
                className="button-action p-2"
                data-testid={`dislike-button-${movie.id}`}
              >
                <ThumbsDown className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleAddToWatched}
                disabled={interactionMutation.isPending}
                className="button-action p-2"
                data-testid={`add-to-watched-button-${movie.id}`}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleWatchLater}
              disabled={interactionMutation.isPending}
              className="text-muted-foreground hover:text-foreground"
              data-testid={`watch-later-button-${movie.id}`}
            >
              <Bookmark className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
