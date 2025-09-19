# Movie Recommendation System

## Overview

A modern, cinematic movie recommendation system built with the MERN stack, featuring both Indian and International cinema. The application provides personalized AI-driven movie recommendations, user authentication, movie reviews, and social features like watch lists and ratings. Built with a Netflix-inspired dark theme and responsive design, it offers a comprehensive movie discovery experience with TMDb API integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **Styling**: TailwindCSS with shadcn/ui component library for consistent UI patterns
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Express sessions with bcrypt for password hashing
- **API Design**: RESTful endpoints with standardized error handling
- **Development Tools**: TypeScript for type safety across the entire stack

### Database Design
- **Users**: Authentication and profile management
- **Movies**: Cached TMDb movie data for performance
- **User Interactions**: Like/dislike, watch later, and watched status tracking
- **Reviews**: User ratings and text reviews with timestamps
- **Sessions**: Persistent user sessions stored in PostgreSQL
- **User Preferences**: ML recommendation preferences and history

### Authentication & Authorization
- **Session-based Authentication**: Secure server-side sessions with httpOnly cookies
- **Password Security**: bcrypt hashing with salt rounds
- **Middleware Protection**: Route-level authentication guards
- **Automatic Registration**: Simplified signup flow without email verification

### Movie Recommendation System
- **AI-Powered Recommendations**: Custom ML service with preference-based algorithms
- **Content Filtering**: Genre, mood, length, and origin-based filtering
- **Personalization**: User interaction history influences future recommendations
- **Caching Strategy**: TMDb data cached locally for performance optimization

## External Dependencies

### Third-Party APIs
- **TMDb (The Movie Database)**: Primary source for movie metadata, posters, and ratings
- **API Key Management**: Environment-based configuration for secure API access

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **WebSocket Support**: Real-time database connections for enhanced performance

### UI/UX Libraries
- **Radix UI**: Accessible, unstyled component primitives
- **shadcn/ui**: Pre-built component library built on Radix
- **Lucide React**: Consistent icon system throughout the application
- **TailwindCSS**: Utility-first CSS framework for rapid styling

### Development & Deployment
- **TypeScript**: Full-stack type safety and developer experience
- **Vite**: Fast build tool with hot module replacement
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Fast JavaScript bundling for production builds