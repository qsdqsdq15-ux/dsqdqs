# Network Connection Testing Tool

## Overview

This is a real-time network connection testing application built as a single-page dashboard. The application allows users to configure and execute HTTP requests to test network connectivity, latency, and reliability. It provides live feedback through charts and statistics, displaying metrics such as response times, success rates, and detailed performance analytics.

The application follows a Material Design-inspired technical dashboard approach, prioritizing functional performance, clarity, and real-time feedback for utility-focused network diagnostics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component Library**: Shadcn/ui (Radix UI primitives) configured in "new-york" style with Tailwind CSS for styling

**Design System**:
- Custom Tailwind configuration with HSL-based color system supporting light/dark modes
- Consistent spacing primitives using Tailwind units (2, 4, 6, 8, 12, 16)
- Typography hierarchy using Inter font family via Google Fonts CDN
- Single-page dashboard layout (no scrolling required) with max-width container

**State Management**:
- React hooks for local component state
- TanStack Query (React Query) for server state management and real-time updates
- No global state management library (Redux/Zustand) needed due to simple state requirements

**Routing**: Wouter for lightweight client-side routing

**Real-time Updates**: Server-Sent Events (SSE) for streaming test progress from backend to frontend

**Data Visualization**: Recharts library for rendering latency charts and success rate bar charts

**Form Handling**: React Hook Form with Zod for schema validation

### Backend Architecture

**Runtime**: Node.js with TypeScript

**Framework**: Express.js for HTTP server and API routes

**API Design**:
- RESTful API with POST `/api/test/start` endpoint for initiating network tests
- Server-Sent Events (SSE) for real-time progress streaming during active tests
- Single concurrent test execution (prevents multiple simultaneous tests)

**Request Handling**:
- Uses Axios for making HTTP requests to target URLs
- Validates and normalizes URLs (adds http:// prefix if missing)
- Tracks response times, success/failure status, and errors
- Calculates statistics (min, max, average, median response times)

**Session Management**: In-memory storage for current test state (no persistence required)

**Development Setup**:
- Vite middleware mode for hot module replacement in development
- Custom logging middleware for API request/response tracking
- Runtime error overlay plugin for development experience

### Data Storage Solutions

**Primary Storage**: In-memory storage pattern

**User Storage** (if needed): `MemStorage` class implementing `IStorage` interface for basic CRUD operations on users

**Database Schema**: Configured for PostgreSQL via Drizzle ORM, but currently using in-memory storage
- Drizzle configuration points to `shared/schema.ts` for schema definitions
- Migration support configured with `drizzle-kit`
- Connection via `@neondatabase/serverless` driver

**Note**: The application is designed to work without persistent storage initially, but can be extended to use PostgreSQL for storing test history and results.

### Authentication and Authorization

**Current State**: Basic user schema defined but no active authentication implemented

**User Model**: Includes id, username fields in shared schema

**Future Consideration**: Authentication can be added using the existing user storage infrastructure if user-specific test history is required

### Validation and Type Safety

**Schema Validation**: Zod schemas for runtime type checking and validation
- `testConfigSchema`: Validates test configuration (URL, requests per second, duration)
- Type inference from Zod schemas using TypeScript

**Type Sharing**: Shared TypeScript types between frontend and backend via `shared/schema.ts`

**Request Validation**: Server validates incoming requests against schemas before processing

## External Dependencies

### Third-Party UI Components
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives (@radix-ui/react-*)
- **Recharts**: Charting library for data visualization
- **Lucide React**: Icon library for UI icons
- **cmdk**: Command menu component
- **class-variance-authority & clsx**: Utility libraries for conditional CSS classes

### Backend Services
- **Axios**: HTTP client for making network requests to test targets
- **Express**: Web server framework
- **connect-pg-simple**: PostgreSQL session store (configured but not actively used)

### Database
- **Drizzle ORM**: Type-safe ORM for PostgreSQL
- **@neondatabase/serverless**: Serverless PostgreSQL driver for Neon Database
- PostgreSQL: Configured as the target database (can be provisioned via DATABASE_URL environment variable)

### Development Tools
- **Vite**: Build tool and development server with React plugin
- **TypeScript**: Type safety across frontend and backend
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS & Autoprefixer**: CSS processing tools
- **tsx**: TypeScript execution for Node.js development

### Build and Deployment
- **esbuild**: For bundling server-side code in production
- Environment variable: `DATABASE_URL` required for database connectivity (when using PostgreSQL)
- Separate build processes for client (Vite) and server (esbuild)

### Replit-Specific Integrations
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling (conditional)
- **@replit/vite-plugin-dev-banner**: Development banner (conditional)