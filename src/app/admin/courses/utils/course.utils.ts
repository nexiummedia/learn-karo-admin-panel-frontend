import { ACCESS_DURATION_OPTIONS } from "../constants/course.constants";
import type {
  AccessType,
  CourseApiItem,
  CourseListResponse,
  CourseStatus,
  NormalizedCourse,
  PricingType,
} from "../types/course.types";

/**
 * Calculates discount percentage given actual price and flat discount amount.
 * Returns 0 if values are invalid or discount amount is <= 0.
 */
export function calculateDiscountPercentage(
  actualPrice: string | number,
  discountAmount: string | number
): number {
  const actual = Number(actualPrice);
  const discount = Number(discountAmount);

  if (isNaN(actual) || isNaN(discount) || actual <= 0 || discount <= 0) {
    return 0;
  }

  const clampedDiscount = Math.min(discount, actual);
  return Math.round((clampedDiscount / actual) * 100);
}

/**
 * Formats a number or numeric string as currency (defaults to INR).
 */
export function formatCurrency(amount: string | number, currency = "INR"): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return currency === "USD" ? "$0" : "₹0";

  return new Intl.NumberFormat(currency === "USD" ? "en-US" : "en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Returns formatted price display depending on pricing type.
 */
export function formatPriceDisplay(
  price: string | number,
  pricingType: PricingType = "paid"
): string {
  if (pricingType === "free") return "Free";
  return formatCurrency(price);
}

/**
 * Retrieves human-readable label for a given access duration in days.
 */
export function getAccessDurationLabel(days: string | number): string {
  const matched = ACCESS_DURATION_OPTIONS.find((opt) => opt.value === String(days));
  return matched ? matched.label : `${days} Days`;
}

/**
 * Checks if a string is a valid HTTP/HTTPS URL.
 */
export function isValidUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  return /^https?:\/\/.+/i.test(url.trim());
}

/**
 * Strips HTML markup to plain text for safe card summary previews.
 */
export function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Sanitizes rich-text HTML by stripping executable tags, inline event handlers, and unsafe URLs.
 */
export function sanitizeCourseHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<(script|style|iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

/**
 * Formats an ISO timestamp string into a concise readable date.
 */
export function formatCourseDate(isoDate?: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (isNaN(parsed.getTime())) return null;

  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && !isNaN(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (!isNaN(parsed)) return parsed;
  }
  return fallback;
}

function pickString(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === "string" && val.trim()) {
      return val.trim();
    }
  }
  return null;
}

function resolveCourseStatus(raw: CourseApiItem): CourseStatus {
  const record = raw as Record<string, unknown>;
  const rawStatus = typeof raw.status === "string" ? raw.status.toLowerCase() : "";
  if (rawStatus === "archived") return "Archived";
  if (
    rawStatus === "published" ||
    rawStatus === "active" ||
    rawStatus === "enabled" ||
    raw.is_published === true ||
    record.published === true ||
    record.is_active === true ||
    record.is_enabled === true
  ) {
    return "Published";
  }
  if (
    rawStatus === "draft" ||
    rawStatus === "disabled" ||
    raw.is_published === false ||
    record.published === false
  ) {
    return "Draft";
  }
  return "Draft";
}

/**
 * Extracts raw course items array from varying list response shapes.
 */
export function extractCoursesFromResponse(response?: CourseListResponse | null): CourseApiItem[] {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.courses)) return response.courses;
  if (Array.isArray(response.data)) return response.data;
  return [];
}

/**
 * Normalizes a backend course object into a consistent UI model.
 */
export function normalizeApiCourse(raw: CourseApiItem, index = 0): NormalizedCourse {
  const container = raw as Record<string, unknown>;
  const unwrapped =
    container && typeof container.course === "object" && container.course !== null
      ? (container.course as CourseApiItem)
      : container && typeof container.data === "object" && container.data !== null
        ? (container.data as CourseApiItem)
        : raw;
  const record = unwrapped as Record<string, unknown>;

  const title = pickString(record, ["title", "name", "course_title"]) ?? "Untitled Course";
  const subheading = pickString(record, ["short_description", "subheading", "subtitle"]) ?? "";
  const rawDescription = pickString(record, ["description"]) ?? "";
  const description = stripHtmlTags(rawDescription);
  const descriptionHtml = sanitizeCourseHtml(rawDescription);
  const coverImage = pickString(record, ["thumbnail_url", "cover_image", "image_url", "cover_url"]);
  const videoLink = pickString(record, ["preview_video_url", "video_link", "video_url"]);
  const categoryObj =
    typeof record.category === "object" && record.category !== null
      ? (record.category as Record<string, unknown>)
      : null;
  const category =
    pickString(record, ["category_name"]) ??
    (categoryObj ? pickString(categoryObj, ["name"]) : null) ??
    (typeof record.category === "string" && record.category.trim()
      ? record.category.trim()
      : null) ??
    "General";
  const instructor = pickString(record, ["instructor_name", "instructor", "author"]) ?? "";
  const currency = pickString(record, ["currency"]) ?? "INR";
  const language = pickString(record, ["language"]);
  const difficulty = pickString(record, ["difficulty"]);

  const rawPricingType = pickString(record, ["pricing_type"])?.toLowerCase();
  const actualPrice = Math.max(
    0,
    toNumber(unwrapped.price ?? unwrapped.actual_price ?? record.mrp ?? 0)
  );
  const rawDiscountValue = unwrapped.discounted_price ?? unwrapped.discount_price;
  const hasDiscountAmount = rawDiscountValue !== undefined && rawDiscountValue !== null;
  const discountAmount = hasDiscountAmount
    ? Math.max(0, Math.min(actualPrice, toNumber(rawDiscountValue, 0)))
    : record.selling_price !== undefined && record.selling_price !== null
      ? Math.max(0, actualPrice - toNumber(record.selling_price, actualPrice))
      : 0;
  const discountPrice = Math.max(0, actualPrice - discountAmount);
  const isFree = rawPricingType === "free" || record.is_free === true || actualPrice === 0;
  const pricingType: PricingType = isFree ? "free" : "paid";

  const rawAccessType = pickString(record, ["access_type"])?.toLowerCase();
  const accessDurationDays =
    unwrapped.access_duration_days !== undefined && unwrapped.access_duration_days !== null
      ? toNumber(unwrapped.access_duration_days, 0)
      : null;
  const accessType: AccessType =
    rawAccessType === "limited" || (accessDurationDays !== null && accessDurationDays > 0)
      ? "limited"
      : "lifetime";

  return {
    id: String(unwrapped.id ?? `course-${index}`),
    title,
    subheading,
    description,
    descriptionHtml,
    coverImage,
    videoLink,
    category,
    instructor,
    currency,
    language,
    difficulty,
    pricingType,
    actualPrice,
    discountPrice,
    discountPercent: isFree ? 0 : calculateDiscountPercentage(actualPrice, discountAmount),
    accessType,
    accessDurationDays,
    status: resolveCourseStatus(unwrapped),
    studentsCount: toNumber(record.students_count ?? record.enrollments_count ?? 0),
    lessonsCount: toNumber(record.lessons_count ?? record.chapters_count ?? 0),
    createdAt: pickString(record, ["created_at"]),
    updatedAt: pickString(record, ["updated_at"]),
  };
}
