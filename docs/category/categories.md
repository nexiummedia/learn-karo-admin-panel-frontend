# Category Management

- **Route**: `/admin/categories`
- **Navigation**: Sidebar **Categories** item (`src/components/shared/Sidebar.tsx`).
- **Layout**: Wrapped in `AdminLayout` (`src/app/admin/layout.tsx`).

---

## Folder & File Structure

| File                                                          | Responsibility                                                                                           |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `src/services/api/endpoints/category.endpoints.ts`            | Centralized `CATEGORY_ENDPOINTS` (`LIST: "/categories"`, `CREATE: "/categories"`).                       |
| `src/app/admin/categories/page.tsx`                           | `CategoriesPage` listing, filtering, metrics, and create trigger.                                        |
| `src/app/admin/categories/components/CreateCategoryModal.tsx` | Modal form for `POST /api/categories` with Zod validation and auto-slug generation.                      |
| `src/app/admin/categories/api/category.api.ts`                | `categoryApi.listCategories()` & `categoryApi.createCategory(payload)`.                                  |
| `src/app/admin/categories/api/category.queries.ts`            | `categoryKeys`, `useCategories()`, and `useCreateCategory()`.                                            |
| `src/app/admin/categories/schemas/category.schema.ts`         | `createCategorySchema` & `CATEGORY_LIMITS`.                                                              |
| `src/app/admin/categories/types/category.types.ts`            | `CategoryApiItem`, `CategoryListResponse`, `CreateCategoryPayload`, `CategoryViewModel`.                 |
| `src/app/admin/categories/utils/category.utils.ts`            | `slugifyCategoryName`, `formatCategoryDate`, `extractCategoriesFromResponse`, `buildCategoryViewModels`. |

---

## UI Flow, Fields & Behavior

1. **Header & Metrics Strip**:
   - Displays total category count pill, **Refresh** `<Button>`, and **Create Category** `<Button>`.
   - 4 live KPI `<Card>` tiles: **Total Categories**, **Active**, **Top-Level**, and **Subcategories**.
2. **Search & Filtering**:
   - Debounced `<SearchInput>` (250ms) matching `name`, `slug`, and `description`.
   - Status segmented tabs (`All`, `Active`, `Inactive`) and hierarchy `<Select>` (`All Levels`, `Top-Level Only`, `Subcategories Only`).
3. **Categories Table (`DataTable<CategoryViewModel>`)**:
   - Columns: **Category** (icon/fallback + name + description), **Slug**, **Hierarchy** (`parentName` or `Top-Level`), **Order** (`sort_order`), **Status** (`Active` / `Inactive` `<Badge>`), and **Created** (`created_at`).
4. **Create Category Modal (`CreateCategoryModal`)**:
   - Fields: `name` (auto-generates `slug` until manually edited), `slug`, `description`, `icon_url`, `parent_id` (populated from `GET /api/categories`), and `sort_order`.
   - Submits `POST /api/categories` and invalidates `categoryKeys.lists()`.

---

## Validation (`category.schema.ts`)

- `name`: Trimmed string, 2–80 chars.
- `slug`: Trimmed string, 2–80 chars, `/^[a-zA-Z0-9_-]+$/`.
- `description`: Optional trimmed string, max 300 chars.
- `icon_url`: Optional trimmed string; if provided must start with `http://` or `https://`.
- `parent_id`: Optional category UUID (`""` maps to `null` in payload).
- `sort_order`: Integer `>= 0`.

---

## API Integration Status

- **Wired**: `GET /api/categories` and `POST /api/categories` against `NEXT_PUBLIC_API_URL`.
- **Pending**: Edit category (`PATCH`), delete category (`DELETE`), and dynamic category dropdown loading inside `/admin/courses/create`.
