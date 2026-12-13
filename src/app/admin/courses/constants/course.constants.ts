import { AccessDurationOption, CreateCourseFormState } from "../types/course.types";

export const COURSE_LIMITS = {
  TITLE_MIN: 5,
  TITLE_MAX: 75,
  SUBHEADING_MIN: 10,
  SUBHEADING_MAX: 140,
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

export const ACCESS_DURATION_OPTIONS: AccessDurationOption[] = [
  { label: "30 Days (1 Month)", value: "30" },
  { label: "90 Days (3 Months)", value: "90" },
  { label: "180 Days (6 Months)", value: "180" },
  { label: "365 Days (1 Year)", value: "365" },
  { label: "730 Days (2 Years)", value: "730" },
];

export const DEFAULT_COURSE_FORM_VALUES: CreateCourseFormState = {
  courseTitle: "",
  courseSubheading: "",
  coverImage: null,
  videoLink: "",
  description: "",
  category: COURSE_CATEGORIES[0],
  pricingType: "paid",
  actualPrice: "",
  discountPrice: "",
  accessType: "lifetime",
  accessDurationDays: "365",
  publishStatus: "draft",
};
