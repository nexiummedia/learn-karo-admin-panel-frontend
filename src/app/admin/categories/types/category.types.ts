export interface CategoryApiItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export type CategoryListResponse =
  | CategoryApiItem[]
  | {
      items?: CategoryApiItem[];
      categories?: CategoryApiItem[];
      data?: CategoryApiItem[];
      total?: number;
    };

export interface CreateCategoryPayload {
  name: string;
  slug: string;
  description?: string | null;
  icon_url?: string | null;
  parent_id?: string | null;
  sort_order: number;
}

export type CategoryViewModel = {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconUrl: string | null;
  parentId: string | null;
  parentName: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  [key: string]: unknown;
};
