# Course Details Page

- **Route**: `/admin/courses/[courseId]`
- **Files**:
  - `src/app/admin/courses/[courseId]/page.tsx` — Next.js 16 Server Component wrapping `CourseDetailLoader` in `<Suspense fallback={<CourseDetailSkeleton />}>` for instant navigation.
  - `src/app/admin/courses/components/CourseDetailClient.tsx` — Interactive course detail view using `useCourse`, `usePublishCourse`, and `useDeleteCourse`, embedding `<CourseCurriculum />` below the cover image card.
  - `src/app/admin/courses/components/CourseCurriculum.tsx` — Modular curriculum builder (see [`curriculumLessons.md`](./curriculumLessons.md)).
  - `src/app/admin/courses/components/CourseDetailSkeleton.tsx` — Static-shell loading skeleton.

---

## Navigation & Entry Points

- Clicking the cover image, title, or **View** button on `CourseCard` (`/admin/courses` Grid View) redirects to `/admin/courses/[courseId]`.
- Clicking the course title or **View** button in the Table View (`DataTable`) redirects to `/admin/courses/[courseId]`.
- Embedded header back button returns to `/admin/courses`.

---

## Features & UI Behavior

1. **Header Bar**:
   - Back link (`<Button>`), Course Title, Status `Badge`, Category, **Refresh** button, **Publish / Published** `<Switch>` checkbox (disabled & checked once published), and **Delete** trigger.
2. **Course Media, Curriculum & Overview**:
   - 16:9 Cover image (with safe `onError` fallback placeholder) and optional preview `videoLink` external link bar.
   - `<CourseCurriculum courseId={course.id} />` directly below the cover image card for managing sections, lessons, Bunny video uploads (`%` progress + status polling), and stream previews.
   - Subheading and rich-text HTML description sanitized via `sanitizeCourseHtml` in the right column.
3. **Pricing, Access & Metadata Sidebar**:
   - Displays `Free` or discounted selling price (`formatCurrency`), strikethrough MRP, and `% OFF` badge.
   - Displays access validity (`Lifetime Access` vs `getAccessDurationLabel(accessDurationDays)`), Course ID, slug, difficulty, language, instructor, enrolled count, `total_lessons`, `total_duration_sec` (`formatDurationSeconds`), `avg_rating`, `is_featured` badge, `published_at`, and created/updated timestamps.
4. **Loading, Error & Delete Confirmation**:
   - Renders `CourseDetailSkeleton` while hydrating/loading, retry/back card on error, and `<Modal>` confirmation before calling `DELETE /api/courses/{course_id}` and redirecting to `/admin/courses`.

---

## API Integration Status

- **Wired**: `GET /api/courses/{course_id}` (`useCourse`), `POST /api/courses/{course_id}/publish` (`usePublishCourse` — switch is disabled once published), and `DELETE /api/courses/{course_id}` (`useDeleteCourse`).
- **Pending**: Inline/form edit view (`PATCH /api/courses/{course_id}`).
