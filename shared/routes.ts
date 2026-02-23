import { z } from 'zod';
import { 
  loginSchema, 
  markAttendanceSchema, 
  updateOdStatusSchema, 
  saveMarksSchema,
  faculties,
  subjects,
  classes,
  students,
  academicCalendar,
  attendance,
  odRequests,
  marks,
  timetable
} from './schema';

export * from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/faculty/login' as const,
      input: loginSchema,
      responses: {
        200: z.custom<typeof faculties.$inferSelect>(),
        401: errorSchemas.unauthorized,
        400: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/faculty/logout' as const,
      responses: {
        200: z.object({ message: z.string() })
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/faculty/me' as const,
      responses: {
        200: z.custom<typeof faculties.$inferSelect>(),
        401: errorSchemas.unauthorized
      }
    }
  },
  attendance: {
    mark: {
      method: 'POST' as const,
      path: '/api/attendance/mark' as const,
      input: markAttendanceSchema,
      responses: {
        200: z.object({ message: z.string() }),
        400: errorSchemas.validation,
      },
    },
    checkCalendar: {
      method: 'GET' as const,
      path: '/api/attendance/check-calendar' as const,
      input: z.object({
        date: z.string()
      }).optional(),
      responses: {
        200: z.custom<typeof academicCalendar.$inferSelect>().nullable(),
      },
    },
  },
  od: {
    list: {
      method: 'GET' as const,
      path: '/api/od/list' as const,
      responses: {
        200: z.array(z.custom<typeof odRequests.$inferSelect & { student: typeof students.$inferSelect, subject: typeof subjects.$inferSelect }>()),
      },
    },
    approve: {
      method: 'PATCH' as const,
      path: '/api/od/:id/status' as const,
      input: updateOdStatusSchema,
      responses: {
        200: z.custom<typeof odRequests.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  marks: {
    save: {
      method: 'POST' as const,
      path: '/api/marks/save' as const,
      input: saveMarksSchema,
      responses: {
        200: z.object({ message: z.string() }),
        400: errorSchemas.validation,
      },
    },
    listBySubject: {
      method: 'GET' as const,
      path: '/api/marks/subject/:subjectId' as const,
      responses: {
        200: z.array(z.custom<typeof marks.$inferSelect & { student: typeof students.$inferSelect }>()),
      }
    }
  },
  data: {
    subjects: {
      method: 'GET' as const,
      path: '/api/faculty/subjects' as const,
      responses: {
        200: z.array(z.custom<typeof subjects.$inferSelect & { className: string }>()),
      },
    },
    classes: {
      method: 'GET' as const,
      path: '/api/faculty/classes' as const,
      responses: {
        200: z.array(z.custom<typeof classes.$inferSelect & { studentCount: number }>()),
      },
    },
    students: {
      method: 'GET' as const,
      path: '/api/faculty/class/:classId/students' as const,
      responses: {
        200: z.array(z.custom<typeof students.$inferSelect>())
      }
    },
    timetable: {
      method: 'GET' as const,
      path: '/api/faculty/timetable' as const,
      responses: {
        200: z.array(z.custom<typeof timetable.$inferSelect & { subject: typeof subjects.$inferSelect; class: typeof classes.$inferSelect }>())
      }
    },
    uploadMaterial: {
      method: 'POST' as const,
      path: '/api/faculty/subject/upload-material' as const,
      input: z.object({
        subjectId: z.number(),
        title: z.string(),
        fileUrl: z.string()
      }),
      responses: {
        200: z.object({ message: z.string() })
      }
    },
    uploadSyllabus: {
      method: 'POST' as const,
      path: '/api/faculty/subject/upload-syllabus' as const,
      input: z.object({
        subjectId: z.number(),
        syllabusUrl: z.string()
      }),
      responses: {
        200: z.object({ message: z.string() })
      }
    },
    uploadAssignment: {
      method: 'POST' as const,
      path: '/api/faculty/subject/upload-assignment' as const,
      input: z.object({
        subjectId: z.number(),
        title: z.string(),
        description: z.string().optional(),
        dueDate: z.string().optional(),
        fileUrl: z.string().optional()
      }),
      responses: {
        200: z.object({ message: z.string() })
      }
    },
    studentsProgress: {
      method: 'GET' as const,
      path: '/api/faculty/subject/students-progress' as const,
      input: z.object({ subjectId: z.string() }).optional(),
      responses: {
        200: z.array(z.object({
          studentName: z.string(),
          attendancePercentage: z.number(),
          averageMarks: z.number()
        }))
      }
    },
    classAttendanceSummary: {
      method: 'GET' as const,
      path: '/api/faculty/class/:classId/attendance-summary' as const,
      responses: {
        200: z.object({
          presentCount: z.number(),
          absentCount: z.number(),
          totalCount: z.number()
        })
      }
    },
    classMarksSummary: {
      method: 'GET' as const,
      path: '/api/faculty/class/:classId/marks-summary' as const,
      responses: {
        200: z.array(z.object({
          subjectName: z.string(),
          averageMarks: z.number()
        }))
      }
    },
    classAnnouncement: {
      method: 'POST' as const,
      path: '/api/faculty/class/:classId/announcement' as const,
      input: z.object({
        title: z.string(),
        content: z.string()
      }),
      responses: {
        200: z.object({ message: z.string() })
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
