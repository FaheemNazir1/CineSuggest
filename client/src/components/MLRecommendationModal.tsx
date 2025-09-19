import { useState } from "react";
import { X, Brain, Sparkles, RefreshCw, RotateCcw, Star, ThumbsUp, Bookmark } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { MLRecommendationInput, MLRecommendation } from "@/types";

interface MLRecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GENRE_OPTIONS = [
  { value: "action", label: "Action", description: "Thrills and excitement" },
  { value: "drama", label: "Drama", description: "Emotional storytelling" },
  { value: "comedy", label: "Comedy", description: "Laughs and fun" },
  { value: "sci-fi", label: "Sci-Fi", description: "Future and technology" },
  { value: "horror", label: "Horror", description: "Scares and suspense" },
  { value: "romance", label: "Romance", description: "Love stories" },
];

const MOOD_OPTIONS = [
  { value: "adventurous", label: "Adventurous", description: "Ready for excitement" },
  { value: "relaxed", label: "Relaxed", description: "Want something chill" },
  { value: "thoughtful", label: "Thoughtful", description: "Deep and meaningful" },
  { value: "energetic", label: "Energetic", description: "High-energy content" },
];

const LENGTH_OPTIONS = [
  { value: "short", label: "Short (Under 90 minutes)", description: "Quick entertainment" },
  { value: "medium", label: "Medium (90-120 minutes)", description: "Standard length" },
  { value: "long", label: "Long (Over 120 minutes)", description: "Epic experiences" },
];

const ORIGIN_OPTIONS = [
  { value: "indian", label: "Indian Cinema", description: "Bollywood & Regional" },
  { value: "international", label: "International", description: "Hollywood & World Cinema" },
];

