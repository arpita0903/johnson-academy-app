/**
 * Centralized query keys for React Query cache management.
 * Use these for consistency and easier invalidation.
 */
export const queryKeys = {
  teacherClasses: (teacherId: string | null) =>
    ["teacherClasses", teacherId] as const,
  studentClasses: (studentId: string | null) =>
    ["studentClasses", studentId] as const,
  studentProfile: (studentId: string | null) =>
    ["studentProfile", studentId] as const,
  studentProgress: (
    studentId: string | null,
    classId: string | null,
    courseId?: string | null,
  ) =>
    courseId != null
      ? (["studentProgress", studentId, classId, courseId] as const)
      : (["studentProgress", studentId, classId] as const),
  moduleProgress: (progressId: string | null) =>
    ["moduleProgress", progressId] as const,
  assignmentsByClass: (classId: string | null) =>
    ["assignmentsByClass", classId] as const,
  promoteStudent: () => ["promoteStudent"] as const,
  courses: (params?: { page?: number; limit?: number }) =>
    ["courses", params] as const,
  tickets: () => ["tickets"] as const,
  studentLeaderboard: (params: {
    scope: string;
    classId?: string;
    branch?: string;
    instrument?: string;
    month?: string;
  }) => ["studentLeaderboard", params] as const,
  ticket: (ticketId: string | null) => ["tickets", ticketId] as const,
  mrtByStudentClassMonth: (
    studentId: string | null,
    classId: string | null,
    month: string | null,
    courseId: string | null,
  ) =>
    ["mrtByStudentClassMonth", studentId, classId, month, courseId] as const,
};
