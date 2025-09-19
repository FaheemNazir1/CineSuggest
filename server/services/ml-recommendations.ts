import { tmdbService } from "./tmdb";
import { storage } from "../storage";
import type { UserPreferences, Movie } from "@shared/schema";

interface RecommendationInput {
  genre: string;
  mood: string;
  length: string;
  origin: string;
}

interface MLRecommendation {
  movie: Movie;
  score: number;
  reasons: string[];
}

export class MLRecommendationService {
  private genreMapping: Record<string, number[]> = {
    action: [28, 12, 53], // Action, Adventure, Thriller
    drama: [18, 10749, 36], // Drama, Romance, History
    comedy: [35, 10751], // Comedy, Family
    "sci-fi": [878, 14], // Science Fiction, Fantasy
    horror: [27, 9648], // Horror, Mystery
    romance: [10749, 35], // Romance, Comedy
    thriller: [53, 80], // Thriller, Crime
  };

  private moodMapping: Record<string, string[]> = {
    adventurous: ["action", "adventure", "thriller"],
    relaxed: ["comedy", "romance", "family"],
    thoughtful: ["drama", "documentary", "biography"],
    energetic: ["action", "comedy", "music"],
  };

  async generateRecommendations(
    userId: string,
    preferences: RecommendationInput
  ): Promise<MLRecommendation[]> {
    try {
      // Save user preferences
      await storage.createOrUpdatePreferences({
        userId,
        preferredGenres: [preferences.genre],
        preferredMood: preferences.mood,
        preferredLength: preferences.length,
        preferredOrigin: preferences.origin,
      });

      // Get user's interaction history for personalization
      const watchedMovies = await storage.getUserWatchedMovies(userId);
      const userReviews = await storage.getUserReviews(userId);

      // Determine genres to search based on preferences
      const targetGenres = this.getTargetGenres(preferences);
      
      // Get movies based on preferences
      const movieCandidates = await this.fetchMovieCandidates(preferences, targetGenres);
      
      // Score and rank movies
      const scoredMovies = await this.scoreMovies(
        movieCandidates,
        preferences,
        watchedMovies.map(w => w.movie),
        userReviews.map(r => r.movie)
      );

      // Return top recommendations
      return scoredMovies
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);

    } catch (error) {
      console.error("Error generating ML recommendations:", error);
      return this.getFallbackRecommendations();
    }
  }

  private getTargetGenres(preferences: RecommendationInput): number[] {
    const moodGenres = this.moodMapping[preferences.mood] || [];
    const primaryGenre = preferences.genre;
    
    const genres = new Set<number>();
    
    // Add primary genre
    if (this.genreMapping[primaryGenre]) {
      this.genreMapping[primaryGenre].forEach(g => genres.add(g));
    }
    
    // Add mood-based genres
    moodGenres.forEach(genre => {
      if (this.genreMapping[genre]) {
        this.genreMapping[genre].forEach(g => genres.add(g));
      }
    });

    return Array.from(genres);
  }

  private async fetchMovieCandidates(
    preferences: RecommendationInput,
    genreIds: number[]
  ): Promise<Movie[]> {
    const movies: Movie[] = [];
    
    try {
      // Get movies based on origin preference
      let tmdbMovies;
      if (preferences.origin === "indian") {
        tmdbMovies = await tmdbService.getIndianMovies(1);
      } else {
        tmdbMovies = await tmdbService.getInternationalMovies(1);
      }

      // Also get movies by specific genres
      if (genreIds.length > 0) {
        const genreMovies = await tmdbService.getMoviesByGenre(genreIds[0], 1);
        tmdbMovies.results = [...tmdbMovies.results, ...genreMovies.results];
      }

      // Convert and store TMDb movies
      for (const tmdbMovie of tmdbMovies.results.slice(0, 20)) {
        try {
          // Get detailed movie info
          const detailedMovie = await tmdbService.getMovieDetails(tmdbMovie.id.toString());
          const movie = await storage.createOrUpdateMovie(detailedMovie);
          movies.push(movie);
        } catch (error) {
          console.error(`Error fetching movie details for ${tmdbMovie.id}:`, error);
          // Continue with next movie
        }
      }
    } catch (error) {
      console.error("Error fetching movie candidates:", error);
    }

    return movies;
  }

  private async scoreMovies(
    candidates: Movie[],
    preferences: RecommendationInput,
    watchedMovies: Movie[],
    reviewedMovies: Movie[]
  ): Promise<MLRecommendation[]> {
    const watchedIds = new Set(watchedMovies.map(m => m.id));
    const reviewedIds = new Set(reviewedMovies.map(m => m.id));

    return candidates
      .filter(movie => !watchedIds.has(movie.id) && !reviewedIds.has(movie.id))
      .map(movie => {
        const score = this.calculateMovieScore(movie, preferences, watchedMovies);
        const reasons = this.generateReasons(movie, preferences);
        
        return {
          movie,
          score,
          reasons,
        };
      });
  }

  private calculateMovieScore(
    movie: Movie,
    preferences: RecommendationInput,
    watchedMovies: Movie[]
  ): number {
    let score = 0;

    // Base score from TMDb rating
    if (movie.voteAverage) {
      score += parseFloat(movie.voteAverage) * 10;
    }

    // Genre matching
    if (movie.genres && Array.isArray(movie.genres)) {
      const movieGenres = movie.genres.map(g => g.toLowerCase());
      if (movieGenres.includes(preferences.genre.toLowerCase())) {
        score += 30;
      }
    }

    // Runtime preference
    if (movie.runtime) {
      const runtime = movie.runtime;
      if (preferences.length === "short" && runtime < 90) {
        score += 20;
      } else if (preferences.length === "medium" && runtime >= 90 && runtime <= 120) {
        score += 20;
      } else if (preferences.length === "long" && runtime > 120) {
        score += 20;
      }
    }

    // Popularity boost
    if (movie.popularity) {
      score += Math.min(parseFloat(movie.popularity) / 100, 10);
    }

    // Language preference
    if (preferences.origin === "indian") {
      const indianLanguages = ["hi", "ta", "te", "ml", "kn", "bn", "mr", "gu", "pa"];
      if (movie.originalLanguage && indianLanguages.includes(movie.originalLanguage)) {
        score += 25;
      }
    } else if (preferences.origin === "international") {
      const internationalLanguages = ["en", "fr", "es", "de", "it", "ja", "ko", "zh"];
      if (movie.originalLanguage && internationalLanguages.includes(movie.originalLanguage)) {
        score += 25;
      }
    }

    // Mood-based scoring
    if (preferences.mood === "adventurous" && movie.genres) {
      const adventurousGenres = ["action", "adventure", "thriller"];
      const hasAdventurousGenre = movie.genres.some(g => 
        adventurousGenres.includes(g.toLowerCase())
      );
      if (hasAdventurousGenre) score += 15;
    }

    // Add some randomization to keep recommendations fresh
    score += Math.random() * 10;

    return Math.round(score);
  }

  private generateReasons(movie: Movie, preferences: RecommendationInput): string[] {
    const reasons: string[] = [];

    if (movie.genres && Array.isArray(movie.genres)) {
      const movieGenres = movie.genres.map(g => g.toLowerCase());
      if (movieGenres.includes(preferences.genre.toLowerCase())) {
        reasons.push(`Matches your preferred ${preferences.genre} genre`);
      }
    }

    if (movie.voteAverage && parseFloat(movie.voteAverage) >= 7.5) {
      reasons.push("Highly rated by viewers");
    }

    if (preferences.mood === "adventurous" && movie.genres) {
      const adventurousGenres = ["action", "adventure", "thriller"];
      const hasAdventurousGenre = movie.genres.some(g => 
        adventurousGenres.includes(g.toLowerCase())
      );
      if (hasAdventurousGenre) {
        reasons.push("Perfect for your adventurous mood");
      }
    }

    if (movie.popularity && parseFloat(movie.popularity) > 50) {
      reasons.push("Currently trending");
    }

    return reasons.length > 0 ? reasons : ["Recommended based on your preferences"];
  }

  private async getFallbackRecommendations(): Promise<MLRecommendation[]> {
    try {
      const popularMovies = await tmdbService.getPopularMovies(1);
      const fallbackMovies: MLRecommendation[] = [];

      for (const tmdbMovie of popularMovies.results.slice(0, 6)) {
        try {
          const movie = await storage.createOrUpdateMovie(tmdbMovie);
          fallbackMovies.push({
            movie,
            score: parseFloat(movie.voteAverage || "7") * 10,
            reasons: ["Popular recommendation"],
          });
        } catch (error) {
          console.error(`Error creating fallback movie ${tmdbMovie.id}:`, error);
        }
      }

      return fallbackMovies;
    } catch (error) {
      console.error("Error generating fallback recommendations:", error);
      return [];
    }
  }
}

export const mlRecommendationService = new MLRecommendationService();
