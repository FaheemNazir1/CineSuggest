import { useState } from "react";
import { X, Star, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Link } from "wouter";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface WatchedMovie {
  id: string;
  userId: string;
  movieId: string;
  watched: boolean;
  watchLater: boolean;
  createdAt: string;
  updatedAt: string;
  movie: {
    id: string;
    title: string;
    posterPath?: string;
    releaseDate?: string;
    voteAverage?: string;
  };
}

interface UserReview {
  id: string;
  userId: string;
  movieId: string;
  rating: number;
  reviewText?: string;
  createdAt: string;
  movie: {
    id: string;
    title: string;
    posterPath?: string;
  };
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("watched");

  const {
    data: watchedMovies = [],
    isLoading: watchedLoading,
    error: watchedError,
  } = useQuery<WatchedMovie[]>({
    queryKey: ["/api/user/watched"],
    enabled: isOpen && !!user,
    retry: false,
  });

  const {
    data: watchLaterMovies = [],
    isLoading: watchLaterLoading,
    error: watchLaterError,
  } = useQuery<WatchedMovie[]>({
    queryKey: ["/api/user/watch-later"],
    enabled: isOpen && !!user,
    retry: false,
  });

  const {
    data: likedMovies = [],
    isLoading: likedLoading,
    error: likedError,
  } = useQuery<WatchedMovie[]>({
    queryKey: ["/api/user/liked"],
    enabled: isOpen && !!user,
    retry: false,
  });

  const {
    data: dislikedMovies = [],
    isLoading: dislikedLoading,
    error: dislikedError,
  } = useQuery<WatchedMovie[]>({
    queryKey: ["/api/user/disliked"],
    enabled: isOpen && !!user,
    retry: false,
  });

  const {
    data: userReviews = [],
    isLoading: reviewsLoading,
    error: reviewsError,
  } = useQuery<UserReview[]>({
    queryKey: ["/api/user/reviews"],
    enabled: isOpen && !!user,
    retry: false,
  });

