import { useQuery } from "@tanstack/react-query";
import type { TMDbResponse } from "@/types";

export const useMovies = {
  search: (query: string, page: number = 1) =>
    useQuery<TMDbResponse>({
      queryKey: [`/api/movies/search?q=${encodeURIComponent(query)}&page=${page}`],
      enabled: !!query.trim(),
      retry: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }),

  trending: (page: number = 1) =>
    useQuery<TMDbResponse>({
      queryKey: [`/api/movies/trending?page=${page}`],
      retry: false,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }),

  popular: (page: number = 1) =>
    useQuery<TMDbResponse>({
      queryKey: [`/api/movies/popular?page=${page}`],
      retry: false,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }),

  indian: (page: number = 1) =>
    useQuery<TMDbResponse>({
      queryKey: [`/api/movies/indian?page=${page}`],
      retry: false,
      staleTime: 15 * 60 * 1000, // 15 minutes
    }),

  international: (page: number = 1) =>
    useQuery<TMDbResponse>({
      queryKey: [`/api/movies/international?page=${page}`],
      retry: false,
      staleTime: 15 * 60 * 1000, // 15 minutes
    }),

  upcoming: (page: number = 1) =>
    useQuery<TMDbResponse>({
      queryKey: [`/api/movies/upcoming?page=${page}`],
      retry: false,
      staleTime: 30 * 60 * 1000, // 30 minutes
    }),

  genre: (genreId: number, page: number = 1) =>
    useQuery<TMDbResponse>({
      queryKey: [`/api/movies/genre/${genreId}?page=${page}`],
      retry: false,
      staleTime: 15 * 60 * 1000, // 15 minutes
    }),

  details: (id: string) =>
    useQuery({
      queryKey: [`/api/movies/${id}`],
      enabled: !!id,
      retry: false,
      staleTime: 30 * 60 * 1000, // 30 minutes
    }),
};
