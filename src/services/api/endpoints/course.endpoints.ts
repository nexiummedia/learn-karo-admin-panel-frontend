/**
 * Course Module API Endpoints
 *
 * Centralized endpoint definitions for the Course management module.
 */
export const COURSE_ENDPOINTS = {
  LIST: "/courses",
  CREATE: "/courses",
  DETAIL: (id: string) => `/courses/${id}`,
  UPDATE: (id: string) => `/courses/${id}`,
  DELETE: (id: string) => `/courses/${id}`,
} as const;
