/**
 * Course Module API Endpoints
 *
 * Centralized endpoint definitions for the Course management module.
 */
export const COURSE_ENDPOINTS = {
  LIST: "/courses/",
  CREATE: "/courses/",
  DETAIL: (courseId: string) => `/courses/${courseId}`,
  UPDATE: (courseId: string) => `/courses/${courseId}`,
  DELETE: (courseId: string) => `/courses/${courseId}`,
  PUBLISH: (courseId: string) => `/courses/${courseId}/publish`,
} as const;
