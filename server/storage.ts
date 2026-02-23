import { db } from "./db";
import {
  faculties,
  subjects,
  classes,
  students,
  academicCalendar,
  attendance,
  odRequests,
  marks,
  facultySubjects,
  facultyClasses,
  timetable,
  assignments,
  materials,
  type InsertFaculty,
  type Faculty,
  type InsertAttendance,
  type Attendance,
  type InsertOdRequest,
  type OdRequest,
  type InsertMark,
  type Mark,
  type InsertSubject,
  type Subject,
  type InsertClass,
  type Class,
  type InsertStudent,
  type Student,
  type InsertAcademicCalendar,
  type AcademicCalendar,
  type InsertTimetable,
  type Timetable,
  type InsertMaterial,
  type Material,
  type InsertAssignment,
  type Assignment,
} from "@shared/schema";
import { eq, and, inArray } from "drizzle-orm";

export interface IStorage {
  // Faculty
  getFaculty(id: number): Promise<Faculty | undefined>;
  getFacultyByFacultyId(facultyId: string): Promise<Faculty | undefined>;
  createFaculty(faculty: InsertFaculty): Promise<Faculty>;

  // Subjects
  getSubjects(): Promise<Subject[]>;
  getSubjectsByFaculty(facultyId: number): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  assignSubjectToFaculty(facultyId: number, subjectId: number): Promise<void>;

  // Classes
  getClasses(): Promise<Class[]>;
  getClassesByFaculty(facultyId: number): Promise<Class[]>;
  createClass(cls: InsertClass): Promise<Class>;
  assignClassToFaculty(facultyId: number, classId: number): Promise<void>;

  // Students
  getStudentsByClass(classId: number): Promise<Student[]>;
  createStudent(student: InsertStudent): Promise<Student>;

  // Calendar
  getCalendarByDate(date: string): Promise<AcademicCalendar | undefined>;
  createCalendarEntry(entry: InsertAcademicCalendar): Promise<AcademicCalendar>;

  // Attendance
  markAttendance(records: InsertAttendance[]): Promise<void>;
  
  // OD Requests
  getOdRequests(facultyId: number): Promise<(OdRequest & { student: Student; subject: Subject })[]>;
  updateOdStatus(id: number, status: string): Promise<OdRequest>;

  // Assignments
  getAssignmentsBySubject(subjectId: number): Promise<Assignment[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;

  // Materials
  getMaterialsBySubject(subjectId: number): Promise<Material[]>;
  createMaterial(material: InsertMaterial): Promise<Material>;
  updateSubjectSyllabus(subjectId: number, syllabusUrl: string): Promise<void>;

  // Timetable
  getTimetableByFaculty(facultyId: number): Promise<(Timetable & { subject: Subject; class: Class })[]>;
  createTimetable(entry: InsertTimetable): Promise<Timetable>;

  // Analytics & Summary
  getStudentProgress(subjectId: number): Promise<{ studentName: string; attendancePercentage: number; averageMarks: number }[]>;
  getClassAttendanceSummary(classId: number): Promise<{ presentCount: number; absentCount: number; totalCount: number }>;
  getClassMarksSummary(classId: number): Promise<{ subjectName: string; averageMarks: number }[]>;
}

export class DatabaseStorage implements IStorage {
  // Faculty
  async getFaculty(id: number): Promise<Faculty | undefined> {
    const [faculty] = await db.select().from(faculties).where(eq(faculties.id, id));
    return faculty;
  }

  async getFacultyByFacultyId(facultyId: string): Promise<Faculty | undefined> {
    const [faculty] = await db.select().from(faculties).where(eq(faculties.facultyId, facultyId));
    return faculty;
  }

  async createFaculty(insertFaculty: InsertFaculty): Promise<Faculty> {
    const [faculty] = await db.insert(faculties).values(insertFaculty).returning();
    return faculty;
  }

