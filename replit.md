# replit.md

## Overview

This is a **Multi-Institution ERP Faculty Portal** — a full-stack web application that allows faculty members to manage academic duties including attendance tracking, marks entry, OD (On-Duty) request approvals, subject management, and class oversight. The application is built for educational institutions and currently supports the Faculty role with session-based authentication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with Vite bundler, TypeScript
- **Styling**: TailwindCSS with CSS variables for theming (light/dark mode support)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives, located in `client/src/components/ui/`
- **Routing**: wouter (lightweight React router) — routes are prefixed with `/faculty/`
- **State Management**: TanStack React Query for server state; local React state for forms
- **Form Handling**: react-hook-form with zod validation via @hookform/resolvers
- **Charts**: recharts for dashboard analytics
- **Animations**: framer-motion for page transitions
- **Icons**: lucide-react
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript, executed via tsx
- **Authentication**: Custom local auth using Passport.js with `passport-local` strategy (faculty ID + password). Sessions stored in PostgreSQL via `connect-pg-simple`. Passwords hashed with bcryptjs.
- **API Pattern**: RESTful JSON APIs under `/api/` prefix. Route definitions are centralized in `shared/routes.ts` with Zod schemas for validation.
- **Dev Server**: Vite dev server is integrated as Express middleware during development (see `server/vite.ts`)
- **Production**: Client is built to `dist/public/`, server is bundled with esbuild to `dist/index.cjs`

### Data Storage
- **Database**: PostgreSQL (required, uses `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-orm/node-postgres` driver
- **Schema Location**: `shared/schema.ts` — defines all tables including faculties, subjects, classes, students, attendance, marks, OD requests, academic calendar, and junction tables (faculty_subjects, faculty_classes)
- **Migrations**: Drizzle Kit with `drizzle-kit push` command (no migration files approach)
- **Storage Layer**: `server/storage.ts` provides a typed `IStorage` interface abstracting all database operations

### Key Database Tables
- `faculties` — Faculty users with hashed passwords, department, designation, role
- `subjects` — Subject catalog with codes, types (CORE, ELECTIVE, etc.), credits
- `classes` — Class sections with semester, department, academic year, class advisor
- `students` — Student records linked to classes
- `faculty_subjects` — Many-to-many: which faculty teaches which subject in which class
- `faculty_classes` — Many-to-many: faculty-to-class assignments
- `attendance` — Daily attendance records per student/subject
- `academic_calendar` — Calendar entries controlling when attendance can be marked
- `od_requests` — On-Duty requests from students, approved/rejected by faculty
- `marks` — Internal and assignment marks per student/subject

### Authentication Flow
- Faculty logs in at `/faculty/login` with faculty ID and password
- Backend validates via Passport LocalStrategy, creates a session
- Frontend checks auth status via `GET /api/faculty/me`
- Protected routes redirect to login if no active session
- Note: There's also a Replit Auth integration in `server/replit_integrations/auth/` but the primary auth used is the custom local auth system

### Project Structure
```
client/           → React frontend (Vite)
  src/
    components/   → UI components (shadcn/ui) and layout
    pages/        → Page components (Login, Dashboard, Attendance, etc.)
    hooks/        → Custom hooks (use-auth, use-attendance, use-marks, etc.)
    lib/          → Utilities (queryClient, auth-utils, cn helper)
server/           → Express backend
  index.ts        → App entry point
  routes.ts       → API route registration and auth setup
  storage.ts      → Database access layer (IStorage interface)
  db.ts           → Drizzle + pg Pool setup
  vite.ts         → Vite dev server integration
  static.ts       → Production static file serving
shared/           → Shared between client and server
  schema.ts       → Drizzle table definitions and Zod schemas
  routes.ts       → API route contracts and type exports
  models/auth.ts  → Replit Auth models (sessions, users tables)
```

### Build System
- **Dev**: `tsx server/index.ts` with Vite middleware for HMR
- **Build**: Custom `script/build.ts` that runs Vite build for client and esbuild for server
- **Production**: `node dist/index.cjs` serves static files from `dist/public/`

## External Dependencies

- **PostgreSQL**: Primary database, required. Connection via `DATABASE_URL` environment variable. Used for both application data and session storage.
- **No external APIs**: The application is self-contained with no third-party API integrations currently active.
- **Key npm packages**:
  - `drizzle-orm` + `drizzle-kit` — ORM and schema management
  - `express` + `express-session` — HTTP server and sessions
  - `passport` + `passport-local` — Authentication
  - `connect-pg-simple` — PostgreSQL session store
  - `bcryptjs` — Password hashing
  - `zod` + `drizzle-zod` — Runtime validation
  - `@tanstack/react-query` — Client-side data fetching/caching
  - `wouter` — Client-side routing
  - `recharts` — Dashboard charts
  - `framer-motion` — Animations
  - Full shadcn/ui component library (Radix UI primitives)