import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useMovieInteractions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createInteractionMutation = (
    action: string,
    interaction: Record<string, boolean>
  ) =>
    useMutation({
      mutationFn: async (movieId: string) => {
        const response = await apiRequest("POST", `/api/movies/${movieId}/interact`, interaction);
        return response.json();
      },
      onSuccess: () => {
        // Invalidate relevant queries
        queryClient.invalidateQueries({ queryKey: ["/api/user/watched"] });
        queryClient.invalidateQueries({ queryKey: ["/api/user/watch-later"] });
        queryClient.invalidateQueries({ queryKey: ["/api/user/liked"] });
        queryClient.invalidateQueries({ queryKey: ["/api/user/disliked"] });

        toast({
          title: "Success",
          description: `Movie ${action} successfully`,
        });
      },
      onError: (error: any) => {
        toast({
          title: "Error",
          description: error.message || `Failed to ${action}`,
          variant: "destructive",
        });
      },
    });

  const likeMutation = createInteractionMutation("liked", { liked: true, disliked: false });
  const dislikeMutation = createInteractionMutation("disliked", { liked: false, disliked: true });
  const addToWatchedMutation = createInteractionMutation("added to watched list", { watched: true });
  const addToWatchLaterMutation = createInteractionMutation("added to watch later", { watchLater: true });

  return {
    like: likeMutation.mutateAsync,
    dislike: dislikeMutation.mutateAsync,
    addToWatched: addToWatchedMutation.mutateAsync,
    addToWatchLater: addToWatchLaterMutation.mutateAsync,
    
    isLiking: likeMutation.isPending,
    isDisliking: dislikeMutation.isPending,
    isAddingToWatched: addToWatchedMutation.isPending,
    isAddingToWatchLater: addToWatchLaterMutation.isPending,
  };
}
