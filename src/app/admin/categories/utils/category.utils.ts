import type {
  CategoryApiItem,
  CategoryListResponse,
  CategoryViewModel,
} from "../types/category.types";

/**
 * Generates a URL-safe slug from a category display name.
 */
export function slugifyCategoryName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Formats an ISO timestamp string into a concise readable date.
 */
export function formatCategoryDate(isoDate?: string | null): string {
  if (!isoDate) return "—";
  const parsed = new Date(isoDate);
  if (isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

/**
 * Extracts raw category array from varying list response shapes.
 */
export function extractCategoriesFromResponse(
  response?: CategoryListResponse | null
): CategoryApiItem[] {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.categories)) return response.categories;
  if (Array.isArray(response.data)) return response.data;
  return [];
}

/**
 * Normalizes backend categories and resolves parent category display names.
 */
export function buildCategoryViewModels(items: CategoryApiItem[]): CategoryViewModel[] {
  const nameById = new Map<string, string>();
  for (const item of items) {
    nameById.set(item.id, item.name);
  }

  return [...items]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((item) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      description: item.description ?? "",
      iconUrl: item.icon_url ?? null,
      parentId: item.parent_id ?? null,
      parentName: item.parent_id ? (nameById.get(item.parent_id) ?? "Parent") : null,
      sortOrder: typeof item.sort_order === "number" ? item.sort_order : 0,
      isActive: Boolean(item.is_active),
      createdAt: item.created_at ?? "",
    }));
}