export function MLRecommendationModal({ isOpen, onClose }: MLRecommendationModalProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [showQuestionnaire, setShowQuestionnaire] = useState(true);
  const [answers, setAnswers] = useState<Partial<MLRecommendationInput>>({});
  const [recommendations, setRecommendations] = useState<MLRecommendation[]>([]);

  const recommendationMutation = useMutation({
    mutationFn: async (preferences: MLRecommendationInput) => {
      const response = await apiRequest("POST", "/api/recommendations/ml", preferences);
      return response.json();
    },
    onSuccess: (data: MLRecommendation[]) => {
      setRecommendations(data);
      setShowQuestionnaire(false);
      toast({
        title: "Recommendations Ready!",
        description: `Found ${data.length} personalized movie suggestions for you.`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in to get ML recommendations",
          variant: "destructive",
        });
        onClose();
        return;
      }
      toast({
        title: "Error",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleOptionSelect = (category: keyof MLRecommendationInput, value: string) => {
    setAnswers(prev => ({ ...prev, [category]: value }));
  };

  const handleGetRecommendations = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to get personalized recommendations",
        variant: "destructive",
      });
      return;
    }

    const { genre, mood, length, origin } = answers;
    if (!genre || !mood || !length || !origin) {
      toast({
        title: "Incomplete Preferences",
        description: "Please answer all questions to get recommendations",
        variant: "destructive",
      });
      return;
    }

    recommendationMutation.mutate(answers as MLRecommendationInput);
  };

  const handleRestartQuestionnaire = () => {
    setAnswers({});
    setRecommendations([]);
    setShowQuestionnaire(true);
  };

  const handleNewRecommendations = () => {
    if (Object.keys(answers).length === 4) {
      recommendationMutation.mutate(answers as MLRecommendationInput);
    }
  };

  const isFormComplete = answers.genre && answers.mood && answers.length && answers.origin;

  const getImageUrl = (path?: string) => {
    return path ? `https://image.tmdb.org/t/p/w300${path}` : "/api/placeholder/200/300";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="ml-recommendation-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Brain className="w-6 h-6 text-primary" />
            AI-Powered Movie Recommendations
          </DialogTitle>
          <p className="text-muted-foreground">
            {showQuestionnaire 
              ? "Answer a few questions to get personalized movie suggestions"
              : "Your personalized recommendations are ready!"
            }
          </p>
        </DialogHeader>

        {showQuestionnaire ? (
          <div className="space-y-8" data-testid="questionnaire-section">
            {/* Genre Question */}
            <div className="space-y-4">
              <label className="text-lg font-semibold block">What's your preferred movie genre?</label>
              <div className="grid grid-cols-2 gap-3">
                {GENRE_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    variant={answers.genre === option.value ? "default" : "outline"}
                    className="p-4 h-auto text-left justify-start"
                    onClick={() => handleOptionSelect("genre", option.value)}
                    data-testid={`genre-option-${option.value}`}
                  >
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm opacity-75">{option.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Mood Question */}
            <div className="space-y-4">
              <label className="text-lg font-semibold block">What's your current mood?</label>
              <div className="grid grid-cols-2 gap-3">
                {MOOD_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    variant={answers.mood === option.value ? "default" : "outline"}
                    className="p-4 h-auto text-left justify-start"
                    onClick={() => handleOptionSelect("mood", option.value)}
                    data-testid={`mood-option-${option.value}`}
                  >
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm opacity-75">{option.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Length Question */}
            <div className="space-y-4">
              <label className="text-lg font-semibold block">Preferred movie length?</label>
              <div className="space-y-2">
                {LENGTH_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    variant={answers.length === option.value ? "default" : "outline"}
                    className="w-full p-4 h-auto text-left justify-start"
                    onClick={() => handleOptionSelect("length", option.value)}
                    data-testid={`length-option-${option.value}`}
                  >
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm opacity-75">{option.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            {/* Origin Question */}
            <div className="space-y-4">
              <label className="text-lg font-semibold block">Do you prefer?</label>
              <div className="grid grid-cols-2 gap-3">
                {ORIGIN_OPTIONS.map((option) => (
                  <Button
                    key={option.value}
                    variant={answers.origin === option.value ? "default" : "outline"}
                    className="p-4 h-auto text-left justify-start"
                    onClick={() => handleOptionSelect("origin", option.value)}
                    data-testid={`origin-option-${option.value}`}
                  >
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className="text-sm opacity-75">{option.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>

            <Button
              onClick={handleGetRecommendations}
              disabled={!isFormComplete || recommendationMutation.isPending}
              className="w-full py-4 text-lg"
              data-testid="get-recommendations-button"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              {recommendationMutation.isPending ? "Generating..." : "Get My Recommendations"}
            </Button>
          </div>
        ) : (
          <div className="space-y-6" data-testid="recommendations-section">
            <div className="text-center">
              <h3 className="text-xl font-bold mb-2">Your Personalized Recommendations</h3>
              <p className="text-muted-foreground">
                Based on your preferences, here are {recommendations.length} movies you might love:
              </p>
            </div>

            {recommendations.length > 0 ? (
              <div className="space-y-4">
                {recommendations.map((rec, index) => (
                  <div
                    key={`${rec.movie.id}-${index}`}
                    className="flex gap-4 p-4 bg-secondary rounded-lg"
                    data-testid={`recommendation-${index}`}
                  >
                    <img
                      src={getImageUrl(rec.movie.posterPath)}
                      alt={rec.movie.title}
                      className="w-20 h-30 object-cover rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-semibold text-lg">{rec.movie.title}</h4>
                        <div className="flex items-center gap-1 bg-accent text-accent-foreground px-2 py-1 rounded-full text-sm">
                          {rec.movie.voteAverage ? parseFloat(rec.movie.voteAverage).toFixed(1) : "N/A"}
                          <Star className="w-3 h-3 ml-1" />
                        </div>
                      </div>
                      {rec.movie.genres && rec.movie.genres.length > 0 && (
                        <p className="text-muted-foreground text-sm mb-2">
                          {rec.movie.genres.join(", ")}
                        </p>
                      )}
                      {rec.movie.overview && (
                        <p className="text-sm mb-2 line-clamp-2">{rec.movie.overview}</p>
                      )}
                      {rec.reasons.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs font-medium text-primary mb-1">Why we recommend this:</p>
                          <ul className="text-xs text-muted-foreground">
                            {rec.reasons.map((reason, idx) => (
                              <li key={idx}>• {reason}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button size="sm" className="flex items-center gap-1" data-testid={`like-recommendation-${index}`}>
                          <ThumbsUp className="w-3 h-3" />
                          Like
                        </Button>
                        <Button size="sm" variant="secondary" data-testid={`watch-later-recommendation-${index}`}>
                          <Bookmark className="w-3 h-3" />
                          Watch Later
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No recommendations available. Please try adjusting your preferences.
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleNewRecommendations}
                disabled={recommendationMutation.isPending}
                className="flex-1"
                variant="secondary"
                data-testid="new-recommendations-button"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                {recommendationMutation.isPending ? "Loading..." : "Get New Recommendations"}
              </Button>
              <Button
                onClick={handleRestartQuestionnaire}
                className="flex-1"
                data-testid="restart-questionnaire-button"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Start Over
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
