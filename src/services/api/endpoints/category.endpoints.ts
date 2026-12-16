/**
 * Category Module API Endpoints
 *
 * Centralized endpoint definitions for the Category management module.
 * Relative paths resolved against `NEXT_PUBLIC_API_URL` (e.g. https://learn-kro-backend.vercel.app/api).
 */
export const CATEGORY_ENDPOINTS = {
  LIST: "/categories",
  CREATE: "/categories",
} as const;
