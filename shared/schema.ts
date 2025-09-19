import { sql } from "drizzle-orm";
import { 
  pgTable, 
  text, 
  varchar, 
  integer, 
  timestamp, 
  boolean, 
  decimal,
  jsonb,
  index
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").notNull().unique(),
  email: varchar("email").notNull().unique(),
  password: varchar("password").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Movies table (cached from TMDb)
export const movies = pgTable("movies", {
  id: varchar("id").primaryKey(), // TMDb ID
  title: varchar("title").notNull(),
  overview: text("overview"),
  posterPath: varchar("poster_path"),
  backdropPath: varchar("backdrop_path"),
  releaseDate: varchar("release_date"),
  voteAverage: decimal("vote_average", { precision: 3, scale: 1 }),
  voteCount: integer("vote_count"),
  runtime: integer("runtime"),
  genres: jsonb("genres").$type<string[]>(),
  originalLanguage: varchar("original_language"),
  adult: boolean("adult").default(false),
  popularity: decimal("popularity", { precision: 8, scale: 3 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// User movie interactions
export const userMovieInteractions = pgTable("user_movie_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  movieId: varchar("movie_id").notNull().references(() => movies.id, { onDelete: "cascade" }),
  liked: boolean("liked"),
  disliked: boolean("disliked"),
  watched: boolean("watched").default(false),
  watchLater: boolean("watch_later").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User movie reviews
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  movieId: varchar("movie_id").notNull().references(() => movies.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5 stars
  reviewText: text("review_text"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User preferences for ML recommendations
export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  preferredGenres: jsonb("preferred_genres").$type<string[]>(),
  preferredMood: varchar("preferred_mood"),
  preferredLength: varchar("preferred_length"),
  preferredOrigin: varchar("preferred_origin"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
export type Movie = typeof movies.$inferSelect;
export type UserMovieInteraction = typeof userMovieInteractions.$inferSelect;
export type InsertUserMovieInteraction = z.infer<typeof insertUserMovieInteractionSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
