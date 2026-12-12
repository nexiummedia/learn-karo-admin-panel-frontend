# Course Catalog & Management

- **Route**: `/admin/courses`
- **File**: `src/app/admin/courses/page.tsx`
- **Layout**: Wrapped in `AdminLayout` (`src/app/admin/layout.tsx`).

---

## Folder & File Dependencies

- `src/app/admin/courses/page.tsx` — `CoursesPage` client component.
- `src/app/admin/courses/constants/course.constants.ts` — Imports `INITIAL_COURSES` and `COURSE_CATEGORIES`.
- `src/app/admin/courses/types/course.types.ts` — Imports `Course` type.
- Shared UI components: `Button`, `SearchInput`, `Select`, `Badge` from `@/components/ui/*`.

---

## Features Implemented

1. **Header & Primary CTA**:
   - Displays **Course Management** title and **Create Course** button linking to `/admin/courses/create`.
2. **Search & Category Filtering**:
   - `SearchInput` filters courses client-side by `title` or `instructor` (case-insensitive).
   - `Select` filters by `All Categories` or any category from `COURSE_CATEGORIES`.
3. **Course Cards Grid**:
   - Responsive grid (`1 / 2 / 3` columns) rendering each `Course` with:
     - Category pill and `Badge` for `status` (`Published` -> `success`, otherwise `warning`).
     - Course `title`, `instructor`, and optional `tags`.
     - Footer displaying `price`, `studentsCount`, and `lessonsCount`.

---

## Current Status & Planned Next Steps

- Uses local component state seeded with mock `INITIAL_COURSES` (4 sample courses).
- Pending backend API integration (list fetch, pagination, edit/archive actions, and linking newly created courses from `/admin/courses/create`).
