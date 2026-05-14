import bcrypt from "bcrypt";
import { randomUUID } from "crypto";
import { connectToMongo, getDb } from "./mongo";
import {
  type InsertUser,
  type User,
  type Movie,
  type InsertMovie,
  type UserMovieInteraction,
  type InsertUserMovieInteraction,
  type Review,
  type InsertReview
} from "@shared/schema";
import { Collection } from "mongodb";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | null>;
  getUserByUsername(username: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;

  // Movie operations
  getMovie(id: string): Promise<Movie | null>;
  createOrUpdateMovie(movie: InsertMovie): Promise<Movie>;

  // Interaction operations
  createOrUpdateInteraction(interaction: InsertUserMovieInteraction): Promise<UserMovieInteraction>;
  getUserWatchedMovies(userId: string): Promise<Movie[]>;
  getUserWatchLaterMovies(userId: string): Promise<Movie[]>;
  getUserLikedMovies(userId: string): Promise<Movie[]>;
  getUserDislikedMovies(userId: string): Promise<Movie[]>;

  // Preferences operations
  createOrUpdatePreferences(preferences: { userId: string; preferredGenres: string[]; preferredMood: string; preferredLength: string; preferredOrigin: string }): Promise<any>;

  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getMovieReviews(movieId: string): Promise<Review[]>;
  getUserReviews(userId: string): Promise<Review[]>;
  getUserReviewedMovies(userId: string): Promise<Movie[]>;
  getAllReviews(): Promise<Review[]>;
}

export class DatabaseStorage implements IStorage {
  private usersCollection!: Collection<User>;
  private moviesCollection!: Collection<Movie>;
  private interactionsCollection!: Collection<UserMovieInteraction>;
  private reviewsCollection!: Collection<Review>;
  private userPreferencesCollection!: Collection<any>;
  private initialized = false;

  constructor() {}

  private async initCollections() {
    if (!this.initialized) {
      const db = await connectToMongo();
      this.usersCollection = db.collection("users");
      this.moviesCollection = db.collection("movies");
      this.interactionsCollection = db.collection("user_movie_interactions");
      this.reviewsCollection = db.collection("reviews");
      this.userPreferencesCollection = db.collection("user_preferences");
      this.initialized = true;
    }
  }

  async getUser(id: string): Promise<User | null> {
    await this.initCollections();
    return await this.usersCollection.findOne({ id });
  }

  async getUserByUsername(username: string): Promise<User | null> {
    await this.initCollections();
    return await this.usersCollection.findOne({ username });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    await this.initCollections();
    return await this.usersCollection.findOne({ email });
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    await this.initCollections();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user = {
      id: randomUUID(),
      ...insertUser,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await this.usersCollection.insertOne(user);
    return user;
  }

  async getMovie(id: string): Promise<Movie | null> {
    await this.initCollections();
    return await this.moviesCollection.findOne({ id });
  }

  async createOrUpdateMovie(insertMovie: InsertMovie): Promise<Movie> {
    await this.initCollections();
    const movieData: Movie = {
      id: insertMovie.id,
      title: insertMovie.title,
      overview: insertMovie.overview ?? null,
      posterPath: insertMovie.posterPath ?? null,
      backdropPath: insertMovie.backdropPath ?? null,
      releaseDate: insertMovie.releaseDate ?? null,
      voteAverage: insertMovie.voteAverage ?? null,
      voteCount: insertMovie.voteCount ?? null,
      runtime: insertMovie.runtime ?? null,
      genres: insertMovie.genres ?? null,
      originalLanguage: insertMovie.originalLanguage ?? null,
      adult: insertMovie.adult ?? false,
      popularity: insertMovie.popularity ?? null,
      createdAt: new Date(),
    };
    await this.moviesCollection.updateOne(
      { id: insertMovie.id },
      { $set: movieData },
      { upsert: true }
    );
    return movieData;
  }

  async createOrUpdateInteraction(insertInteraction: InsertUserMovieInteraction): Promise<UserMovieInteraction> {
    await this.initCollections();
    const interactionData: UserMovieInteraction = {
      id: randomUUID(),
      userId: insertInteraction.userId,
      movieId: insertInteraction.movieId,
      liked: insertInteraction.liked ?? null,
      disliked: insertInteraction.disliked ?? null,
      watched: insertInteraction.watched ?? false,
      watchLater: insertInteraction.watchLater ?? false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await this.interactionsCollection.updateOne(
      { userId: insertInteraction.userId, movieId: insertInteraction.movieId },
      { $set: interactionData },
      { upsert: true }
    );
    return interactionData;
  }

  async getUserWatchedMovies(userId: string): Promise<any[]> {
    await this.initCollections();
    const interactions = await this.interactionsCollection.aggregate([
      {
        $match: { userId, watched: true }
      },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: 'id',
          as: 'movie'
        }
      },
      {
        $unwind: { path: '$movie', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          id: 1,
          userId: 1,
          movieId: 1,
          liked: 1,
          disliked: 1,
          watched: 1,
          watchLater: 1,
          createdAt: 1,
          updatedAt: 1,
          movie: {
            id: '$movie.id',
            title: '$movie.title',
            posterPath: '$movie.posterPath',
            releaseDate: '$movie.releaseDate',
            voteAverage: '$movie.voteAverage'
          }
        }
      }
    ]).toArray();
    return interactions;
  }

