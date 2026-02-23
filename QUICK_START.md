# Quick Start Guide - Faculty Portal ERP

## What's Implemented

This Faculty Portal ERP system is now **fully functional** with all modules connected to PostgreSQL.

### ✅ Complete Modules

1. **Attendance Management**
   - Select class and subject
   - View students in real-time
   - Mark present/absent
   - Save to database

2. **Marks Management**
   - Enter internal marks (0-25)
   - Enter assignment marks (0-10)
   - Auto-calculate totals
   - Save to database

3. **OD Requests**
   - View pending OD requests from students
   - Approve or reject requests
   - Filter by faculty's classes

4. **Classes**
   - View assigned classes
   - Student count per class
   - Class details (semester, section, department)

5. **Subjects**
   - List assigned subjects
   - Upload materials
   - Upload syllabus
   - Create assignments

6. **Timetable**
   - Weekly schedule view
   - Grouped by days
   - Time slots and room info
   - Subject and class details

## Getting Started

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Setup PostgreSQL Database
```bash
# Create database
createdb faculty_portal

# Create .env.local file with:
DATABASE_URL=postgresql://user:password@localhost:5432/faculty_portal
SESSION_SECRET=your-random-secret
NODE_ENV=development
```

### Step 3: Push Database Schema
```bash
npm run db:push
```

### Step 4: Run Development Server
```bash
npm run dev
```

### Step 5: Access the Portal
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## Default Login

```
Faculty ID: FAC001
Password: password123
```

## Architecture

### Frontend (/client/src)
- **Pages**: All modules implemented (Attendance, Marks, ODRequests, Classes, Subjects, Timetable)
- **Hooks**: React Query for data fetching
- **Components**: Reusable UI components
- **lib**: Query client and utilities

### Backend (/server)
- **routes.ts**: All API endpoints
- **storage.ts**: Database queries with Drizzle ORM
- **db.ts**: Database connection pool

### Database (/shared)
- **schema.ts**: Drizzle ORM table definitions
- **routes.ts**: API route definitions

## Key Features

### Security
- Faculty-based data filtering
- Session authentication
- Password hashing
- Protected routes

### Database
- Normalized schema
- Proper relationships
- Automatic filtering by faculty ID

### UI/UX
- Responsive design
- Real-time loading states
- Error handling
- Toast notifications
- Sidebar navigation

## API Endpoints

### Faculty Data
- `GET /api/faculty/subjects` → Your assigned subjects
- `GET /api/faculty/classes` → Your assigned classes
- `GET /api/faculty/class/:classId/students` → Students in class
- `GET /api/faculty/timetable` → Your schedule

### Attendance
- `POST /api/attendance/mark` → Save attendance
- `GET /api/attendance/check-calendar` → Check holiday

### Marks
- `POST /api/marks/save` → Save marks
- `GET /api/marks/subject/:subjectId` → Get marks

### OD Requests
- `GET /api/od/list` → Get pending requests
- `PATCH /api/od/:id/status` → Approve/reject

## Frontend Connections

All components use these hooks:
- `useFacultyData()` - Load classes and subjects
- `useAttendance()` - Attendance operations
- `useMarks()` - Marks operations
- `useODRequests()` - OD request operations
- `useTimetable()` - Load timetable

## Database Schema

### Core Tables
```
faculties
  ├── faculty_classes ← classes
  ├── faculty_subjects ← subjects
  ├── attendance
  ├── marks
  ├── od_requests
  └── timetable

students
  ├── classroom (classId ← classes)
  ├── attendance
  ├── marks
  └── od_requests

subjects
  ├── faculty_subjects
  ├── attendance
  ├── marks
  ├── od_requests
  └── timetable

classes
  ├── faculty_classes
  ├── students
  ├── attendance
  └── timetable
```

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/faculty_portal

# Session
SESSION_SECRET=your-secret-key-here

# Environment
NODE_ENV=development
```

## Troubleshooting

### Database Connection Error
- Check PostgreSQL is running
- Verify DATABASE_URL is correct
- Ensure database exists: `createdb faculty_portal`

### Port Already in Use
- Backend: Change port in server/index.ts
- Frontend: Vite uses 5173 by default

### Seed Data Not Loading
- Run: `npm run db:push`
- Server will auto-seed on first run

### API Calls Failing
- Check backend is running on port 5000
- Verify frontend API_BASE_URL points to localhost:5000

## Development Workflow

1. Backend changes: Modify `/server` files, restart `npm run dev`
2. Frontend changes: Modify `/client` files, auto-reloads
3. Schema changes: Update schema.ts, run `npm run db:push`
4. Add new endpoint: Update routes.ts and shared/routes.ts

## Testing

```bash
# Type check
npm run check

# Build production
npm run build

# Start production server
npm run start
```

## Next Steps

1. Add student portal
2. Implement file uploads (S3)
3. Add email notifications
4. Create admin dashboard
5. Add more analytics

## Support

For issues or questions, check:
- IMPLEMENTATION_COMPLETE.md - Detailed documentation
- shared/schema.ts - Database schema
- server/routes.ts - API endpoints
- client/src/pages/* - Page implementations
