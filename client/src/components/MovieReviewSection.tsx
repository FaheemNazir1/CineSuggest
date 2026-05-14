import { useState } from "react";
import { Star, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { MovieReview } from "@/types";

interface MovieReviewSectionProps {
  movieId: string;
  reviews: MovieReview[];
  reviewsLoading: boolean;
}

export function MovieReviewSection({ movieId, reviews, reviewsLoading }: MovieReviewSectionProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  const reviewMutation = useMutation({
    mutationFn: async (reviewData: { rating: number; reviewText?: string }) => {
      const response = await apiRequest("POST", `/api/movies/${movieId}/reviews`, reviewData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/movies/${movieId}/reviews`] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/reviews"] });
      setReviewText("");
      setRating(0);
      toast({
        title: "Review Submitted",
        description: "Your review has been posted successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in to write a review",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to write a review",
        variant: "destructive",
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: "Rating Required",
        description: "Please select a rating before submitting",
        variant: "destructive",
      });
      return;
    }

    reviewMutation.mutate({
      rating,
      reviewText: reviewText.trim() || undefined,
    });
  };

  const renderStars = (currentRating: number, isInteractive: boolean = false) => {
    return Array.from({ length: 5 }, (_, i) => {
      const starIndex = i + 1;
      const isActive = starIndex <= (isInteractive ? (hoveredRating || rating) : currentRating);
      
      return (
        <Star
          key={i}
          className={`w-4 h-4 cursor-${isInteractive ? "pointer" : "default"} transition-colors ${
            isActive ? "text-accent fill-accent" : "text-muted-foreground"
          }`}
          onClick={isInteractive ? () => setRating(starIndex) : undefined}
          onMouseEnter={isInteractive ? () => setHoveredRating(starIndex) : undefined}
          onMouseLeave={isInteractive ? () => setHoveredRating(0) : undefined}
          data-testid={isInteractive ? `rating-star-${starIndex}` : `review-star-${i}`}
        />
      );
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-8" data-testid="movie-review-section">
      {/* Write Review Section */}
      <div className="bg-secondary rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-6">Write a Review</h3>
        
        {isAuthenticated ? (
          <form onSubmit={handleSubmitReview} className="space-y-4" data-testid="review-form">
            <div>
              <label className="block text-sm font-medium mb-2">Your Rating *</label>
              <div className="flex gap-1" data-testid="rating-stars">
                {renderStars(rating, true)}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Your Review (Optional)</label>
              <Textarea
                placeholder="Share your thoughts about this movie..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="min-h-24 resize-none"
                maxLength={1000}
                data-testid="review-textarea"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {reviewText.length}/1000 characters
              </div>
            </div>
            
            <Button
              type="submit"
              disabled={rating === 0 || reviewMutation.isPending}
              className="flex items-center gap-2"
              data-testid="submit-review-button"
            >
              <Send className="w-4 h-4" />
              {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
            </Button>
          </form>
        ) : (
          <div className="text-center py-8" data-testid="login-prompt">
            <p className="text-muted-foreground mb-4">
              Please log in to write a review for this movie
            </p>
            <p className="text-sm text-muted-foreground">
              Share your thoughts and help others discover great movies!
            </p>
          </div>
        )}
      </div>

      {/* Reviews Display */}
      <div>
        <h3 className="text-xl font-semibold mb-6">
          User Reviews {reviews.length > 0 && `(${reviews.length})`}
        </h3>
        
        {reviewsLoading ? (
          <div className="space-y-4" data-testid="reviews-loading">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-secondary rounded-lg p-4 animate-pulse">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-4 bg-muted rounded w-32" />
                  <div className="h-4 bg-muted rounded w-24" />
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-muted rounded w-full" />
                  <div className="h-3 bg-muted rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : reviews.length > 0 ? (
          <div className="space-y-4" data-testid="reviews-list">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-secondary rounded-lg p-4"
                data-testid={`review-${review.id}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-medium" data-testid={`reviewer-name-${review.id}`}>
                      {review.user?.username || "Anonymous"}
                    </span>
                    <div className="flex items-center gap-1">
                      {renderStars(review.rating)}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground" data-testid={`review-date-${review.id}`}>
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                
                {review.reviewText && (
                  <p className="text-muted-foreground leading-relaxed" data-testid={`review-text-${review.id}`}>
                    {review.reviewText}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground" data-testid="no-reviews">
            <p className="text-lg mb-2">No reviews yet</p>
            <p>Be the first to share your thoughts about this movie!</p>
          </div>
        )}
      </div>
    </div>
  );
}
