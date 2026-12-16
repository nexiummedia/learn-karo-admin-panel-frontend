import type {
  AccessDurationOption,
  CreateCourseFormState,
  SelectValueOption,
} from "../types/course.types";

export const COURSE_LIMITS = {
  TITLE_MIN: 5,
  TITLE_MAX: 75,
  SHORT_DESCRIPTION_MIN: 10,
  SHORT_DESCRIPTION_MAX: 160,
  DESCRIPTION_MIN: 20,
} as const;

export const COURSE_CATEGORIES = [
  "Web Development",
  "Artificial Intelligence",
  "Backend & Systems",
  "Design",
  "Mobile Development",
  "DevOps & Cloud",
] as const;

export const COURSE_LANGUAGES: SelectValueOption[] = [
  { label: "English (en)", value: "en" },
  { label: "Hindi (hi)", value: "hi" },
  { label: "Hinglish (hinglish)", value: "hinglish" },
];

export const COURSE_DIFFICULTIES: SelectValueOption[] = [
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
];

export const COURSE_CURRENCIES: SelectValueOption[] = [
  { label: "INR (₹)", value: "INR" },
  { label: "USD ($)", value: "USD" },
];

export const ACCESS_DURATION_OPTIONS: AccessDurationOption[] = [
  { label: "30 Days (1 Month)", value: "30" },
  { label: "90 Days (3 Months)", value: "90" },
  { label: "180 Days (6 Months)", value: "180" },
  { label: "365 Days (1 Year)", value: "365" },
  { label: "730 Days (2 Years)", value: "730" },
];

export const CREATE_COURSE_STEPS = [
  { label: "Course Details", description: "Title, category, language & description" },
  { label: "Media & Pricing", description: "Thumbnail, preview video & pricing" },
  { label: "Review & Create", description: "Verify details and save or publish" },
] as const;

export const DEFAULT_COURSE_FORM_VALUES: CreateCourseFormState = {
  title: "",
  short_description: "",
  description: "",
  category_id: "",
  language: "en",
  difficulty: "beginner",
  thumbnail_url: "",
  preview_video_url: "",
  is_free: false,
  currency: "INR",
  price: "",
  discounted_price: "",
};

export const LESSON_TYPES: SelectValueOption[] = [
  { label: "Video Lesson", value: "video" },
  { label: "Article / Reading", value: "article" },
  { label: "Quiz", value: "quiz" },
  { label: "Assignment", value: "assignment" },
  { label: "Live Session", value: "live_session" },
];