  // Subjects
  async getSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects);
  }

  async getSubjectsByFaculty(facultyId: number): Promise<Subject[]> {
    const records = await db
      .select({ subject: subjects })
      .from(facultySubjects)
      .innerJoin(subjects, eq(facultySubjects.subjectId, subjects.id))
      .where(eq(facultySubjects.facultyId, facultyId));
    
    return records.map((r) => r.subject);
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  async assignSubjectToFaculty(facultyId: number, subjectId: number, classId?: number): Promise<void> {
    await db.insert(facultySubjects).values({ facultyId, subjectId, classId: classId || 0 });
  }

  // Classes
  async getClasses(): Promise<Class[]> {
    return await db.select().from(classes);
  }

  async getClassesByFaculty(facultyId: number): Promise<Class[]> {
    const records = await db
      .select({ class: classes })
      .from(facultyClasses)
      .innerJoin(classes, eq(facultyClasses.classId, classes.id))
      .where(eq(facultyClasses.facultyId, facultyId));
      
    return records.map((r) => r.class);
  }

  async createClass(cls: InsertClass): Promise<Class> {
    const [newClass] = await db.insert(classes).values(cls).returning();
    return newClass;
  }

  async assignClassToFaculty(facultyId: number, classId: number): Promise<void> {
    await db.insert(facultyClasses).values({ facultyId, classId });
  }

  // Students
  async getStudentsByClass(classId: number): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.classId, classId));
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const [newStudent] = await db.insert(students).values(student).returning();
    return newStudent;
  }

  // Calendar
  async getCalendarByDate(date: string): Promise<AcademicCalendar | undefined> {
    const [entry] = await db.select().from(academicCalendar).where(eq(academicCalendar.date, date));
    return entry;
  }

  async createCalendarEntry(entry: InsertAcademicCalendar): Promise<AcademicCalendar> {
    const [newEntry] = await db.insert(academicCalendar).values(entry).returning();
    return newEntry;
  }

  // Attendance
  async markAttendance(records: InsertAttendance[]): Promise<void> {
    await db.transaction(async (tx) => {
      for (const record of records) {
        // Delete existing record for this student on this date for this subject
        await tx.delete(attendance).where(
          and(
            eq(attendance.studentId, record.studentId),
            eq(attendance.subjectId, record.subjectId),
            eq(attendance.date, record.date)
          )
        );
        // Insert new record
        await tx.insert(attendance).values(record);
      }
    });
  }

  // OD Requests
  async getOdRequests(facultyId: number): Promise<(OdRequest & { student: Student; subject: Subject })[]> {
    const records = await db
      .select({
        odRequest: odRequests,
        student: students,
        subject: subjects,
      })
      .from(odRequests)
      .innerJoin(students, eq(odRequests.studentId, students.id))
      .innerJoin(subjects, eq(odRequests.subjectId, subjects.id))
      .where(eq(odRequests.facultyId, facultyId));
      
    return records.map(r => ({
      ...r.odRequest,
      student: r.student,
      subject: r.subject
    }));
  }

  async updateOdStatus(id: number, status: string): Promise<OdRequest> {
    const [updated] = await db
      .update(odRequests)
      .set({ status })
      .where(eq(odRequests.id, id))
      .returning();
    return updated;
  }

  // Marks
  async saveMarks(records: InsertMark[]): Promise<void> {
    await db.transaction(async (tx) => {
      for (const record of records) {
        // Find existing mark record
        const existing = await tx.select().from(marks).where(
          and(
            eq(marks.studentId, record.studentId),
            eq(marks.subjectId, record.subjectId)
          )
        );
        
        if (existing.length > 0) {
          // Update
          await tx.update(marks).set({
            internalMarks: record.internalMarks ?? existing[0].internalMarks,
            assignmentMarks: record.assignmentMarks ?? existing[0].assignmentMarks,
          }).where(eq(marks.id, existing[0].id));
        } else {
          // Insert
          await tx.insert(marks).values(record);
        }
      }
    });
  }

  async getMarksBySubject(subjectId: number): Promise<(Mark & { student: Student })[]> {
    const records = await db
      .select({
        mark: marks,
        student: students,
      })
      .from(marks)
      .innerJoin(students, eq(marks.studentId, students.id))
      .where(eq(marks.subjectId, subjectId));
      
    return records.map((r) => ({
      ...r.mark,
      student: r.student,
    }));
  }

  // Assignments
  async getAssignmentsBySubject(subjectId: number): Promise<Assignment[]> {
    return await db.select().from(assignments).where(eq(assignments.subjectId, subjectId));
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const [assignment] = await db.insert(assignments).values(insertAssignment).returning();
    return assignment;
  }

  // Materials
  async getMaterialsBySubject(subjectId: number): Promise<Material[]> {
    return await db.select().from(materials).where(eq(materials.subjectId, subjectId));
  }

  async createMaterial(insertMaterial: InsertMaterial): Promise<Material> {
    const [material] = await db.insert(materials).values(insertMaterial).returning();
    return material;
  }

  async updateSubjectSyllabus(subjectId: number, syllabusUrl: string): Promise<void> {
    await db.update(subjects).set({ syllabusUrl }).where(eq(subjects.id, subjectId));
  }

  // Timetable
  async getTimetableByFaculty(facultyId: number): Promise<(Timetable & { subject: Subject; class: Class })[]> {
    const records = await db
      .select({
        timetable: timetable,
        subject: subjects,
        class: classes,
      })
      .from(timetable)
      .innerJoin(subjects, eq(timetable.subjectId, subjects.id))
      .innerJoin(classes, eq(timetable.classId, classes.id))
      .where(eq(timetable.facultyId, facultyId));

    return records.map((r) => ({
      ...r.timetable,
      subject: r.subject,
      class: r.class,
    }));
  }

  async createTimetable(entry: InsertTimetable): Promise<Timetable> {
    const [newEntry] = await db.insert(timetable).values(entry).returning();
    return newEntry;
  }

  // Analytics
  async getStudentProgress(subjectId: number): Promise<{ studentName: string; attendancePercentage: number; averageMarks: number }[]> {
    const studentList = await db.select().from(students);
    const progress = [];

    for (const student of studentList) {
      const att = await db.select().from(attendance).where(
        and(eq(attendance.studentId, student.id), eq(attendance.subjectId, subjectId))
      );
      const mrks = await db.select().from(marks).where(
        and(eq(marks.studentId, student.id), eq(marks.subjectId, subjectId))
      );

      const present = att.filter(a => a.status === 'present').length;
      const total = att.length;
      const avgMarks = mrks.length > 0 ? ((mrks[0].internalMarks || 0) + (mrks[0].assignmentMarks || 0)) / 2 : 0;

      progress.push({
        studentName: student.studentName,
        attendancePercentage: total > 0 ? (present / total) * 100 : 0,
        averageMarks: avgMarks
      });
    }
    return progress;
  }

  async getClassAttendanceSummary(classId: number): Promise<{ presentCount: number; absentCount: number; totalCount: number }> {
    const att = await db.select().from(attendance).where(eq(attendance.classId, classId));
    const present = att.filter(a => a.status === 'present').length;
    const absent = att.filter(a => a.status === 'absent').length;
    return { presentCount: present, absentCount: absent, totalCount: att.length };
  }

  async getClassMarksSummary(classId: number): Promise<{ subjectName: string; averageMarks: number }[]> {
    const subs = await db.select().from(subjects);
    const summary = [];

    for (const sub of subs) {
      const mrks = await db.select().from(marks).where(eq(marks.subjectId, sub.id));
      const avg = mrks.length > 0 
        ? mrks.reduce((acc, curr) => acc + (curr.internalMarks || 0) + (curr.assignmentMarks || 0), 0) / (mrks.length * 2)
        : 0;
      summary.push({ subjectName: sub.subjectName, averageMarks: avg });
    }
    return summary;
  }
}

export const storage = new DatabaseStorage();
