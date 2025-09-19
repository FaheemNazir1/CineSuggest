export interface TMDbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  genres?: Array<{ id: number; name: string }>;
  original_language: string;
  adult: boolean;
  popularity: number;
  runtime?: number;
}

export interface TMDbResponse {
  results: TMDbMovie[];
  total_pages: number;
  total_results: number;
  page: number;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

export interface MovieInteraction {
  id: string;
  userId: string;
  movieId: string;
  liked?: boolean;
  disliked?: boolean;
  watched: boolean;
  watchLater: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MovieReview {
  id: string;
  userId: string;
  movieId: string;
  rating: number;
  reviewText?: string;
  createdAt: string;
  updatedAt: string;
  user?: AuthUser;
}

export interface MLRecommendationInput {
  genre: string;
  mood: string;
  length: string;
  origin: string;
}

export interface MLRecommendation {
  movie: {
    id: string;
    title: string;
    overview?: string;
    posterPath?: string;
    backdropPath?: string;
    releaseDate?: string;
    voteAverage?: string;
    genres?: string[];
  };
  score: number;
  reasons: string[];
}
