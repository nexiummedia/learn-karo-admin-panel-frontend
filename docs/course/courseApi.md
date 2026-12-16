# Course API Module (`courses/api`)

- **Location**: `src/app/admin/courses/api/`
- **Endpoints File**: `src/services/api/endpoints/course.endpoints.ts` (`COURSE_ENDPOINTS`)
- **HTTP Client**: Uses global `api` (`src/services/api/client.ts`), which automatically attaches `Authorization: Bearer <access_token>` from `useAuthStore` and refreshes tokens on `401`.

---

## Folder & File Structure

| File                                             | Responsibility                                                                                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/services/api/endpoints/course.endpoints.ts` | Centralized `COURSE_ENDPOINTS` constants for all 6 Course backend routes.                                                                                                 |
| `src/app/admin/courses/types/course.types.ts`    | API request/response TypeScript types (`ListCoursesParams`, `CourseApiItem`, `CourseListResponse`, `CreateCoursePayload`, `UpdateCoursePayload`, `DeleteCourseResponse`). |
| `src/app/admin/courses/api/course.api.ts`        | `courseApi` methods wrapping `GET`, `POST`, `PATCH`, and `DELETE` calls.                                                                                                  |
| `src/app/admin/courses/api/course.queries.ts`    | TanStack React Query cache keys (`courseKeys`) and hooks (`useCourses`, `useCourse`, `useCreateCourse`, `useUpdateCourse`, `useDeleteCourse`, `usePublishCourse`).        |
| `src/app/admin/courses/api/index.ts`             | Barrel export for `courseApi`, `courseKeys`, and React Query hooks.                                                                                                       |

---

## Available Endpoints & Methods

| Action         | HTTP Method & Path                      | Endpoint Key                         | Service Method                              | React Query Hook                |
| -------------- | --------------------------------------- | ------------------------------------ | ------------------------------------------- | ------------------------------- |
| List Courses   | `GET /api/courses/`                     | `COURSE_ENDPOINTS.LIST`              | `courseApi.listCourses(params?)`            | `useCourses(params?, options?)` |
| Create Course  | `POST /api/courses/`                    | `COURSE_ENDPOINTS.CREATE`            | `courseApi.createCourse(payload)`           | `useCreateCourse()`             |
| Get Course     | `GET /api/courses/{course_id}`          | `COURSE_ENDPOINTS.DETAIL(courseId)`  | `courseApi.getCourse(courseId)`             | `useCourse(courseId, options?)` |
| Update Course  | `PATCH /api/courses/{course_id}`        | `COURSE_ENDPOINTS.UPDATE(courseId)`  | `courseApi.updateCourse(courseId, payload)` | `useUpdateCourse()`             |
| Delete Course  | `DELETE /api/courses/{course_id}`       | `COURSE_ENDPOINTS.DELETE(courseId)`  | `courseApi.deleteCourse(courseId)`          | `useDeleteCourse()`             |
| Publish Course | `POST /api/courses/{course_id}/publish` | `COURSE_ENDPOINTS.PUBLISH(courseId)` | `courseApi.publishCourse(courseId)`         | `usePublishCourse()`            |

---

## Integration Status & Next Steps

- **API Layer Ready**: Service methods and React Query hooks are implemented and typed inside `src/app/admin/courses/api/`.
- **Wired on `/admin/courses`**: `useCourses`, `usePublishCourse`, and `useDeleteCourse` are live in `src/app/admin/courses/page.tsx`.
- **Wired on `/admin/courses/create`**: `useCreateCourse` and `useCategories` (`GET /api/categories`) are live in `src/app/admin/courses/create/page.tsx`.
- **Wired on `/admin/courses/[courseId]`**: `useCourse`, `usePublishCourse`, and `useDeleteCourse` are live in `src/app/admin/courses/components/CourseDetailClient.tsx`.
- **Pending UI Wiring**: Course edit UI (`PATCH /api/courses/{course_id}`) is pending.
