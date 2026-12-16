import { api, COURSE_ENDPOINTS } from "@/services/api";
import type {
  CreateLessonPayload,
  CreateSectionPayload,
  LessonApiItem,
  LessonStreamResponse,
  SectionApiItem,
  SectionListResponse,
  UpdateLessonPayload,
  UpdateSectionPayload,
  VideoStatusResponse,
  VideoUploadAcceptedResponse,
} from "../types/course.types";

/**
 * Course Curriculum API Client (Sections, Lessons & Bunny Video Operations)
 */
export const curriculumApi = {
  async listSections(courseId: string): Promise<SectionListResponse> {
    return api.get<SectionListResponse>(COURSE_ENDPOINTS.SECTIONS(courseId));
  },

  async createSection(courseId: string, payload: CreateSectionPayload): Promise<SectionApiItem> {
    return api.post<SectionApiItem, CreateSectionPayload>(
      COURSE_ENDPOINTS.SECTIONS(courseId),
      payload
    );
  },

  async updateSection(
    courseId: string,
    sectionId: string,
    payload: UpdateSectionPayload
  ): Promise<SectionApiItem> {
    return api.patch<SectionApiItem, UpdateSectionPayload>(
      COURSE_ENDPOINTS.SECTION_DETAIL(courseId, sectionId),
      payload
    );
  },

  async deleteSection(courseId: string, sectionId: string): Promise<void> {
    await api.delete<unknown>(COURSE_ENDPOINTS.SECTION_DETAIL(courseId, sectionId));
  },

  async createLesson(
    courseId: string,
    sectionId: string,
    payload: CreateLessonPayload
  ): Promise<LessonApiItem> {
    return api.post<LessonApiItem, CreateLessonPayload>(
      COURSE_ENDPOINTS.LESSONS(courseId, sectionId),
      payload
    );
  },

  async updateLesson(
    courseId: string,
    sectionId: string,
    lessonId: string,
    payload: UpdateLessonPayload
  ): Promise<LessonApiItem> {
    return api.patch<LessonApiItem, UpdateLessonPayload>(
      COURSE_ENDPOINTS.LESSON_DETAIL(courseId, sectionId, lessonId),
      payload
    );
  },

  async deleteLesson(courseId: string, sectionId: string, lessonId: string): Promise<void> {
    await api.delete<unknown>(COURSE_ENDPOINTS.LESSON_DETAIL(courseId, sectionId, lessonId));
  },

  async uploadLessonVideo(
    courseId: string,
    sectionId: string,
    lessonId: string,
    file: File,
    onUploadProgress?: (progressPercent: number) => void,
    signal?: AbortSignal
  ): Promise<VideoUploadAcceptedResponse> {
    const formData = new FormData();
    formData.append("file", file);

    return api.upload<VideoUploadAcceptedResponse>(
      COURSE_ENDPOINTS.LESSON_VIDEO(courseId, sectionId, lessonId),
      formData,
      {
        onUploadProgress,
        signal,
        timeoutMs: 0,
      }
    );
  },

  async getLessonVideoStatus(
    courseId: string,
    sectionId: string,
    lessonId: string
  ): Promise<VideoStatusResponse> {
    return api.get<VideoStatusResponse>(
      COURSE_ENDPOINTS.LESSON_VIDEO_STATUS(courseId, sectionId, lessonId)
    );
  },

  async getLessonStream(
    courseId: string,
    sectionId: string,
    lessonId: string
  ): Promise<LessonStreamResponse> {
    return api.get<LessonStreamResponse>(
      COURSE_ENDPOINTS.LESSON_STREAM(courseId, sectionId, lessonId)
    );
  },
};
