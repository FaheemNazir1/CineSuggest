import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { tmdbService } from "./services/tmdb";
import { aiRecommendationService } from "./services/ml-recommendations";
import { insertUserSchema, insertReviewSchema, insertUserMovieInteractionSchema, type InsertMovie } from "@shared/schema";
import bcrypt from "bcrypt";
import session from "express-session";
import connectPg from "connect-pg-simple";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session setup
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const memorystoreModule = await import('memorystore');
  const MemoryStore = memorystoreModule.default(session);
  const sessionStore = new MemoryStore({ checkPeriod: sessionTtl });

  app.use(session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  }));

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      userData.email = userData.email.toLowerCase().trim();
      userData.password = userData.password.trim();
      userData.username = userData.username.trim();

      // Check if user exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }

      const existingUsername = await storage.getUserByUsername(userData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Create user
      const user = await storage.createUser(userData);

      // Auto-login after registration
      (req.session as any).userId = user.id;

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      let { email, password } = req.body;
      email = email.toLowerCase().trim();
      password = password.trim();

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      (req.session as any).userId = user.id;

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req: any, res) => {
    req.session.destroy();
    res.json({ message: "Logged out successfully" });
  });

  app.get("/api/auth/me", requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Movie routes
  app.get("/api/movies/search", async (req, res) => {
    try {
      const { q, page = 1 } = req.query;
      if (!q) {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }

      const results = await tmdbService.searchMovies(q as string, parseInt(page as string));
      res.json(results);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ message: "Search failed" });
    }
  });

  app.get("/api/movies/trending", async (req, res) => {
    try {
      const { page = 1 } = req.query;
      const results = await tmdbService.getTrendingMovies("week", parseInt(page as string));
      res.json(results);
    } catch (error) {
      console.error("Trending movies error:", error);
      res.status(500).json({ message: "Failed to get trending movies" });
    }
  });

  app.get("/api/movies/popular", async (req, res) => {
    try {
      const { page = 1 } = req.query;
      const results = await tmdbService.getPopularMovies(parseInt(page as string));
      res.json(results);
    } catch (error) {
      console.error("Popular movies error:", error);
      res.status(500).json({ message: "Failed to get popular movies" });
    }
  });

  app.get("/api/movies/indian", async (req, res) => {
    try {
      const { page = 1 } = req.query;
      const results = await tmdbService.getIndianMovies(parseInt(page as string));
      res.json(results);
    } catch (error) {
      console.error("Indian movies error:", error);
      res.status(500).json({ message: "Failed to get Indian movies" });
    }
  });

  app.get("/api/movies/international", async (req, res) => {
    try {
      const { page = 1 } = req.query;
      const results = await tmdbService.getInternationalMovies(parseInt(page as string));
      res.json(results);
    } catch (error) {
      console.error("International movies error:", error);
      res.status(500).json({ message: "Failed to get international movies" });
    }
  });

  app.get("/api/movies/upcoming", async (req, res) => {
    try {
      const { page = 1 } = req.query;
      const results = await tmdbService.getUpcomingMovies(parseInt(page as string));
      res.json(results);
    } catch (error) {
      console.error("Upcoming movies error:", error);
      res.status(500).json({ message: "Failed to get upcoming movies" });
    }
  });

  app.get("/api/movies/genre/:genreId", async (req, res) => {
    try {
      const { genreId } = req.params;
      const { page = 1 } = req.query;
      const results = await tmdbService.getMoviesByGenre(parseInt(genreId), parseInt(page as string));
      res.json(results);
    } catch (error) {
      console.error("Genre movies error:", error);
      res.status(500).json({ message: "Failed to get genre movies" });
    }
  });

  app.get("/api/movies/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Try to get from our database first
      let movie = await storage.getMovie(id);

      if (!movie) {
        // If not in our DB, fetch from TMDb and cache it
        const tmdbMovie = await tmdbService.getMovieDetails(id);
        const insertMovie: InsertMovie = {
          id: tmdbMovie.id.toString(),
          title: tmdbMovie.title,
          overview: tmdbMovie.overview,
          posterPath: tmdbMovie.poster_path,
          backdropPath: tmdbMovie.backdrop_path,
          releaseDate: tmdbMovie.release_date,
          voteAverage: tmdbMovie.vote_average,
          voteCount: tmdbMovie.vote_count,
          runtime: tmdbMovie.runtime,
          genres: JSON.stringify(tmdbMovie.genres?.map(g => g.name) || []),
          originalLanguage: tmdbMovie.original_language,
          adult: tmdbMovie.adult,
          popularity: tmdbMovie.popularity,
        };
        movie = await storage.createOrUpdateMovie(insertMovie);
      }

      res.json(movie);
    } catch (error) {
      console.error("Get movie error:", error);
      res.status(500).json({ message: "Failed to get movie" });
    }
  });

  // User movie interactions
  app.post("/api/movies/:id/interact", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.session.userId;
      
      // Ensure movie exists in our database
      let movie = await storage.getMovie(id);
      if (!movie) {
        const tmdbMovie = await tmdbService.getMovieDetails(id);
        const insertMovie: InsertMovie = {
          id: tmdbMovie.id.toString(),
          title: tmdbMovie.title,
          overview: tmdbMovie.overview,
          posterPath: tmdbMovie.poster_path,
          backdropPath: tmdbMovie.backdrop_path,
          releaseDate: tmdbMovie.release_date,
          voteAverage: tmdbMovie.vote_average,
          voteCount: tmdbMovie.vote_count,
          runtime: tmdbMovie.runtime,
          genres: JSON.stringify(tmdbMovie.genres?.map(g => g.name) || []),
          originalLanguage: tmdbMovie.original_language,
          adult: tmdbMovie.adult,
          popularity: tmdbMovie.popularity,
        };
        movie = await storage.createOrUpdateMovie(insertMovie);
      }

      const interactionData = insertUserMovieInteractionSchema.parse({
        userId,
        movieId: id,
        ...req.body,
      });

      const interaction = await storage.createOrUpdateInteraction(interactionData);
      res.json(interaction);
    } catch (error) {
      console.error("Interaction error:", error);
      res.status(500).json({ message: "Failed to save interaction" });
    }
  });

  app.get("/api/user/watched", requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const watchedMovies = await storage.getUserWatchedMovies(userId);
      res.json(watchedMovies);
    } catch (error) {
      console.error("Get watched movies error:", error);
      res.status(500).json({ message: "Failed to get watched movies" });
    }
  });

  app.get("/api/user/watch-later", requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const watchLaterMovies = await storage.getUserWatchLaterMovies(userId);
      res.json(watchLaterMovies);
    } catch (error) {
      console.error("Get watch later movies error:", error);
      res.status(500).json({ message: "Failed to get watch later movies" });
    }
  });

  app.get("/api/user/liked", requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const likedMovies = await storage.getUserLikedMovies(userId);
      res.json(likedMovies);
    } catch (error) {
      console.error("Get liked movies error:", error);
      res.status(500).json({ message: "Failed to get liked movies" });
    }
  });

  app.get("/api/user/disliked", requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const dislikedMovies = await storage.getUserDislikedMovies(userId);
      res.json(dislikedMovies);
    } catch (error) {
      console.error("Get disliked movies error:", error);
      res.status(500).json({ message: "Failed to get disliked movies" });
    }
  });

  // Reviews
  app.post("/api/movies/:id/reviews", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.session.userId;

      // Ensure movie exists
      let movie = await storage.getMovie(id);
      if (!movie) {
        const tmdbMovie = await tmdbService.getMovieDetails(id);
        const insertMovie: InsertMovie = {
          id: tmdbMovie.id.toString(),
          title: tmdbMovie.title,
          overview: tmdbMovie.overview,
          posterPath: tmdbMovie.poster_path,
          backdropPath: tmdbMovie.backdrop_path,
          releaseDate: tmdbMovie.release_date,
          voteAverage: tmdbMovie.vote_average,
          voteCount: tmdbMovie.vote_count,
          runtime: tmdbMovie.runtime,
          genres: JSON.stringify(tmdbMovie.genres?.map(g => g.name) || []),
          originalLanguage: tmdbMovie.original_language,
          adult: tmdbMovie.adult,
          popularity: tmdbMovie.popularity,
        };
        movie = await storage.createOrUpdateMovie(insertMovie);
      }

      const reviewData = insertReviewSchema.parse({
        userId,
        movieId: id,
        ...req.body,
      });

      const review = await storage.createReview(reviewData);
      res.json(review);
    } catch (error) {
      console.error("Create review error:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.get("/api/movies/:id/reviews", async (req, res) => {
    try {
      const { id } = req.params;
      const reviews = await storage.getMovieReviews(id);
      res.json(reviews);
    } catch (error) {
      console.error("Get movie reviews error:", error);
      res.status(500).json({ message: "Failed to get reviews" });
    }
  });

  app.get("/api/user/reviews", requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const reviews = await storage.getUserReviews(userId);
      res.json(reviews);
    } catch (error) {
      console.error("Get user reviews error:", error);
      res.status(500).json({ message: "Failed to get user reviews" });
    }
  });

  // Get all reviews
  app.get("/api/reviews", async (req, res) => {
    try {
      const reviews = await storage.getAllReviews();
      res.json(reviews);
    } catch (error) {
      console.error("Get all reviews error:", error);
      res.status(500).json({ message: "Failed to get reviews" });
    }
  });

  // AI Recommendations
  app.post("/api/recommendations/ai", requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const preferences = req.body;

      const recommendations = await aiRecommendationService.generateRecommendations(
        userId,
        preferences
      );

      res.json(recommendations);
    } catch (error) {
      console.error("AI recommendations error:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
