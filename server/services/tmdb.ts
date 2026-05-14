const TMDB_API_KEY = process.env.TMDB_API_KEY || "1e19104e8cd50becd00df77697e80e8e";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

interface TMDbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  original_language: string;
  adult: boolean;
  popularity: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
}

interface TMDbResponse {
  results: TMDbMovie[];
  total_pages: number;
  total_results: number;
}

export class TMDbService {
  private async makeRequest(endpoint: string, params: Record<string, string> = {}): Promise<any> {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append("api_key", TMDB_API_KEY);
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      throw new Error(`TMDb API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  }

  async searchMovies(query: string, page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest("/search/movie", {
      query,
      page: page.toString(),
      language: "en-US",
    });
  }

  async getTrendingMovies(timeWindow: "day" | "week" = "week", page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest(`/trending/movie/${timeWindow}`, {
      page: page.toString(),
    });
  }

  async getPopularMovies(page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest("/movie/popular", {
      page: page.toString(),
      language: "en-US",
    });
  }

  async getUpcomingMovies(page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest("/movie/upcoming", {
      page: page.toString(),
      language: "en-US",
    });
  }

  async getMovieDetails(movieId: string): Promise<TMDbMovie> {
    return this.makeRequest(`/movie/${movieId}`, {
      language: "en-US",
      append_to_response: "videos,credits",
    });
  }

  async getMoviesByGenre(genreId: number, page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest("/discover/movie", {
      with_genres: genreId.toString(),
      page: page.toString(),
      language: "en-US",
      sort_by: "popularity.desc",
    });
  }

  async getIndianMovies(page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest("/discover/movie", {
      with_original_language: "hi|ta|te|ml|kn|bn|mr|gu|pa",
      page: page.toString(),
      sort_by: "popularity.desc",
    });
  }

  async getInternationalMovies(page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest("/discover/movie", {
      with_original_language: "en|fr|es|de|it|ja|ko|zh",
      page: page.toString(),
      sort_by: "popularity.desc",
    });
  }

  getImageUrl(path: string, size: "w300" | "w500" | "w780" | "original" = "w500"): string {
    if (!path) return "";
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }

  async getMovieRecommendations(movieId: string, page: number = 1): Promise<TMDbResponse> {
    return this.makeRequest(`/movie/${movieId}/recommendations`, {
      page: page.toString(),
      language: "en-US",
    });
  }

  async discoverMovies(params: Record<string, string>, page: number = 1): Promise<TMDbResponse> {
    const allParams = { page: page.toString(), language: "en-US", ...params };
    return this.makeRequest("/discover/movie", allParams);
  }

  async getGenreList(): Promise<{ genres: { id: number; name: string }[] }> {
    return this.makeRequest("/genre/movie/list", {
      language: "en-US",
    });
  }
}

export const tmdbService = new TMDbService();
