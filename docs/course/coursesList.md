# Course Catalog & Management

- **Route**: `/admin/courses`
- **File**: `src/app/admin/courses/page.tsx`
- **Layout**: Wrapped in `AdminLayout` (`src/app/admin/layout.tsx`).

---

## Folder & File Dependencies

- `src/app/admin/courses/page.tsx` — `CoursesPage` client component.
- `src/app/admin/courses/constants/course.constants.ts` — Imports `COURSE_CATEGORIES`.
- `src/app/admin/courses/types/course.types.ts` — Imports `Course` type.
- Shared UI components: `Button`, `SearchInput`, `Select`, `Badge` from `@/components/ui/*`.

---

## Features Implemented

1. **Header & Primary CTA**:
   - Displays **Course Management** title and **Create Course** button linking to `/admin/courses/create`.
2. **Search & Category Filtering**:
   - `SearchInput` filters courses client-side by `title` or `instructor` (case-insensitive).
   - `Select` filters by `All Categories` or any category from `COURSE_CATEGORIES`.
3. **Empty State & Course Cards Grid**:
   - Renders an explicit empty state card with quick **Create Course** / **Clear filters** actions when `filteredCourses` is empty.
   - Renders a responsive grid (`1 / 2 / 3` columns) for populated `Course` items showing category, `status` badge, title, instructor, optional tags, price, `studentsCount`, and `lessonsCount`.

---

## Current Status & Planned Next Steps

- Dummy mock data (`INITIAL_COURSES`) has been removed; `courses` currently initializes to an empty array `[]`.
- Ready to wire `useCourses()` from `src/app/admin/courses/api/` once backend `GET /api/courses/` response fields are mapped.
