import { api, COURSE_ENDPOINTS } from "@/services/api";
import type {
  CourseApiItem,
  CourseListResponse,
  CreateCoursePayload,
  DeleteCourseResponse,
  ListCoursesParams,
  UpdateCoursePayload,
} from "../types/course.types";

/**
 * Course Module API Client
 *
 * All requests automatically include `Authorization: Bearer <access_token>`
 * via the global `ApiClient` interceptor configuration.
 */
export const courseApi = {
  /**
   * GET /api/courses/ — Fetch paginated/filtered list of courses.
   */
  async listCourses(params?: ListCoursesParams): Promise<CourseListResponse> {
    return api.get<CourseListResponse>(COURSE_ENDPOINTS.LIST, { params });
  },

  /**
   * POST /api/courses/ — Create a new course.
   */
  async createCourse(payload: CreateCoursePayload): Promise<CourseApiItem> {
    return api.post<CourseApiItem, CreateCoursePayload>(COURSE_ENDPOINTS.CREATE, payload);
  },

  /**
   * GET /api/courses/{course_id} — Fetch single course details by ID.
   */
  async getCourse(courseId: string): Promise<CourseApiItem> {
    return api.get<CourseApiItem>(COURSE_ENDPOINTS.DETAIL(courseId));
  },

  /**
   * PATCH /api/courses/{course_id} — Partially update an existing course.
   */
  async updateCourse(courseId: string, payload: UpdateCoursePayload): Promise<CourseApiItem> {
    return api.patch<CourseApiItem, UpdateCoursePayload>(
      COURSE_ENDPOINTS.UPDATE(courseId),
      payload
    );
  },

  /**
   * DELETE /api/courses/{course_id} — Delete a course by ID.
   */
  async deleteCourse(courseId: string): Promise<DeleteCourseResponse> {
    return api.delete<DeleteCourseResponse>(COURSE_ENDPOINTS.DELETE(courseId));
  },

  /**
   * POST /api/courses/{course_id}/publish — Publish a draft course.
   */
  async publishCourse(courseId: string): Promise<CourseApiItem> {
    return api.post<CourseApiItem>(COURSE_ENDPOINTS.PUBLISH(courseId));
  },
};
