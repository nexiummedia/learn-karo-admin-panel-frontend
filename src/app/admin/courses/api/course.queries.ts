"use client";

import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";
import { QUERY_CONFIG } from "@/lib/constants";
import { courseApi } from "./course.api";
import type {
  CourseApiItem,
  CourseListResponse,
  CreateCoursePayload,
  DeleteCourseResponse,
  ListCoursesParams,
  UpdateCoursePayload,
} from "../types/course.types";

/**
 * Hierarchical React Query Cache Keys for Courses.
 */
export const courseKeys = {
  all: ["courses"] as const,
  lists: () => [...courseKeys.all, "list"] as const,
  list: (params?: ListCoursesParams) => [...courseKeys.lists(), params ?? {}] as const,
  details: () => [...courseKeys.all, "detail"] as const,
  detail: (courseId: string) => [...courseKeys.details(), courseId] as const,
};

export interface UseCoursesOptions extends Omit<
  UseQueryOptions<CourseListResponse, Error>,
  "queryKey" | "queryFn"
> {
  enabled?: boolean;
}

export interface UseCourseOptions extends Omit<
  UseQueryOptions<CourseApiItem, Error>,
  "queryKey" | "queryFn"
> {
  enabled?: boolean;
}

/**
 * Query hook to fetch the list of courses.
 */
export function useCourses(params?: ListCoursesParams, options?: UseCoursesOptions) {
  return useQuery<CourseListResponse, Error>({
    queryKey: courseKeys.list(params),
    queryFn: () => courseApi.listCourses(params),
    staleTime: QUERY_CONFIG.DEFAULT_STALE_TIME,
    gcTime: QUERY_CONFIG.DEFAULT_GC_TIME,
    ...options,
  });
}

/**
 * Query hook to fetch a single course by ID.
 */
export function useCourse(courseId: string, options?: UseCourseOptions) {
  return useQuery<CourseApiItem, Error>({
    queryKey: courseKeys.detail(courseId),
    queryFn: () => courseApi.getCourse(courseId),
    staleTime: QUERY_CONFIG.DEFAULT_STALE_TIME,
    gcTime: QUERY_CONFIG.DEFAULT_GC_TIME,
    enabled: Boolean(courseId) && (options?.enabled ?? true),
    ...options,
  });
}

/**
 * Mutation hook to create a new course.
 */
export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation<CourseApiItem, Error, CreateCoursePayload>({
    mutationFn: (payload) => courseApi.createCourse(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
    },
  });
}

/**
 * Mutation hook to update an existing course via PATCH.
 */
export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation<CourseApiItem, Error, { courseId: string; payload: UpdateCoursePayload }>({
    mutationFn: ({ courseId, payload }) => courseApi.updateCourse(courseId, payload),
    onSuccess: (updatedCourse, variables) => {
      queryClient.setQueryData(courseKeys.detail(variables.courseId), updatedCourse);
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
    },
  });
}

/**
 * Mutation hook to delete a course.
 */
export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation<DeleteCourseResponse, Error, string>({
    mutationFn: (courseId) => courseApi.deleteCourse(courseId),
    onSuccess: (_, courseId) => {
      queryClient.removeQueries({ queryKey: courseKeys.detail(courseId) });
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
    },
  });
}

/**
 * Mutation hook to publish a course.
 */
export function usePublishCourse() {
  const queryClient = useQueryClient();

  return useMutation<CourseApiItem, Error, string>({
    mutationFn: (courseId) => courseApi.publishCourse(courseId),
    onSuccess: (publishedCourse, courseId) => {
      queryClient.setQueryData(courseKeys.detail(courseId), publishedCourse);
      queryClient.invalidateQueries({ queryKey: courseKeys.lists() });
    },
  });
}
