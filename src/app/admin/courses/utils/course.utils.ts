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
 * Calculates discount percentage given actual and discounted prices.
 * Returns 0 if prices are invalid, equal, or if discount > actual.
 */
export function calculateDiscountPercentage(
  actualPrice: string | number,
  discountPrice: string | number
): number {
  const actual = Number(actualPrice);
  const discount = Number(discountPrice);

  if (isNaN(actual) || isNaN(discount) || actual <= 0 || discount <= 0 || discount >= actual) {
    return 0;
  }

  return Math.round(((actual - discount) / actual) * 100);
}

/**
 * Formats a number or numeric string as Indian Rupees currency format.
 */
export function formatCurrency(amount: string | number): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "₹0";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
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
  const subheading = pickString(record, ["subheading", "short_description", "subtitle"]) ?? "";
  const rawDescription = pickString(record, ["description"]) ?? "";
  const description = stripHtmlTags(rawDescription);
  const descriptionHtml = sanitizeCourseHtml(rawDescription);
  const coverImage = pickString(record, ["cover_image", "thumbnail_url", "image_url", "cover_url"]);
  const videoLink = pickString(record, ["video_link", "preview_video_url", "video_url"]);
  const category = pickString(record, ["category", "category_name"]) ?? "General";
  const instructor = pickString(record, ["instructor_name", "instructor", "author"]) ?? "";

  const rawPricingType = pickString(record, ["pricing_type"])?.toLowerCase();
  const actualPrice = toNumber(unwrapped.actual_price ?? record.price ?? record.mrp ?? 0);
  const discountPrice = toNumber(
    unwrapped.discount_price ?? record.selling_price ?? record.discounted_price ?? actualPrice
  );
  const isFree =
    rawPricingType === "free" ||
    record.is_free === true ||
    (actualPrice === 0 && discountPrice === 0);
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
    pricingType,
    actualPrice,
    discountPrice,
    discountPercent: isFree ? 0 : calculateDiscountPercentage(actualPrice, discountPrice),
    accessType,
    accessDurationDays,
    status: resolveCourseStatus(unwrapped),
    studentsCount: toNumber(record.students_count ?? record.enrollments_count ?? 0),
    lessonsCount: toNumber(record.lessons_count ?? record.chapters_count ?? 0),
    createdAt: pickString(record, ["created_at"]),
    updatedAt: pickString(record, ["updated_at"]),
  };
}
