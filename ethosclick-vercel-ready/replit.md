# EthOSClick Game

## Overview

EthOSClick is a modern clicker/idle game built with React and Express. The game features incremental mechanics where players click to earn coins, purchase upgrades for passive income, unlock achievements, and progress through levels. The application uses a full-stack architecture with a React frontend, Express backend, and PostgreSQL database for potential user accounts and game saves.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React and TypeScript, using Vite as the build tool. The application follows a component-based architecture with:

- **UI Framework**: shadcn/ui components built on Radix UI primitives for consistent, accessible interface elements
- **Styling**: Tailwind CSS with CSS variables for theming support (light/dark modes)
- **State Management**: React hooks for local game state management with custom `useGameState` hook
- **Data Fetching**: TanStack Query for server communication and caching
- **Routing**: Wouter for lightweight client-side routing
- **Game Logic**: Custom utilities for game mechanics, achievements, and progression systems

### Backend Architecture
The backend uses Express.js with TypeScript in ESM module format:

- **Server Framework**: Express.js with middleware for JSON parsing, logging, and error handling
- **Development Setup**: Vite integration for development mode with HMR support
- **Storage Interface**: Abstracted storage layer with in-memory implementation (expandable to database)
- **Route Structure**: API routes prefixed with `/api` for clear separation from frontend

### Data Storage Solutions
The application uses a hybrid storage approach:

- **Database**: PostgreSQL with Drizzle ORM for data modeling and migrations
- **Local Storage**: Browser localStorage for client-side game state persistence
- **Memory Storage**: In-memory fallback for development and testing
- **Schema Design**: User accounts and game saves with JSON serialization for complex game state

### Authentication and Authorization
Currently implements a basic user system with:

- **User Model**: Username/password authentication (preparation for future features)
- **Session Management**: Ready for session-based authentication implementation
- **Game Saves**: User-associated game state storage for cross-device synchronization

### Game Mechanics
The game implements classic incremental/idle game patterns:

- **Click System**: Manual clicking for immediate rewards with upgrade multipliers
- **Auto-Clickers**: Passive income generators (cursor, helper, factory upgrades)
- **Level Progression**: Score-based leveling with exponential requirements
- **Achievement System**: Milestone-based rewards and progression tracking
- **Save System**: Automatic local saves with manual save/reset functionality

## External Dependencies

### UI and Styling
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives for modals, dropdowns, forms, and interactive elements
- **tailwindcss**: Utility-first CSS framework with custom color scheme and responsive design
- **class-variance-authority**: Type-safe variant API for component styling
- **clsx**: Conditional CSS class management utility

### Database and ORM
- **drizzle-orm**: Type-safe SQL ORM with PostgreSQL dialect support
- **drizzle-zod**: Schema validation integration for type safety
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon database
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### State Management and Data Fetching
- **@tanstack/react-query**: Server state management with caching and synchronization
- **react-hook-form**: Form state management with validation
- **@hookform/resolvers**: Validation resolver integration for forms

### Development and Build Tools
- **vite**: Fast build tool and development server with React plugin
- **typescript**: Static type checking throughout the application
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development server

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **nanoid**: Unique ID generation for sessions and entities
- **cmdk**: Command palette component for enhanced UX
- **embla-carousel-react**: Touch-friendly carousel components