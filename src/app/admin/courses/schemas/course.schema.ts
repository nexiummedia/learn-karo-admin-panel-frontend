import { z } from "zod";
import { COURSE_LIMITS } from "../constants/course.constants";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    "Please enter a valid URL starting with http:// or https://"
  );

export const step1Schema = z.object({
  title: z
    .string()
    .trim()
    .min(
      COURSE_LIMITS.TITLE_MIN,
      `Course title must be at least ${COURSE_LIMITS.TITLE_MIN} characters.`
    )
    .max(
      COURSE_LIMITS.TITLE_MAX,
      `Course title cannot exceed ${COURSE_LIMITS.TITLE_MAX} characters.`
    ),
  short_description: z
    .string()
    .trim()
    .min(
      COURSE_LIMITS.SHORT_DESCRIPTION_MIN,
      `Short description must be at least ${COURSE_LIMITS.SHORT_DESCRIPTION_MIN} characters.`
    )
    .max(
      COURSE_LIMITS.SHORT_DESCRIPTION_MAX,
      `Short description cannot exceed ${COURSE_LIMITS.SHORT_DESCRIPTION_MAX} characters.`
    ),
  category_id: z.string().trim().min(1, "Please select a category."),
  language: z.string().trim().min(1, "Please select a language."),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  description: z
    .string()
    .trim()
    .refine((val) => {
      const plainText = val.replace(/<[^>]*>/g, "").trim();
      return plainText.length >= COURSE_LIMITS.DESCRIPTION_MIN;
    }, `Description must be at least ${COURSE_LIMITS.DESCRIPTION_MIN} characters.`),
});

export const step2Schema = z
  .object({
    thumbnail_url: optionalUrlSchema.optional(),
    preview_video_url: optionalUrlSchema.optional(),
    is_free: z.boolean(),
    currency: z.string().trim().min(1, "Please select a currency."),
    price: z.string().optional(),
    discounted_price: z.string().optional(),
  })
  .refine(
    (data) => {
      if (!data.is_free) {
        const val = Number(data.price);
        return !isNaN(val) && val > 0;
      }
      return true;
    },
    {
      message: "Please enter a valid price greater than 0.",
      path: ["price"],
    }
  )
  .refine(
    (data) => {
      if (!data.is_free) {
        if (!data.discounted_price || data.discounted_price.trim() === "") return true;
        const val = Number(data.discounted_price);
        return !isNaN(val) && val >= 0;
      }
      return true;
    },
    {
      message: "Discount amount must be a valid non-negative number.",
      path: ["discounted_price"],
    }
  )
  .refine(
    (data) => {
      if (!data.is_free && data.discounted_price && data.discounted_price.trim() !== "") {
        const actual = Number(data.price);
        const discount = Number(data.discounted_price);
        return discount <= actual;
      }
      return true;
    },
    {
      message: "Discount amount cannot exceed the actual price.",
      path: ["discounted_price"],
    }
  );

export const courseSchema = step1Schema.merge(
  z.object({
    thumbnail_url: optionalUrlSchema.optional(),
    preview_video_url: optionalUrlSchema.optional(),
    is_free: z.boolean(),
    currency: z.string().trim().min(1),
    price: z.string().optional(),
    discounted_price: z.string().optional(),
  })
);

export type Step1FormData = z.infer<typeof step1Schema>;
export type Step2FormData = z.infer<typeof step2Schema>;
export type CourseFormData = z.infer<typeof courseSchema>;

export const sectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Section title is required.")
    .max(200, "Section title cannot exceed 200 characters."),
  description: z.string().trim().optional(),
  sort_order: z.coerce
    .number()
    .int("Order must be a whole number.")
    .min(-32768)
    .max(32767)
    .default(0),
  is_free: z.boolean().default(false),
});

export const lessonSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Lesson title is required.")
    .max(255, "Lesson title cannot exceed 255 characters."),
  type: z.enum(["video", "article", "quiz", "assignment", "live_session"]),
  sort_order: z.coerce
    .number()
    .int("Order must be a whole number.")
    .min(-32768)
    .max(32767)
    .default(0),
  duration_sec: z.coerce
    .number()
    .int("Duration must be a whole number.")
    .min(0, "Duration cannot be negative.")
    .default(0),
  content_text: z.string().optional(),
  video_url: optionalUrlSchema.optional(),
  video_key: z.string().trim().optional(),
  thumbnail_url: optionalUrlSchema.optional(),
  is_free_preview: z.boolean().default(false),
  is_published: z.boolean().default(false),
  quiz_data_json: z
    .string()
    .trim()
    .optional()
    .refine((val) => {
      if (!val) return true;
      try {
        const parsed = JSON.parse(val);
        return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
      } catch {
        return false;
      }
    }, 'Quiz data must be valid JSON object (e.g. {"questions": []}).'),
});

export type SectionFormData = z.infer<typeof sectionSchema>;
export type LessonFormData = z.infer<typeof lessonSchema>;
