import { sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  integer,
  real,
} from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// SQLite UUID generation function
const generateUUID = sql`lower(hex(randomblob(4))) || '-' || lower(hex(randomblob(2))) || '-4' || substr(lower(hex(randomblob(2))),2) || '-' || substr('89ab',abs(random()) % 4 + 1, 1) || substr(lower(hex(randomblob(2))),2) || '-' || lower(hex(randomblob(6)))`;

// Session storage table (required for auth)
export const sessions = sqliteTable(
  "sessions",
  {
    sid: text("sid").primaryKey(),
    sess: text("sess").notNull(), // JSON stored as text in SQLite
    expire: integer("expire", { mode: 'timestamp' }).notNull(),
  },
);

// Users table
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
});

// Movies table (cached from TMDb)
export const movies = sqliteTable("movies", {
  id: text("id").primaryKey(), // TMDb ID
  title: text("title").notNull(),
  overview: text("overview"),
  posterPath: text("poster_path"),
  backdropPath: text("backdrop_path"),
  releaseDate: text("release_date"),
  voteAverage: real("vote_average"),
  voteCount: integer("vote_count"),
  runtime: integer("runtime"),
  genres: text("genres"), // JSON stored as text
  originalLanguage: text("original_language"),
  adult: integer("adult", { mode: 'boolean' }).default(false),
  popularity: real("popularity"),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
});

// User movie interactions
export const userMovieInteractions = sqliteTable("user_movie_interactions", {
  id: text("id").primaryKey().default(generateUUID),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  movieId: text("movie_id").notNull().references(() => movies.id, { onDelete: "cascade" }),
  liked: integer("liked", { mode: 'boolean' }),
  disliked: integer("disliked", { mode: 'boolean' }),
  watched: integer("watched", { mode: 'boolean' }).default(false),
  watchLater: integer("watch_later", { mode: 'boolean' }).default(false),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
});

// User movie reviews
export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey().default(generateUUID),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  movieId: text("movie_id").notNull().references(() => movies.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5 stars
  reviewText: text("review_text"),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
});

// User preferences for ML recommendations
export const userPreferences = sqliteTable("user_preferences", {
  id: text("id").primaryKey().default(generateUUID),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  preferredGenres: text("preferred_genres"), // JSON stored as text
  preferredMood: text("preferred_mood"),
  preferredLength: text("preferred_length"),
  preferredOrigin: text("preferred_origin"),
  createdAt: integer("created_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
  updatedAt: integer("updated_at", { mode: 'timestamp' }).default(sql`strftime('%s', 'now')`),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  interactions: many(userMovieInteractions),
  reviews: many(reviews),
  preferences: many(userPreferences),
}));

export const moviesRelations = relations(movies, ({ many }) => ({
  interactions: many(userMovieInteractions),
  reviews: many(reviews),
}));

export const userMovieInteractionsRelations = relations(userMovieInteractions, ({ one }) => ({
  user: one(users, {
    fields: [userMovieInteractions.userId],
    references: [users.id],
  }),
  movie: one(movies, {
    fields: [userMovieInteractions.movieId],
    references: [movies.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  movie: one(movies, {
    fields: [reviews.movieId],
    references: [movies.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
});

export const insertMovieSchema = createInsertSchema(movies);

export const insertUserMovieInteractionSchema = createInsertSchema(userMovieInteractions).pick({
  userId: true,
  movieId: true,
  liked: true,
  disliked: true,
  watched: true,
  watchLater: true,
});

export const insertReviewSchema = createInsertSchema(reviews).pick({
  userId: true,
  movieId: true,
  rating: true,
  reviewText: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).pick({
  userId: true,
  preferredGenres: true,
  preferredMood: true,
  preferredLength: true,
  preferredOrigin: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertMovie = typeof movies.$inferInsert;
export type Movie = typeof movies.$inferSelect;
export type UserMovieInteraction = typeof userMovieInteractions.$inferSelect;
export type InsertUserMovieInteraction = z.infer<typeof insertUserMovieInteractionSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
