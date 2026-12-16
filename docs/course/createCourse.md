# Create Course Wizard

- **Route**: `/admin/courses/create`
- **Access / Layout**: Rendered inside `AdminLayout` (`src/app/admin/layout.tsx`). While on `/admin/courses/create`, the sidebar **Courses** item (`/admin/courses`) remains highlighted active via `pathname.startsWith(item.href)`.
- **Navigation**:
  - Entered from `/admin/courses` via **Create Course**.
  - Top header card removed in favor of an interactive **MUI `Stepper`** at the top; bottom-left button returns to `/admin/courses` on Step 1.

---

## Folder & File Structure

| File                                                  | Responsibility                                                                                                                                                                  |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/admin/courses/create/page.tsx`               | `CreateCoursePage` client component with MUI `Stepper` and live `POST /api/courses/` wiring.                                                                                    |
| `src/app/admin/courses/constants/course.constants.ts` | Limits (`COURSE_LIMITS`), options (`COURSE_LANGUAGES`, `COURSE_DIFFICULTIES`, `COURSE_CURRENCIES`, `CREATE_COURSE_STEPS`), and initial defaults (`DEFAULT_COURSE_FORM_VALUES`). |
| `src/app/admin/courses/schemas/course.schema.ts`      | Zod schemas (`step1Schema`, `step2Schema`, `courseSchema`).                                                                                                                     |
| `src/app/admin/courses/types/course.types.ts`         | `CreateCoursePayload`, `CreateCourseFormState`, `CourseDifficulty`, `CourseCurrency`, `CourseLanguage`.                                                                         |
| `src/app/admin/courses/utils/course.utils.ts`         | `calculateDiscountPercentage`, `formatCurrency`, `stripHtmlTags`, `isValidUrl`.                                                                                                 |
| `src/app/admin/categories/api/`                       | `useCategories()` query populating live `category_id` options from `GET /api/categories`.                                                                                       |
| `src/components/ui/RichTextEditor.tsx`                | SSR-safe TipTap editor for `description`.                                                                                                                                       |

---

## 3-Step MUI Stepper Flow & API Payload

### Step 1 — Course Details (`activeStep === 0`)

- `title`: `<Input>` with live `0/75` counter.
- `short_description`: `<Input>` with live `0/160` counter.
- `category_id`: `<Select>` dynamically populated from `useCategories()` (`GET /api/categories`), displaying active categories (with inline retry on error or link to `/admin/categories` if empty).
- `language`: `<Select>` (`en`, `hi`, `hinglish`).
- `difficulty`: `<Select>` (`beginner`, `intermediate`, `advanced`).
- `description`: Interactive `<RichTextEditor>` outputting HTML.

### Step 2 — Media & Pricing (`activeStep === 1`)

- `thumbnail_url`: `<Input type="url">` with live 16:9 image preview box.
- `preview_video_url`: `<Input type="url">` (Bunny.net, YouTube, Vimeo, etc.).
- `is_free`: Toggle cards (`Paid Course` -> `false`, `Free Course` -> `true`).
- When `is_free === false`:
  - `currency`: `<Select>` (`INR`, `USD`).
  - `price`: `<Input type="number">` (`> 0`).
  - `discounted_price`: `<Input type="number">` representing the flat **Discount Amount** to subtract from `price` (`>= 0` and `<= price`; defaults to `0` when left blank). Checkout price renders as `price - discounted_price` with live `% OFF` and savings display.

### Step 3 — Review & Create (`activeStep === 2`)

- Live summary preview card showing thumbnail, resolved category name, difficulty & language badges, title, short description, stripped description excerpt, pricing, and preview video indicator.
- Action:
  - **Create Course**: Calls `useCreateCourse()` (`POST /api/courses/`) only (does **not** call publish API here; publishing is done later from course details or courses list).
  - On success, `resetForm()` clears all inputs (including TipTap `<RichTextEditor>` via `clearContent()`), returns the stepper to Step 1 (`activeStep = 0`), and shows a success banner with links to **View Course** and **All Courses**.

---

## Validation Rules (`course.schema.ts`)

- `title`: 5–75 trimmed characters.
- `short_description`: 10–160 trimmed characters.
- `category_id`: Non-empty category UUID string.
- `language` & `difficulty`: Required selections (`difficulty` in `["beginner", "intermediate", "advanced"]`).
- `description`: Strips HTML tags and requires >= 20 plain-text characters.
- `thumbnail_url` & `preview_video_url`: Optional; when present must match `/^https?:\/\/.+/i`.
- `price` & `discounted_price`: When `is_free === false`, `price > 0`, `discounted_price >= 0` (flat discount amount), and `discounted_price <= price`.

---

## API Integration Status

- **Wired**: `GET /api/categories` (category selector) and `POST /api/courses/` (`useCreateCourse`). Publish API is intentionally not called during creation.
- **Pending**: Direct file upload / Bunny.net video upload wizard integration (currently URL-based per backend payload).