  async getUserWatchLaterMovies(userId: string): Promise<any[]> {
    await this.initCollections();
    const interactions = await this.interactionsCollection.aggregate([
      {
        $match: { userId, watchLater: true }
      },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: 'id',
          as: 'movie'
        }
      },
      {
        $unwind: { path: '$movie', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          id: 1,
          userId: 1,
          movieId: 1,
          liked: 1,
          disliked: 1,
          watched: 1,
          watchLater: 1,
          createdAt: 1,
          updatedAt: 1,
          movie: {
            id: '$movie.id',
            title: '$movie.title',
            posterPath: '$movie.posterPath',
            releaseDate: '$movie.releaseDate',
            voteAverage: '$movie.voteAverage'
          }
        }
      }
    ]).toArray();
    return interactions;
  }

  async getUserLikedMovies(userId: string): Promise<any[]> {
    await this.initCollections();
    const interactions = await this.interactionsCollection.aggregate([
      {
        $match: { userId, liked: true }
      },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: 'id',
          as: 'movie'
        }
      },
      {
        $unwind: { path: '$movie', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          id: 1,
          userId: 1,
          movieId: 1,
          liked: 1,
          disliked: 1,
          watched: 1,
          watchLater: 1,
          createdAt: 1,
          updatedAt: 1,
          movie: {
            id: '$movie.id',
            title: '$movie.title',
            posterPath: '$movie.posterPath',
            releaseDate: '$movie.releaseDate',
            voteAverage: '$movie.voteAverage'
          }
        }
      }
    ]).toArray();
    return interactions;
  }

  async getUserDislikedMovies(userId: string): Promise<any[]> {
    await this.initCollections();
    const interactions = await this.interactionsCollection.aggregate([
      {
        $match: { userId, disliked: true }
      },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: 'id',
          as: 'movie'
        }
      },
      {
        $unwind: { path: '$movie', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          id: 1,
          userId: 1,
          movieId: 1,
          liked: 1,
          disliked: 1,
          watched: 1,
          watchLater: 1,
          createdAt: 1,
          updatedAt: 1,
          movie: {
            id: '$movie.id',
            title: '$movie.title',
            posterPath: '$movie.posterPath',
            releaseDate: '$movie.releaseDate',
            voteAverage: '$movie.voteAverage'
          }
        }
      }
    ]).toArray();
    return interactions;
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    await this.initCollections();
    const reviewData: Review = {
      id: randomUUID(),
      userId: insertReview.userId,
      movieId: insertReview.movieId,
      rating: insertReview.rating,
      reviewText: insertReview.reviewText ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await this.reviewsCollection.insertOne(reviewData);
    return reviewData;
  }

  async getMovieReviews(movieId: string): Promise<Review[]> {
    await this.initCollections();
    return await this.reviewsCollection.find({ movieId }).toArray();
  }

  async getUserReviews(userId: string): Promise<Review[]> {
    await this.initCollections();
    return await this.reviewsCollection.find({ userId }).toArray();
  }

  async getAllReviews(): Promise<any[]> {
    await this.initCollections();
    const reviews = await this.reviewsCollection.aggregate([
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: 'id',
          as: 'movie'
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: 'id',
          as: 'user'
        }
      },
      {
        $unwind: { path: '$movie', preserveNullAndEmptyArrays: true }
      },
      {
        $unwind: { path: '$user', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          id: 1,
          userId: 1,
          movieId: 1,
          rating: 1,
          reviewText: 1,
          createdAt: 1,
          updatedAt: 1,
          movieTitle: '$movie.title',
          moviePoster: '$movie.posterPath',
          user: {
            id: '$user.id',
            username: '$user.username',
            email: '$user.email'
          }
        }
      }
    ]).toArray();
    return reviews;
  }

  async createOrUpdatePreferences(preferences: { userId: string; preferredGenres: string[]; preferredMood: string; preferredLength: string; preferredOrigin: string }): Promise<any> {
    await this.initCollections();
    const prefData = {
      id: randomUUID(),
      userId: preferences.userId,
      preferredGenres: JSON.stringify(preferences.preferredGenres),
      preferredMood: preferences.preferredMood,
      preferredLength: preferences.preferredLength,
      preferredOrigin: preferences.preferredOrigin,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await this.userPreferencesCollection.updateOne(
      { userId: preferences.userId },
      { $set: prefData },
      { upsert: true }
    );
    return prefData;
  }

  async getUserReviewedMovies(userId: string): Promise<Movie[]> {
    await this.initCollections();
    const reviews = await this.reviewsCollection.aggregate([
      {
        $match: { userId }
      },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: 'id',
          as: 'movie'
        }
      },
      {
        $unwind: { path: '$movie', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          movie: {
            id: '$movie.id',
            title: '$movie.title',
            posterPath: '$movie.posterPath',
            releaseDate: '$movie.releaseDate',
            voteAverage: '$movie.voteAverage'
          }
        }
      }
    ]).toArray();
    return reviews.map(r => r.movie).filter(m => m);
  }
}

export const storage = new DatabaseStorage();
