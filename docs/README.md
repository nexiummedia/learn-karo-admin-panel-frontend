# Project Feature Documentation (`docs/`)

This directory contains feature-wise and module-wise technical documentation for **Learn Karo Admin Panel Frontend**.

## Documentation Convention

- **Feature / Folder Structure**: Group markdown files by domain or feature folder under `docs/` (for example, `docs/course/createCourse.md`).
- **Continuous Updates**: Every time a new feature is created or an existing feature is updated (fields, Zod schemas, routes, utilities, UI components, or API integration), the corresponding document in `docs/` must be created or updated in the same change.
- **Developer & Agent Source of Truth**: Keep file paths, symbol names, validation limits, and API/mock status accurate to the current codebase.

---

## Feature Index

### Shared UI Design System (`src/components/ui/`)

- [Reusable UI Components (`ui.md`)](./components/ui.md) — `Button`, `Card`, `SearchInput`, `Select`, `MultiSelect`, `DataTable`, `Table`, `Modal`, `RichTextEditor`

### Authentication & API Infrastructure (`src/features/auth/`, `src/services/api/`)

- [OTP Login, Session & Token Management (`login.md`)](./auth/login.md) — `/` & `AUTH_ENDPOINTS` (`src/services/api/endpoints/auth.endpoints.ts`)

### Course Module (`src/app/admin/courses/`)

- [Course API Client & Query Hooks (`courseApi.md`)](./course/courseApi.md) — `src/app/admin/courses/api/` & `COURSE_ENDPOINTS` (`src/services/api/endpoints/course.endpoints.ts`)
- [Course Catalog & Management (`coursesList.md`)](./course/coursesList.md) — `/admin/courses`
- [Course Details View (`courseDetails.md`)](./course/courseDetails.md) — `/admin/courses/[courseId]`
- [Course Curriculum & Lessons (`curriculumLessons.md`)](./course/curriculumLessons.md) — Sections, lessons, Bunny video upload & streaming on `/admin/courses/[courseId]`
- [Create Course Wizard (`createCourse.md`)](./course/createCourse.md) — `/admin/courses/create`

### Category Module (`src/app/admin/categories/`)

- [Category Management (`categories.md`)](./category/categories.md) — `/admin/categories` & `CATEGORY_ENDPOINTS` (`src/services/api/endpoints/category.endpoints.ts`)
