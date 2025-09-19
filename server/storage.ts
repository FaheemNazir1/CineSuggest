import {
  users,
  movies,
  userMovieInteractions,
  reviews,
  userPreferences,
  type User,
  type InsertUser,
  type Movie,
  type UserMovieInteraction,
  type InsertUserMovieInteraction,
  type Review,
  type InsertReview,
  type UserPreferences,
  type InsertUserPreferences,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Movie operations
  getMovie(id: string): Promise<Movie | undefined>;
  createOrUpdateMovie(movie: any): Promise<Movie>;
  
  // User movie interactions
  getUserMovieInteraction(userId: string, movieId: string): Promise<UserMovieInteraction | undefined>;
  createOrUpdateInteraction(interaction: InsertUserMovieInteraction): Promise<UserMovieInteraction>;
  getUserWatchedMovies(userId: string): Promise<(UserMovieInteraction & { movie: Movie })[]>;
  getUserWatchLaterMovies(userId: string): Promise<(UserMovieInteraction & { movie: Movie })[]>;
  
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getMovieReviews(movieId: string): Promise<(Review & { user: User })[]>;
  getUserReviews(userId: string): Promise<(Review & { movie: Movie })[]>;
  
  // User preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  createOrUpdatePreferences(preferences: InsertUserPreferences): Promise<UserPreferences>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword,
      })
      .returning();
    return user;
  }

  async getMovie(id: string): Promise<Movie | undefined> {
    const [movie] = await db.select().from(movies).where(eq(movies.id, id));
    return movie;
  }

  async createOrUpdateMovie(movieData: any): Promise<Movie> {
    const [movie] = await db
      .insert(movies)
      .values({
        id: movieData.id.toString(),
        title: movieData.title,
        overview: movieData.overview,
        posterPath: movieData.poster_path,
        backdropPath: movieData.backdrop_path,
        releaseDate: movieData.release_date,
        voteAverage: movieData.vote_average?.toString(),
        voteCount: movieData.vote_count,
        runtime: movieData.runtime,
        genres: movieData.genres?.map((g: any) => g.name) || [],
        originalLanguage: movieData.original_language,
        adult: movieData.adult,
        popularity: movieData.popularity?.toString(),
      })
      .onConflictDoUpdate({
        target: movies.id,
        set: {
          title: movieData.title,
          overview: movieData.overview,
          posterPath: movieData.poster_path,
          backdropPath: movieData.backdrop_path,
          releaseDate: movieData.release_date,
          voteAverage: movieData.vote_average?.toString(),
          voteCount: movieData.vote_count,
          runtime: movieData.runtime,
          genres: movieData.genres?.map((g: any) => g.name) || [],
          originalLanguage: movieData.original_language,
          adult: movieData.adult,
          popularity: movieData.popularity?.toString(),
        },
      })
      .returning();
    return movie;
  }

  async getUserMovieInteraction(userId: string, movieId: string): Promise<UserMovieInteraction | undefined> {
    const [interaction] = await db
      .select()
      .from(userMovieInteractions)
      .where(and(eq(userMovieInteractions.userId, userId), eq(userMovieInteractions.movieId, movieId)));
    return interaction;
  }

  async createOrUpdateInteraction(interactionData: InsertUserMovieInteraction): Promise<UserMovieInteraction> {
    const existing = await this.getUserMovieInteraction(interactionData.userId, interactionData.movieId);
    
    if (existing) {
      const [interaction] = await db
        .update(userMovieInteractions)
        .set({
          ...interactionData,
          updatedAt: new Date(),
        })
        .where(eq(userMovieInteractions.id, existing.id))
        .returning();
      return interaction;
    } else {
      const [interaction] = await db
        .insert(userMovieInteractions)
        .values(interactionData)
        .returning();
      return interaction;
    }
  }

  async getUserWatchedMovies(userId: string): Promise<(UserMovieInteraction & { movie: Movie })[]> {
    const results = await db
      .select()
      .from(userMovieInteractions)
      .innerJoin(movies, eq(userMovieInteractions.movieId, movies.id))
      .where(and(eq(userMovieInteractions.userId, userId), eq(userMovieInteractions.watched, true)))
      .orderBy(desc(userMovieInteractions.updatedAt));

    return results.map(result => ({
      ...result.user_movie_interactions,
      movie: result.movies
    }));
  }

  async getUserWatchLaterMovies(userId: string): Promise<(UserMovieInteraction & { movie: Movie })[]> {
    const results = await db
      .select()
      .from(userMovieInteractions)
      .innerJoin(movies, eq(userMovieInteractions.movieId, movies.id))
      .where(and(eq(userMovieInteractions.userId, userId), eq(userMovieInteractions.watchLater, true)))
      .orderBy(desc(userMovieInteractions.updatedAt));

    return results.map(result => ({
      ...result.user_movie_interactions,
      movie: result.movies
    }));
  }

  async createReview(reviewData: InsertReview): Promise<Review> {
    const [review] = await db
      .insert(reviews)
      .values(reviewData)
      .returning();
    return review;
  }

  async getMovieReviews(movieId: string): Promise<(Review & { user: User })[]> {
    const results = await db
      .select()
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.movieId, movieId))
      .orderBy(desc(reviews.createdAt));

    return results.map(result => ({
      ...result.reviews,
      user: result.users
    }));
  }

  async getUserReviews(userId: string): Promise<(Review & { movie: Movie })[]> {
    const results = await db
      .select()
      .from(reviews)
      .innerJoin(movies, eq(reviews.movieId, movies.id))
      .where(eq(reviews.userId, userId))
      .orderBy(desc(reviews.createdAt));

    return results.map(result => ({
      ...result.reviews,
      movie: result.movies
    }));
  }

  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [preferences] = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId));
    return preferences;
  }

  async createOrUpdatePreferences(preferencesData: InsertUserPreferences): Promise<UserPreferences> {
    const existing = await this.getUserPreferences(preferencesData.userId);
    
    if (existing) {
      const [preferences] = await db
        .update(userPreferences)
        .set({
          preferredGenres: preferencesData.preferredGenres,
          preferredMood: preferencesData.preferredMood,
          preferredLength: preferencesData.preferredLength,
          preferredOrigin: preferencesData.preferredOrigin,
          updatedAt: new Date(),
        })
        .where(eq(userPreferences.id, existing.id))
        .returning();
      return preferences;
    } else {
      const [preferences] = await db
        .insert(userPreferences)
        .values({
          userId: preferencesData.userId,
          preferredGenres: preferencesData.preferredGenres,
          preferredMood: preferencesData.preferredMood,
          preferredLength: preferencesData.preferredLength,
          preferredOrigin: preferencesData.preferredOrigin,
        })
        .returning();
      return preferences;
    }
  }
}

export const storage = new DatabaseStorage();
