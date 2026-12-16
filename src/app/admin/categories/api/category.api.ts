import { api, CATEGORY_ENDPOINTS } from "@/services/api";
import type {
  CategoryApiItem,
  CategoryListResponse,
  CreateCategoryPayload,
} from "../types/category.types";

/**
 * Category Module API Client
 *
 * All requests automatically include `Authorization: Bearer <access_token>`
 * via the global `ApiClient` interceptor configuration.
 */
export const categoryApi = {
  /**
   * GET /api/categories — Fetch list of categories.
   */
  async listCategories(): Promise<CategoryListResponse> {
    return api.get<CategoryListResponse>(CATEGORY_ENDPOINTS.LIST);
  },

  /**
   * POST /api/categories — Create a new category.
   */
  async createCategory(payload: CreateCategoryPayload): Promise<CategoryApiItem> {
    return api.post<CategoryApiItem, CreateCategoryPayload>(CATEGORY_ENDPOINTS.CREATE, payload);
  },
};
