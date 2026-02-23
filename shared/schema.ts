import { pgTable, text, serial, integer, boolean, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const faculties = pgTable("faculties", {
  id: serial("id").primaryKey(),
  facultyId: text("faculty_id").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  department: text("department").notNull(),
  designation: text("designation").notNull(),
  role: text("role").notNull().default("FACULTY"),
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  subjectCode: text("subject_code").notNull().unique(),
  subjectName: text("subject_name").notNull(),
  subjectType: text("subject_type").notNull(), // 'CORE', 'ELECTIVE', 'OPEN_ELECTIVE', 'HONORS', 'MINORS'
  department: text("department").notNull(),
  semester: integer("semester").notNull(),
  credits: integer("credits"),
  syllabusUrl: text("syllabus_url"),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  className: text("class_name").notNull(), // e.g. "CSE-A"
  department: text("department").notNull(),
  semester: integer("semester").notNull(),
  section: text("section").notNull(),
  academicYear: text("academic_year").notNull(),
  classAdvisorId: integer("class_advisor_id"),
});

export const facultySubjects = pgTable("faculty_subjects", {
  id: serial("id").primaryKey(),
  facultyId: integer("faculty_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  classId: integer("class_id").notNull(),
  role: text("role").notNull().default("INSTRUCTOR"), // e.g. "INSTRUCTOR", "ADVISOR"
});

export const facultyClasses = pgTable("faculty_classes", {
  id: serial("id").primaryKey(),
  facultyId: integer("faculty_id").notNull(),
  classId: integer("class_id").notNull(),
});

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  studentName: text("student_name").notNull(),
  registerNumber: text("register_number").notNull().unique(),
  email: text("email").notNull().unique(),
  classId: integer("class_id").notNull(),
  isSenior: boolean("is_senior").notNull().default(false),
  isHonors: boolean("is_honors").notNull().default(false),
  isMinors: boolean("is_minors").notNull().default(false),
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull(),
  facultyId: integer("faculty_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: timestamp("due_date"),
  fileUrl: text("file_url"),
});

export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull(),
  facultyId: integer("faculty_id").notNull(),
  title: text("title").notNull(),
  fileUrl: text("file_url").notNull(),
  uploadDate: timestamp("upload_date").defaultNow(),
});

export const academicCalendar = pgTable("academic_calendar", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  isWorkingDay: boolean("is_working_day").notNull(),
  isHoliday: boolean("is_holiday").notNull(),
  holidayFor: text("holiday_for"), // 'ALL', 'SENIORS', 'JUNIORS', 'SPECIFIC_CLASS'
  reason: text("reason"),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  classId: integer("class_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  facultyId: integer("faculty_id").notNull(),
  date: date("date").notNull(),
  status: text("status").notNull(), // 'present', 'absent'
  attendanceType: text("attendance_type").notNull(), // 'NORMAL', 'HONORS', 'MINORS', 'OPEN_ELECTIVE'
});

export const odRequests = pgTable("od_requests", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  facultyId: integer("faculty_id").notNull(),
  classId: integer("class_id").notNull(),
  date: date("date").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'rejected'
});

export const marks = pgTable("marks", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  facultyId: integer("faculty_id").notNull(),
  classId: integer("class_id"),
  internalMarks: integer("internal_marks"),
  assignmentMarks: integer("assignment_marks"),
});

export const timetable = pgTable("timetable", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").notNull(),
  subjectId: integer("subject_id").notNull(),
  facultyId: integer("faculty_id").notNull(),
  day: text("day").notNull(), // 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'
  timeSlot: text("time_slot").notNull(), // e.g., "09:00-10:00"
});

// Relations
export const facultyRelations = relations(faculties, ({ many }) => ({
  facultySubjects: many(facultySubjects),
  facultyClasses: many(facultyClasses),
  attendance: many(attendance),
  odRequests: many(odRequests),
  marks: many(marks),
  timetable: many(timetable),
}));

export const studentRelations = relations(students, ({ one, many }) => ({
  class: one(classes, {
    fields: [students.classId],
    references: [classes.id],
  }),
  attendance: many(attendance),
  odRequests: many(odRequests),
  marks: many(marks),
}));

export const subjectRelations = relations(subjects, ({ many }) => ({
  facultySubjects: many(facultySubjects),
  attendance: many(attendance),
  odRequests: many(odRequests),
  marks: many(marks),
  timetable: many(timetable),
}));

export const classRelations = relations(classes, ({ many }) => ({
  facultyClasses: many(facultyClasses),
  students: many(students),
  attendance: many(attendance),
  timetable: many(timetable),
}));


// Schemas & Types
export const insertFacultySchema = createInsertSchema(faculties).omit({ id: true });
export type InsertFaculty = z.infer<typeof insertFacultySchema>;
export type Faculty = typeof faculties.$inferSelect;

export const insertSubjectSchema = createInsertSchema(subjects).omit({ id: true });
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Subject = typeof subjects.$inferSelect;

export const insertClassSchema = createInsertSchema(classes).omit({ id: true });
export type InsertClass = z.infer<typeof insertClassSchema>;
export type Class = typeof classes.$inferSelect;

export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof students.$inferSelect;

export const insertAcademicCalendarSchema = createInsertSchema(academicCalendar).omit({ id: true });
export type InsertAcademicCalendar = z.infer<typeof insertAcademicCalendarSchema>;
export type AcademicCalendar = typeof academicCalendar.$inferSelect;

export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true });
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendance.$inferSelect;

export const insertOdRequestSchema = createInsertSchema(odRequests).omit({ id: true });
export type InsertOdRequest = z.infer<typeof insertOdRequestSchema>;
export type OdRequest = typeof odRequests.$inferSelect;

export const insertAssignmentSchema = createInsertSchema(assignments).omit({ id: true });
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type Assignment = typeof assignments.$inferSelect;

export const insertMaterialSchema = createInsertSchema(materials).omit({ id: true, uploadDate: true });
export type InsertMaterial = z.infer<typeof insertMaterialSchema>;
export type Material = typeof materials.$inferSelect;

export const insertTimetableSchema = createInsertSchema(timetable).omit({ id: true });
export type InsertTimetable = z.infer<typeof insertTimetableSchema>;
export type Timetable = typeof timetable.$inferSelect;

export type InsertMark = Omit<typeof marks.$inferInsert, "id">;
export type Mark = typeof marks.$inferSelect;

// Request/Response specific types
export const loginSchema = z.object({
  facultyId: z.string(),
  password: z.string()
});
export type LoginRequest = z.infer<typeof loginSchema>;

export const markAttendanceSchema = z.object({
  classId: z.number(),
  subjectId: z.number(),
  date: z.string(),
  attendanceType: z.enum(['NORMAL', 'HONORS', 'MINORS', 'OPEN_ELECTIVE']),
  records: z.array(z.object({
    studentId: z.number(),
    status: z.enum(['present', 'absent'])
  }))
});
export type MarkAttendanceRequest = z.infer<typeof markAttendanceSchema>;

export const updateOdStatusSchema = z.object({
  status: z.enum(['approved', 'rejected'])
});
export type UpdateOdStatusRequest = z.infer<typeof updateOdStatusSchema>;

export const saveMarksSchema = z.object({
  subjectId: z.number(),
  records: z.array(z.object({
    studentId: z.number(),
    internalMarks: z.number().optional().nullable(),
    assignmentMarks: z.number().optional().nullable()
  }))
});
export type SaveMarksRequest = z.infer<typeof saveMarksSchema>;
