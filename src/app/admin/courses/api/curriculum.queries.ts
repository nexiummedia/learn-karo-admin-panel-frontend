"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_CONFIG } from "@/lib/constants";
import { curriculumApi } from "./curriculum.api";
import { courseKeys } from "./course.queries";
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
 * Hierarchical React Query Cache Keys for Course Curriculum (Sections & Lessons).
 */
export const curriculumKeys = {
  sections: (courseId: string) => [...courseKeys.detail(courseId), "sections"] as const,
  videoStatus: (courseId: string, sectionId: string, lessonId: string) =>
    [...curriculumKeys.sections(courseId), sectionId, "lessons", lessonId, "video-status"] as const,
  stream: (courseId: string, sectionId: string, lessonId: string) =>
    [...curriculumKeys.sections(courseId), sectionId, "lessons", lessonId, "stream"] as const,
};

export function useCourseSections(courseId: string, enabled = true) {
  return useQuery<SectionListResponse, Error>({
    queryKey: curriculumKeys.sections(courseId),
    queryFn: () => curriculumApi.listSections(courseId),
    staleTime: QUERY_CONFIG.DEFAULT_STALE_TIME,
    gcTime: QUERY_CONFIG.DEFAULT_GC_TIME,
    enabled: Boolean(courseId) && enabled,
  });
}

export function useCreateSection(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation<SectionApiItem, Error, CreateSectionPayload>({
    mutationFn: (payload) => curriculumApi.createSection(courseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.sections(courseId) });
      queryClient.invalidateQueries({ queryKey: courseKeys.detail(courseId) });
    },
  });
}

export function useUpdateSection(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation<SectionApiItem, Error, { sectionId: string; payload: UpdateSectionPayload }>({
    mutationFn: ({ sectionId, payload }) =>
      curriculumApi.updateSection(courseId, sectionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.sections(courseId) });
    },
  });
}

export function useDeleteSection(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (sectionId) => curriculumApi.deleteSection(courseId, sectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.sections(courseId) });
      queryClient.invalidateQueries({ queryKey: courseKeys.detail(courseId) });
    },
  });
}

export function useCreateLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation<LessonApiItem, Error, { sectionId: string; payload: CreateLessonPayload }>({
    mutationFn: ({ sectionId, payload }) =>
      curriculumApi.createLesson(courseId, sectionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.sections(courseId) });
      queryClient.invalidateQueries({ queryKey: courseKeys.detail(courseId) });
    },
  });
}

export function useUpdateLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation<
    LessonApiItem,
    Error,
    { sectionId: string; lessonId: string; payload: UpdateLessonPayload }
  >({
    mutationFn: ({ sectionId, lessonId, payload }) =>
      curriculumApi.updateLesson(courseId, sectionId, lessonId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.sections(courseId) });
    },
  });
}

export function useDeleteLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { sectionId: string; lessonId: string }>({
    mutationFn: ({ sectionId, lessonId }) =>
      curriculumApi.deleteLesson(courseId, sectionId, lessonId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: curriculumKeys.sections(courseId) });
      queryClient.invalidateQueries({ queryKey: courseKeys.detail(courseId) });
    },
  });
}

export interface UploadLessonVideoInput {
  sectionId: string;
  lessonId: string;
  file: File;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

export function useUploadLessonVideo(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation<VideoUploadAcceptedResponse, Error, UploadLessonVideoInput>({
    mutationFn: ({ sectionId, lessonId, file, onProgress, signal }) =>
      curriculumApi.uploadLessonVideo(courseId, sectionId, lessonId, file, onProgress, signal),
    onSuccess: (data, variables) => {
      queryClient.setQueryData<VideoStatusResponse>(
        curriculumKeys.videoStatus(courseId, variables.sectionId, variables.lessonId),
        {
          lesson_id: data.lesson_id,
          status: data.status,
          updated_at: new Date().toISOString(),
        }
      );
      queryClient.invalidateQueries({ queryKey: curriculumKeys.sections(courseId) });
    },
  });
}

/**
 * Polls Bunny video transcoding status while `uploading` or `processing`.
 * Automatically stops polling once status reaches `ready` or `failed`.
 */
export function useLessonVideoStatus(
  courseId: string,
  sectionId: string,
  lessonId: string,
  options?: { enabled?: boolean; shouldPoll?: boolean }
) {
  return useQuery<VideoStatusResponse, Error>({
    queryKey: curriculumKeys.videoStatus(courseId, sectionId, lessonId),
    queryFn: () => curriculumApi.getLessonVideoStatus(courseId, sectionId, lessonId),
    enabled: Boolean(courseId && sectionId && lessonId) && (options?.enabled ?? true),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === "uploading" || status === "processing") {
        return 4000;
      }
      if (!status && options?.shouldPoll) {
        return 4000;
      }
      return false;
    },
  });
}

export function useLessonStream(
  courseId: string,
  sectionId: string,
  lessonId: string,
  enabled = false
) {
  return useQuery<LessonStreamResponse, Error>({
    queryKey: curriculumKeys.stream(courseId, sectionId, lessonId),
    queryFn: () => curriculumApi.getLessonStream(courseId, sectionId, lessonId),
    enabled: Boolean(courseId && sectionId && lessonId) && enabled,
    staleTime: 60 * 1000,
  });
}
