import { z } from "zod";

export const CATEGORY_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  SLUG_MIN: 2,
  SLUG_MAX: 80,
  DESCRIPTION_MAX: 300,
} as const;

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(
      CATEGORY_LIMITS.NAME_MIN,
      `Category name must be at least ${CATEGORY_LIMITS.NAME_MIN} characters.`
    )
    .max(
      CATEGORY_LIMITS.NAME_MAX,
      `Category name cannot exceed ${CATEGORY_LIMITS.NAME_MAX} characters.`
    ),
  slug: z
    .string()
    .trim()
    .min(CATEGORY_LIMITS.SLUG_MIN, `Slug must be at least ${CATEGORY_LIMITS.SLUG_MIN} characters.`)
    .max(CATEGORY_LIMITS.SLUG_MAX, `Slug cannot exceed ${CATEGORY_LIMITS.SLUG_MAX} characters.`)
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Slug can only contain letters, numbers, hyphens (-), or underscores (_)."
    ),
  description: z
    .string()
    .trim()
    .max(
      CATEGORY_LIMITS.DESCRIPTION_MAX,
      `Description cannot exceed ${CATEGORY_LIMITS.DESCRIPTION_MAX} characters.`
    )
    .optional(),
  icon_url: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^https?:\/\/.+/i.test(val),
      "Icon URL must start with http:// or https://"
    )
    .optional(),
  parent_id: z.string().trim().optional(),
  sort_order: z
    .number({ message: "Sort order must be a valid number." })
    .int("Sort order must be a whole number.")
    .min(0, "Sort order cannot be negative."),
});

export type CreateCategoryFormValues = z.infer<typeof createCategorySchema>;