  const removeFromWatchLaterMutation = useMutation({
    mutationFn: async (movieId: string) => {
      const response = await apiRequest("POST", `/api/movies/${movieId}/interact`, {
        watchLater: false,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/watch-later"] });
      toast({
        title: "Removed from Watch Later",
        description: "Movie has been removed from your watch later list",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        onClose();
        return;
      }
      toast({
        title: "Error",
        description: "Failed to remove from watch later",
        variant: "destructive",
      });
    },
  });

  const removeLikeMutation = useMutation({
    mutationFn: async (movieId: string) => {
      const response = await apiRequest("POST", `/api/movies/${movieId}/interact`, {
        liked: false,
        disliked: false,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/liked"] });
      toast({
        title: "Removed Like",
        description: "Movie has been removed from your liked list",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        onClose();
        return;
      }
      toast({
        title: "Error",
        description: "Failed to remove like",
        variant: "destructive",
      });
    },
  });

  const removeDislikeMutation = useMutation({
    mutationFn: async (movieId: string) => {
      const response = await apiRequest("POST", `/api/movies/${movieId}/interact`, {
        liked: false,
        disliked: false,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/disliked"] });
      toast({
        title: "Removed Dislike",
        description: "Movie has been removed from your disliked list",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        onClose();
        return;
      }
      toast({
        title: "Error",
        description: "Failed to remove dislike",
        variant: "destructive",
      });
    },
  });

  const getImageUrl = (path?: string) => {
    return path ? `https://image.tmdb.org/t/p/w300${path}` : "/api/placeholder/150/225";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? "text-accent fill-accent" : "text-muted-foreground"}`}
      />
    ));
  };

  if (!user) return null;

  const watchedCount = watchedMovies.length;
  const reviewCount = userReviews.length;
  const watchLaterCount = watchLaterMovies.length;
  const likedCount = likedMovies.length;
  const dislikedCount = dislikedMovies.length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="profile-modal">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold">My Profile</DialogTitle>
        </DialogHeader>

        {/* Profile Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-secondary rounded-lg p-4 text-center" data-testid="watched-count-stat">
            <div className="text-xl font-bold text-primary">{watchedCount}</div>
            <div className="text-xs text-muted-foreground">Watched</div>
          </div>
          <div className="bg-secondary rounded-lg p-4 text-center" data-testid="liked-count-stat">
            <div className="text-xl font-bold text-primary">{likedCount}</div>
            <div className="text-xs text-muted-foreground">Liked</div>
          </div>
          <div className="bg-secondary rounded-lg p-4 text-center" data-testid="disliked-count-stat">
            <div className="text-xl font-bold text-primary">{dislikedCount}</div>
            <div className="text-xs text-muted-foreground">Disliked</div>
          </div>
          <div className="bg-secondary rounded-lg p-4 text-center" data-testid="watch-later-count-stat">
            <div className="text-xl font-bold text-primary">{watchLaterCount}</div>
            <div className="text-xs text-muted-foreground">Watch Later</div>
          </div>
          <div className="bg-secondary rounded-lg p-4 text-center" data-testid="review-count-stat">
            <div className="text-xl font-bold text-primary">{reviewCount}</div>
            <div className="text-xs text-muted-foreground">Reviews</div>
          </div>
        </div>

        {/* Profile Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="watched" data-testid="watched-tab">
              Watched
            </TabsTrigger>
            <TabsTrigger value="liked" data-testid="liked-tab">
              Liked
            </TabsTrigger>
            <TabsTrigger value="disliked" data-testid="disliked-tab">
              Disliked
            </TabsTrigger>
            <TabsTrigger value="watchLater" data-testid="watch-later-tab">
              Watch Later
            </TabsTrigger>
            <TabsTrigger value="reviews" data-testid="reviews-tab">
              Reviews
            </TabsTrigger>
          </TabsList>

          <TabsContent value="watched" className="space-y-4" data-testid="watched-content">
            <h3 className="text-xl font-semibold">Watched Movies</h3>
            {watchedLoading ? (
              <div className="text-center py-8">Loading watched movies...</div>
            ) : watchedError ? (
              <div className="text-center py-8 text-destructive">
                Failed to load watched movies. Please try again.
              </div>
            ) : watchedMovies.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {watchedMovies.map((item) => (
                  <Link
                    key={item.id}
                    href={`/movie/${item.movie.id}`}
                    className="block bg-secondary rounded-lg overflow-hidden hover:bg-secondary/80 transition-colors"
                    data-testid={`watched-movie-${item.movie.id}`}
                  >
                    <img
                      src={getImageUrl(item.movie.posterPath)}
                      alt={item.movie.title}
                      className="w-full h-32 object-cover"
                    />
                    <div className="p-3">
                      <h4 className="font-medium text-sm mb-1 line-clamp-1">{item.movie.title}</h4>
                      <p className="text-xs text-muted-foreground">
                        Watched {formatDate(item.updatedAt)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No watched movies yet. Start watching some movies!
              </div>
            )}
          </TabsContent>

          <TabsContent value="liked" className="space-y-4" data-testid="liked-content">
            <h3 className="text-xl font-semibold">Liked Movies</h3>
            {likedLoading ? (
              <div className="text-center py-8">Loading liked movies...</div>
            ) : likedError ? (
              <div className="text-center py-8 text-destructive">
                Failed to load liked movies. Please try again.
              </div>
            ) : likedMovies.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {likedMovies.map((item) => (
                  <div
                    key={item.id}
                    className="bg-secondary rounded-lg overflow-hidden relative group"
                    data-testid={`liked-movie-${item.movie.id}`}
                  >
                    <Link href={`/movie/${item.movie.id}`}>
                      <img
                        src={getImageUrl(item.movie.posterPath)}
                        alt={item.movie.title}
                        className="w-full h-32 object-cover hover:opacity-80 transition-opacity"
                      />
                    </Link>
                    <div className="p-3">
                      <Link
                        href={`/movie/${item.movie.id}`}
                        className="font-medium text-sm mb-1 line-clamp-1 hover:text-primary transition-colors block"
                      >
                        {item.movie.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Liked {formatDate(item.updatedAt)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="absolute top-2 right-2 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeLikeMutation.mutate(item.movie.id)}
                      disabled={removeLikeMutation.isPending}
                      data-testid={`remove-like-${item.movie.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No liked movies yet. Like some movies to see them here!
              </div>
            )}
          </TabsContent>

          <TabsContent value="disliked" className="space-y-4" data-testid="disliked-content">
            <h3 className="text-xl font-semibold">Disliked Movies</h3>
            {dislikedLoading ? (
              <div className="text-center py-8">Loading disliked movies...</div>
            ) : dislikedError ? (
              <div className="text-center py-8 text-destructive">
                Failed to load disliked movies. Please try again.
              </div>
            ) : dislikedMovies.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {dislikedMovies.map((item) => (
                  <div
                    key={item.id}
                    className="bg-secondary rounded-lg overflow-hidden relative group"
                    data-testid={`disliked-movie-${item.movie.id}`}
                  >
                    <Link href={`/movie/${item.movie.id}`}>
                      <img
                        src={getImageUrl(item.movie.posterPath)}
                        alt={item.movie.title}
                        className="w-full h-32 object-cover hover:opacity-80 transition-opacity"
                      />
                    </Link>
                    <div className="p-3">
                      <Link
                        href={`/movie/${item.movie.id}`}
                        className="font-medium text-sm mb-1 line-clamp-1 hover:text-primary transition-colors block"
                      >
                        {item.movie.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Disliked {formatDate(item.updatedAt)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="absolute top-2 right-2 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeDislikeMutation.mutate(item.movie.id)}
                      disabled={removeDislikeMutation.isPending}
                      data-testid={`remove-dislike-${item.movie.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No disliked movies yet. Dislike some movies to see them here!
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4" data-testid="reviews-content">
            <h3 className="text-xl font-semibold">My Reviews</h3>
            {reviewsLoading ? (
              <div className="text-center py-8">Loading reviews...</div>
            ) : reviewsError ? (
              <div className="text-center py-8 text-destructive">
                Failed to load reviews. Please try again.
              </div>
            ) : userReviews.length > 0 ? (
              <div className="space-y-4">
              {userReviews.map((review) => {
                if (!review.movie) {
                  return null;
                }
                return (
                  <div
                    key={review.id}
                    className="bg-secondary rounded-lg p-4"
                    data-testid={`review-${review.id}`}
                  >
                    <div className="flex items-start gap-4">
                      <Link href={`/movie/${review.movie.id}`}>
                        <img
                          src={getImageUrl(review.movie.posterPath)}
                          alt={review.movie.title}
                          className="w-16 h-24 object-cover rounded hover:opacity-80 transition-opacity"
                        />
                      </Link>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <Link
                            href={`/movie/${review.movie.id}`}
                            className="font-semibold hover:text-primary transition-colors"
                          >
                            {review.movie.title}
                          </Link>
                          <div className="flex items-center gap-2">
                            <div className="flex">{renderStars(review.rating)}</div>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                        </div>
                        {review.reviewText && (
                          <p className="text-muted-foreground text-sm">{review.reviewText}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No reviews written yet. Start reviewing movies you've watched!
              </div>
            )}
          </TabsContent>

          <TabsContent value="watchLater" className="space-y-4" data-testid="watch-later-content">
            <h3 className="text-xl font-semibold">Watch Later</h3>
            {watchLaterLoading ? (
              <div className="text-center py-8">Loading watch later movies...</div>
            ) : watchLaterError ? (
              <div className="text-center py-8 text-destructive">
                Failed to load watch later movies. Please try again.
              </div>
            ) : watchLaterMovies.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {watchLaterMovies.map((item) => (
                  <div
                    key={item.id}
                    className="bg-secondary rounded-lg overflow-hidden relative group"
                    data-testid={`watch-later-movie-${item.movie.id}`}
                  >
                    <Link href={`/movie/${item.movie.id}`}>
                      <img
                        src={getImageUrl(item.movie.posterPath)}
                        alt={item.movie.title}
                        className="w-full h-32 object-cover hover:opacity-80 transition-opacity"
                      />
                    </Link>
                    <div className="p-3">
                      <Link
                        href={`/movie/${item.movie.id}`}
                        className="font-medium text-sm mb-1 line-clamp-1 hover:text-primary transition-colors block"
                      >
                        {item.movie.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Added {formatDate(item.updatedAt)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="absolute top-2 right-2 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeFromWatchLaterMutation.mutate(item.movie.id)}
                      disabled={removeFromWatchLaterMutation.isPending}
                      data-testid={`remove-watch-later-${item.movie.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No movies in your watch later list. Add some movies you want to watch!
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
