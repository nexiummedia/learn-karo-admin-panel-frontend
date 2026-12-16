# Course Curriculum (Sections, Lessons & Video Uploads)

- **Route**: `/admin/courses/[courseId]` (rendered directly below the Cover Image card inside `CourseDetailClient`)
- **Purpose**: Manage course sections (chapters), create and edit lessons across 5 content types (`video`, `article`, `quiz`, `assignment`, `live_session`), upload lesson videos directly to Bunny.net with live `%` progress, poll transcoding status, and preview video streams.

---

## Folder & File Structure

| File                                                    | Responsibility                                                                                                                                                                                                                                        |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/services/api/client.ts`                            | Added `api.upload()` using `XMLHttpRequest` (`onUploadProgress`, `AbortSignal`, 401 token refresh) for multipart video uploads.                                                                                                                       |
| `src/services/api/endpoints/course.endpoints.ts`        | Added `SECTIONS`, `SECTION_DETAIL`, `LESSONS`, `LESSON_DETAIL`, `LESSON_VIDEO`, `LESSON_VIDEO_STATUS`, and `LESSON_STREAM` under `COURSE_ENDPOINTS`.                                                                                                  |
| `src/app/admin/courses/api/curriculum.api.ts`           | `curriculumApi` service wrapping all 10 frontend section/lesson/video endpoints.                                                                                                                                                                      |
| `src/app/admin/courses/api/curriculum.queries.ts`       | `curriculumKeys` and React Query hooks (`useCourseSections`, `useCreateSection`, `useUpdateSection`, `useDeleteSection`, `useCreateLesson`, `useUpdateLesson`, `useDeleteLesson`, `useUploadLessonVideo`, `useLessonVideoStatus`, `useLessonStream`). |
| `src/app/admin/courses/components/CourseCurriculum.tsx` | Main collapsible section & lesson list container rendered below the cover image in `CourseDetailClient`.                                                                                                                                              |
| `src/app/admin/courses/components/SectionFormModal.tsx` | Create/Edit Section modal (`title`, `description`, `sort_order`, `is_free`).                                                                                                                                                                          |
| `src/app/admin/courses/components/LessonFormModal.tsx`  | Create/Edit Lesson modal adapting to `video`, `article`, `quiz`, `assignment`, and `live_session`.                                                                                                                                                    |
| `src/app/admin/courses/components/LessonRow.tsx`        | Lesson row displaying type badge, duration, Free Preview badge, live Bunny video status polling, Publish switch, Video/Stream trigger, Edit, and Delete actions.                                                                                      |
| `src/app/admin/courses/components/LessonVideoModal.tsx` | Multipart video file uploader with live `%` progress bar & cancellation, automatic `video/status` polling (`uploading`/`processing` -> `ready`/`failed`), and `stream` player preview.                                                                |
| `src/app/admin/courses/schemas/course.schema.ts`        | Added `sectionSchema` and `lessonSchema`.                                                                                                                                                                                                             |
| `src/app/admin/courses/types/course.types.ts`           | Added section, lesson, video status, and stream types (`NormalizedSection`, `NormalizedLesson`, `LessonType`, `LessonVideoStatus`, etc.).                                                                                                             |
| `src/app/admin/courses/utils/course.utils.ts`           | Added `extractSectionsFromResponse`, `normalizeApiLesson`, `normalizeApiSections`, `formatDurationSeconds`, and `extractStreamUrl`.                                                                                                                   |

---

## UI Flow, Fields & Behavior

1. **Sections**:
   - **Add Section** opens `SectionFormModal` (`title` required 1–200 chars, optional `description`, `sort_order`, `is_free` switch).
   - Sections expand/collapse individually and show section order, lesson count, and free-preview status.
2. **Lessons**:
   - **Add Lesson** on any section opens `LessonFormModal`:
     - `title` (1–255 chars), `type` (`video`, `article`, `quiz`, `assignment`, `live_session`), `sort_order`, `duration_sec`, `is_free_preview`, `is_published`.
     - `video` / `live_session`: `video_url`, `video_key` (`video` only), and `thumbnail_url`.
     - `article` / `assignment` / `quiz` / `live_session`: `<RichTextEditor>` mapped to `content_text`.
     - `quiz`: JSON object editor mapped to `quiz_data`.
   - `LessonRow` provides an inline **Published / Draft** `<Switch>` (`PATCH .../lessons/{lesson_id}`).
3. **Bunny.net Video Upload, Polling & Streaming**:
   - Clicking **Video** / **Stream** on a video or live lesson opens `LessonVideoModal`.
   - Selecting a file and clicking **Upload** sends `POST .../video` (`multipart/form-data` field `file`) via `api.upload()` with a live `%` progress bar and **Cancel** (`AbortController`).
   - While status is `uploading` or `processing`, `useLessonVideoStatus` automatically polls `GET .../video/status` every 4 seconds until `ready` or `failed`.
   - Once `ready` (or when **Load Stream Preview** is clicked), `useLessonStream` fetches `GET .../stream` and embeds an `<iframe>` or `<video>` player.

---

## API Integration Status

- **Wired**: All 10 frontend endpoints (`GET/POST/PATCH/DELETE` sections, `POST/PATCH/DELETE` lessons, `POST .../video`, `GET .../video/status`, `GET .../stream`).
- **Server-only**: `POST /api/videos/bunny/webhook` is invoked by Bunny.net directly to the backend and is not called by the admin frontend.
