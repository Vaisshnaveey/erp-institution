## Packages
framer-motion | Smooth animations for page transitions and UI interactions
date-fns | Date manipulation and formatting for attendance
recharts | Charts for dashboard analytics
lucide-react | Icons for the UI (already in base, but good to confirm)

## Notes
- Using custom local auth (not Replit Auth) targeting /api/faculty/login
- Dashboard layout uses a custom sidebar implementation for specific ERP requirements
- Attendance logic checks /api/attendance/check-calendar before allowing entry
- OD and Marks management use optimistic updates where possible
