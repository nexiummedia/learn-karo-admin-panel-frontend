# Course Catalog & Management

- **Route**: `/admin/courses`
- **File**: `src/app/admin/courses/page.tsx`
- **Layout**: Wrapped in `AdminLayout` (`src/app/admin/layout.tsx`).

---

## Folder & File Structure

- `src/app/admin/courses/page.tsx` — `CoursesPage` client component wired to live backend endpoints.
- `src/app/admin/courses/components/CourseCard.tsx` — Minimalist course card with 16:9 cover image/fallback, badges, access metadata, pricing/discount display, and inline **Publish** / **Delete** actions.
- `src/app/admin/courses/components/CourseCardSkeleton.tsx` — Pulse skeleton card shown during initial fetch.
- `src/app/admin/courses/api/` — Uses `useCourses`, `usePublishCourse`, and `useDeleteCourse`.
- `src/app/admin/courses/utils/course.utils.ts` — `extractCoursesFromResponse`, `normalizeApiCourse`, `formatCurrency`, `formatCourseDate`, and `stripHtmlTags`.
- `src/app/admin/courses/constants/course.constants.ts` — `COURSE_CATEGORIES`.
- `src/app/admin/courses/types/course.types.ts` — `NormalizedCourse`, `CourseStatus`.
- Shared UI components: `Button`, `SearchInput`, `Select`, `Badge`, `Modal`, `DataTable` (`@/components/ui/*`).

---

## Features & UI Flow

1. **Header & Live Summary Strip**:
   - Displays total catalog count pill, **Refresh** action (`refetch()`), and prefetched **Create Course** link (`/admin/courses/create`).
   - 4 live summary KPI cards computed from API data: **Total Catalog**, **Published**, **Drafts**, and **Paid Programs**.
2. **Search, Filtering & View Switching**:
   - Debounced `SearchInput` (`useDebounce` 250ms) filtering across title, subheading, category, and instructor.
   - Segmented status filter tabs (`All`, `Published`, `Draft`).
   - Category `Select` merging `COURSE_CATEGORIES` with live categories from backend data.
   - Toggle between **Card Grid View** (`CourseCard`) and **Table View** (`DataTable<NormalizedCourse>` with sorting & pagination).
3. **Navigation & Course Actions (Live API)**:
   - Clicking a `CourseCard` cover image, title, or **View** button (or a table row title / **View** button) redirects to `/admin/courses/[courseId]`.
   - **Publish** (`POST /api/courses/{course_id}/publish` via `usePublishCourse`) on draft courses.
   - **Delete** (`DELETE /api/courses/{course_id}` via `useDeleteCourse`) protected by a confirmation `Modal`.
4. **Loading, Error & Empty States**:
   - Renders 6 `CourseCardSkeleton` cards while loading.
   - Renders actionable error state with backend error message + **Try Again** button on failure.
   - Renders contextual empty states for zero courses or unmatched filters.

---

## API Integration Status

- **Wired**: `GET /api/courses/`, `POST /api/courses/{course_id}/publish`, and `DELETE /api/courses/{course_id}` (gated behind `hasHydrated && isAuthenticated && Boolean(accessToken)`).
- **Pending**: Course edit/detail page navigation (`GET` / `PATCH /api/courses/{course_id}`) and wiring `/admin/courses/create` form submission to `useCreateCourse()`.
