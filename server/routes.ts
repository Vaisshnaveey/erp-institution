import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import bcrypt from "bcryptjs";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool, db } from "./db";
import { faculties, facultySubjects, classes } from "@shared/schema";
import { eq, and } from "drizzle-orm";

// Local Auth Configuration
export function setupLocalAuth(app: Express) {
  const PgSession = connectPg(session);
  const store = new PgSession({
    pool,
    createTableIfMissing: true,
  });

  app.set("trust proxy", 1);
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "supersecret",
      resave: false,
      saveUninitialized: false,
      store,
      cookie: {
        secure: false, // Set to false for localhost, true for production HTTPS
        httpOnly: true,
        sameSite: "lax",
        domain: undefined, // Allow cookie on localhost for all ports
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      {
        usernameField: "facultyId",
        passwordField: "password",
      },
      async (facultyId, password, done) => {
        try {
          const faculty = await storage.getFacultyByFacultyId(facultyId);
          if (!faculty) {
            return done(null, false, { message: "Invalid credentials" });
          }

          const isValid = await bcrypt.compare(password, faculty.password);
          if (!isValid) {
            return done(null, false, { message: "Invalid credentials" });
          }

          return done(null, faculty);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getFaculty(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
}

function ensureAuthenticated(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupLocalAuth(app);

  // Authentication
  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: info?.message || "Login failed" });
      }
      req.logIn(user, (err: any) => {
        if (err) return next(err);
        
        // Don't send password back
        const { password, ...safeUser } = user;
        return res.status(200).json(safeUser);
      });
    })(req, res, next);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(200).json({ message: "Logged out successfully" });
    });
  });

  app.get(api.auth.me.path, ensureAuthenticated, (req, res) => {
    const { password, ...safeUser } = req.user as any;
    res.status(200).json(safeUser);
  });

  // Attendance
  app.post(api.attendance.mark.path, ensureAuthenticated, async (req, res) => {
    try {
      const input = api.attendance.mark.input.parse(req.body);
      const user = req.user as any;

      const attendanceRecords = input.records.map(record => ({
        studentId: record.studentId,
        classId: input.classId,
        subjectId: input.subjectId,
        facultyId: user.id,
        date: input.date,
        status: record.status,
        attendanceType: input.attendanceType,
      }));

      await storage.markAttendance(attendanceRecords);
      res.status(200).json({ message: "Attendance marked successfully" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.attendance.checkCalendar.path, ensureAuthenticated, async (req, res) => {
    const date = req.query.date as string;
    if (!date) {
      return res.status(200).json(null);
    }
    const calendar = await storage.getCalendarByDate(date);
    res.status(200).json(calendar || null);
  });

  // OD Requests
  app.get(api.od.list.path, ensureAuthenticated, async (req, res) => {
    const user = req.user as any;
    const requests = await storage.getOdRequests(user.id);
    res.status(200).json(requests);
  });

  app.patch(api.od.approve.path, ensureAuthenticated, async (req, res) => {
    try {
      const input = api.od.approve.input.parse(req.body);
      const id = Number(req.params.id);
      const updated = await storage.updateOdStatus(id, input.status);
      res.status(200).json(updated);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: "OD Request not found" });
    }
  });

  // Marks
  app.post(api.marks.save.path, ensureAuthenticated, async (req, res) => {
     try {
      const input = api.marks.save.input.parse(req.body);
      const user = req.user as any;

      const marksRecords = input.records.map(record => ({
        studentId: record.studentId,
        subjectId: input.subjectId,
        facultyId: user.id,
        internalMarks: record.internalMarks,
        assignmentMarks: record.assignmentMarks,
      }));

      await storage.saveMarks(marksRecords);
      res.status(200).json({ message: "Marks saved successfully" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.marks.listBySubject.path, ensureAuthenticated, async (req, res) => {
    const subjectId = Number(req.params.subjectId);
    const marksList = await storage.getMarksBySubject(subjectId);
    res.status(200).json(marksList);
  });

  // Data endpoints
  app.get(api.data.subjects.path, ensureAuthenticated, async (req, res) => {
    const user = req.user as any;
    const subjectsList = await storage.getSubjectsByFaculty(user.id);
    const enriched = await Promise.all(subjectsList.map(async (s) => {
      const facultySub = await db.select().from(facultySubjects).where(and(eq(facultySubjects.subjectId, s.id), eq(facultySubjects.facultyId, user.id)));
      const cls = facultySub.length > 0 ? await db.select().from(classes).where(eq(classes.id, facultySub[0].classId)) : [];
      return { ...s, className: cls[0]?.className || "N/A" };
    }));
    res.status(200).json(enriched);
  });

  app.get(api.data.classes.path, ensureAuthenticated, async (req, res) => {
    const user = req.user as any;
    const classesList = await storage.getClassesByFaculty(user.id);
    const enriched = await Promise.all(classesList.map(async (c) => {
      const studentsInClass = await storage.getStudentsByClass(c.id);
      return { ...c, studentCount: studentsInClass.length };
    }));
    res.status(200).json(enriched);
  });

  app.get(api.data.students.path, ensureAuthenticated, async (req, res) => {
    const classId = Number(req.params.classId);
    const studentsList = await storage.getStudentsByClass(classId);
    res.status(200).json(studentsList);
  });

  app.post(api.data.uploadMaterial.path, ensureAuthenticated, async (req, res) => {
    const user = req.user as any;
    const input = api.data.uploadMaterial.input.parse(req.body);
    await storage.createMaterial({ ...input, facultyId: user.id });
    res.status(200).json({ message: "Material uploaded" });
  });

  app.post(api.data.uploadSyllabus.path, ensureAuthenticated, async (req, res) => {
    const input = api.data.uploadSyllabus.input.parse(req.body);
    await storage.updateSubjectSyllabus(input.subjectId, input.syllabusUrl);
    res.status(200).json({ message: "Syllabus updated" });
  });

  app.post(api.data.uploadAssignment.path, ensureAuthenticated, async (req, res) => {
    const user = req.user as any;
    const input = api.data.uploadAssignment.input.parse(req.body);
    await storage.createAssignment({ 
      ...input, 
      facultyId: user.id,
      dueDate: input.dueDate ? new Date(input.dueDate) : null 
    });
    res.status(200).json({ message: "Assignment uploaded" });
  });

  app.get(api.data.studentsProgress.path, ensureAuthenticated, async (req, res) => {
    const subjectId = Number(req.query.subjectId);
    if (isNaN(subjectId)) return res.status(400).json({ message: "Invalid subjectId" });
    const progress = await storage.getStudentProgress(subjectId);
    res.status(200).json(progress);
  });

  app.get(api.data.classAttendanceSummary.path, ensureAuthenticated, async (req, res) => {
    const classId = Number(req.params.classId);
    const summary = await storage.getClassAttendanceSummary(classId);
    res.status(200).json(summary);
  });

  app.get(api.data.classMarksSummary.path, ensureAuthenticated, async (req, res) => {
    const classId = Number(req.params.classId);
    const summary = await storage.getClassMarksSummary(classId);
    res.status(200).json(summary);
  });

  app.post(api.data.classAnnouncement.path, ensureAuthenticated, async (req, res) => {
    // In a real app we'd save this to a table. For now just mock success.
    res.status(200).json({ message: "Announcement sent" });
  });

  app.get(api.data.timetable.path, ensureAuthenticated, async (req, res) => {
    const user = req.user as any;
    const timetableData = await storage.getTimetableByFaculty(user.id);
    res.status(200).json(timetableData);
  });

  // Seed data on startup
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const existingFaculties = await db.select().from(faculties);
  if (existingFaculties.length === 0) {
    // Hash password for seed
    const hashedPassword = await bcrypt.hash("password123", 10);
    
    const faculty = await storage.createFaculty({
      facultyId: "FAC001",
      name: "Dr. Alan Turing",
      email: "alan@university.edu",
      password: hashedPassword,
      department: "Computer Science",
      designation: "Professor",
      role: "FACULTY"
    });

    const c1 = await storage.createClass({
      className: "CSE-A",
      department: "Computer Science",
      semester: 3,
      section: "A",
      academicYear: "2024-2025"
    });

    const c2 = await storage.createClass({
      className: "CSE-B",
      department: "Computer Science",
      semester: 3,
      section: "B",
      academicYear: "2024-2025"
    });

    const s1 = await storage.createSubject({
      subjectCode: "CS301",
      subjectName: "Theory of Computation",
      subjectType: "CORE",
      department: "Computer Science",
      semester: 5
    });

    const s2 = await storage.createSubject({
      subjectCode: "CS302",
      subjectName: "Operating Systems",
      subjectType: "CORE",
      department: "Computer Science",
      semester: 5
    });

    await storage.assignClassToFaculty(faculty.id, c1.id);
    await storage.assignClassToFaculty(faculty.id, c2.id);
    await storage.assignSubjectToFaculty(faculty.id, s1.id);
    await storage.assignSubjectToFaculty(faculty.id, s2.id);

    // Add some students
    await storage.createStudent({
      studentName: "Alice Smith",
      registerNumber: "REG001",
      email: "alice@student.edu",
      classId: c1.id,
      isSenior: true,
      isHonors: true,
      isMinors: false
    });

    await storage.createStudent({
      studentName: "Bob Johnson",
      registerNumber: "REG002",
      email: "bob@student.edu",
      classId: c1.id,
      isSenior: true,
      isHonors: false,
      isMinors: true
    });
    
    await storage.createStudent({
      studentName: "Charlie Brown",
      registerNumber: "REG003",
      email: "charlie@student.edu",
      classId: c2.id,
      isSenior: false,
      isHonors: false,
      isMinors: false
    });

    // Add Academic Calendar dates
    const today = new Date().toISOString().split('T')[0];
    await storage.createCalendarEntry({
      date: today,
      isWorkingDay: true,
      isHoliday: false,
      holidayFor: null,
      reason: null
    });
  }
}
