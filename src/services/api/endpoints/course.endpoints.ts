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

  // Curriculum: Sections & Lessons
  SECTIONS: (courseId: string) => `/courses/${courseId}/sections`,
  SECTION_DETAIL: (courseId: string, sectionId: string) =>
    `/courses/${courseId}/sections/${sectionId}`,
  LESSONS: (courseId: string, sectionId: string) =>
    `/courses/${courseId}/sections/${sectionId}/lessons`,
  LESSON_DETAIL: (courseId: string, sectionId: string, lessonId: string) =>
    `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`,
  LESSON_STREAM: (courseId: string, sectionId: string, lessonId: string) =>
    `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}/stream`,
  LESSON_VIDEO: (courseId: string, sectionId: string, lessonId: string) =>
    `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}/video`,
  LESSON_VIDEO_STATUS: (courseId: string, sectionId: string, lessonId: string) =>
    `/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}/video/status`,
} as const;
