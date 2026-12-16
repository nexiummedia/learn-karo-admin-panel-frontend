"use client";

import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from "@tanstack/react-query";
import { QUERY_CONFIG } from "@/lib/constants";
import { categoryApi } from "./category.api";
import type {
  CategoryApiItem,
  CategoryListResponse,
  CreateCategoryPayload,
} from "../types/category.types";

/**
 * Hierarchical React Query Cache Keys for Categories.
 */
export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
};

export interface UseCategoriesOptions extends Omit<
  UseQueryOptions<CategoryListResponse, Error>,
  "queryKey" | "queryFn"
> {
  enabled?: boolean;
}

/**
 * Query hook to fetch categories from GET /api/categories.
 */
export function useCategories(options?: UseCategoriesOptions) {
  return useQuery<CategoryListResponse, Error>({
    queryKey: categoryKeys.lists(),
    queryFn: () => categoryApi.listCategories(),
    staleTime: QUERY_CONFIG.DEFAULT_STALE_TIME,
    gcTime: QUERY_CONFIG.DEFAULT_GC_TIME,
    ...options,
  });
}

/**
 * Mutation hook to create a new category via POST /api/categories.
 */
export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation<CategoryApiItem, Error, CreateCategoryPayload>({
    mutationFn: (payload) => categoryApi.createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
    },
  });
}
