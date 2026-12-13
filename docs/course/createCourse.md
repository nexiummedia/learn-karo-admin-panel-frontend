# Create Course Wizard

- **Route**: `/admin/courses/create`
- **Access / Layout**: Rendered inside `AdminLayout` (`src/app/admin/layout.tsx`). While on `/admin/courses/create`, the sidebar **Courses** item (`/admin/courses`) remains highlighted active via `pathname.startsWith(item.href)`.
- **Navigation**:
  - Entered from `/admin/courses` via the **Create Course** button.
  - Header includes an embedded back button (`<Link href="/admin/courses">`) and clickable progress step indicators.

---

## Folder & File Structure

All course-specific logic, schemas, types, constants, and utilities are co-located inside `src/app/admin/courses/`:

| File                                                  | Responsibility                                                                                                                                                                                   |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/app/admin/courses/create/page.tsx`               | `CreateCoursePage` client component implementing the 3-step course creation wizard.                                                                                                              |
| `src/app/admin/courses/constants/course.constants.ts` | Character/length limits (`COURSE_LIMITS`), category list (`COURSE_CATEGORIES`), limited access durations (`ACCESS_DURATION_OPTIONS`), and blank initial defaults (`DEFAULT_COURSE_FORM_VALUES`). |
| `src/app/admin/courses/schemas/course.schema.ts`      | Zod validation schemas (`step1Schema`, `step2Schema`, `courseSchema`) and inferred form types.                                                                                                   |
| `src/app/admin/courses/types/course.types.ts`         | Domain types (`PricingType`, `AccessType`, `PublishStatus`, `CreateCourseFormState`, etc.).                                                                                                      |
| `src/app/admin/courses/utils/course.utils.ts`         | Helpers including `calculateDiscountPercentage`, `getAccessDurationLabel`, `formatCurrency`, `formatPriceDisplay`, and `isValidUrl`.                                                             |
| `src/components/ui/RichTextEditor.tsx`                | SSR-safe Next.js `dynamic(..., { ssr: false })` wrapper around the rich text editor.                                                                                                             |
| `src/components/ui/RichTextEditorInner.tsx`           | TipTap-powered rich text editor used for the course description.                                                                                                                                 |

Barrel `index.ts` files exist in `constants/`, `schemas/`, `types/`, and `utils/` under `src/app/admin/courses/`.

---

## 3-Step Wizard Flow & Fields

Action buttons (**Previous Step**, **Save Draft / Save as Draft**, **Next Step**, **Publish Course / Save Draft**) sit inline directly below the active step card (no fixed bottom bar).

### Step 1 — Page Details (`currentStep === 1`)

- **Course Title** (`courseTitle`): Text input with live counter (`COURSE_LIMITS.TITLE_MAX = 75`).
- **Course Subheading / Tagline** (`courseSubheading`): Text input with live counter (`COURSE_LIMITS.SUBHEADING_MAX = 140`).
- **Cover Image** (`coverImage`): Click-to-upload image picker (`accept="image/*"`), currently previewed locally via `URL.createObjectURL(file)`.
- **Video Link** (`videoLink`): Optional preview video URL input (supports Bunny.net, YouTube, Vimeo, etc.) with an inline **Add** button.
- **Detailed Description (Rich Text)** (`description`): Interactive `RichTextEditor` (TipTap) supporting:
  - Bold, Italic, Underline, Strikethrough
  - Headings (`H1`, `H2`, `H3`)
  - Bullet lists, Ordered lists, Blockquote, Code block
  - Inline link modal (`Add Link` / `Remove Link`)
  - Undo / Redo history
- **Course Category** (`category`): `Select` populated from `COURSE_CATEGORIES` (`Web Development`, `Artificial Intelligence`, `Backend & Systems`, `Design`, `Mobile Development`, `DevOps & Cloud`).

### Step 2 — Pricing & Access (`currentStep === 2`)

- **Course Pricing Type** (`pricingType`): Toggle cards for `"paid"` or `"free"`.
- **Paid Pricing Fields** (shown only when `pricingType === "paid"`):
  - **Actual Price (MRP) in INR** (`actualPrice`)
  - **Discounted Selling Price in INR** (`discountPrice`)
  - Live discount badge (`{discountPercentage}% OFF`) computed via `calculateDiscountPercentage` and live student price preview (`₹{actualPrice}` strikethrough + `₹{discountPrice}`).
- **Access Validity** (`accessType`): Toggle cards for `"lifetime"` or `"limited"`.
- **Validity Period** (`accessDurationDays`, shown only when `accessType === "limited"`): `Select` populated from `ACCESS_DURATION_OPTIONS` (`30`, `90`, `180`, `365`, `730` days) with description formatted via `getAccessDurationLabel`.

### Step 3 — Review & Publish (`currentStep === 3`)

- **Initial Visibility** (`publishStatus`): Selector cards for `"published"` (**Publish Immediately** / `Live` badge) or `"draft"` (**Save as Draft** / `Draft` badge).
- **Course Summary Preview**: Live preview card showing cover image (or placeholder), category, status badge, title, subheading, stripped plain-text description snippet (`line-clamp-2`), price summary, and access validity.

---

## Validation Rules (`course.schema.ts`)

### `COURSE_LIMITS`

- `TITLE_MIN`: `5`, `TITLE_MAX`: `75`
- `SUBHEADING_MIN`: `10`, `SUBHEADING_MAX`: `140`
- `DESCRIPTION_MIN`: `20`

### `step1Schema`

- `courseTitle`: Trimmed string, 5–75 chars.
- `courseSubheading`: Trimmed string, 10–140 chars.
- `coverImage`: `z.string().nullable().optional()`.
- `videoLink`: Optional trimmed string; when provided must match `/^https?:\/\/.+/i`.
- `description`: Strips HTML tags (`val.replace(/<[^>]*>/g, "").trim()`) and enforces minimum 20 plain-text characters so empty TipTap markup cannot bypass validation.
- `category`: Non-empty string (`min(1)`).

### `step2Schema`

- `pricingType`: `"free" | "paid"`.
- `actualPrice` & `discountPrice`: When `pricingType === "paid"`, both must parse to numbers `> 0`, and `discountPrice` must be `<= actualPrice`.
- `accessType`: `"lifetime" | "limited"`.
- `accessDurationDays`: String duration value.

### `courseSchema`

- Merges `step1Schema` with pricing, access, and `publishStatus` (`"draft" | "published"`) for full payload shape.

---

## Current Status & Planned Next Steps

- **Submission Behavior**: Currently simulated locally in `handleSubmit` (`setTimeout` 600ms submitting state -> success banner -> redirect to `/admin/courses` after 1200ms). Not yet connected to a backend REST/API endpoint.
- **Media Upload**: Cover image uses local browser `URL.createObjectURL(file)`; production upload (e.g., S3/presigned URL) is pending.
- **Curriculum & Bunny.net Video Integration**: Chapter/lesson creation and direct Bunny.net video asset upload/linking are deferred to a subsequent step/module.
- **Validation UX Note**: Submitting from Step 1 or Step 2 via the **Save Draft** button validates both Step 1 and Step 2 schemas in `handleSubmit` before saving.
