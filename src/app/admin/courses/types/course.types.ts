export type CourseStatus = "Published" | "Draft" | "Archived";
export type PricingType = "free" | "paid";
export type AccessType = "lifetime" | "limited";
export type PublishStatus = "draft" | "published";
export type CourseDifficulty = "beginner" | "intermediate" | "advanced";
export type CourseCurrency = "INR" | "USD";
export type CourseLanguage = "en" | "hi" | "hinglish";

export interface Course {
  id: string;
  title: string;
  instructor: string;
  category: string;
  price: string;
  studentsCount: number;
  lessonsCount: number;
  tags?: string[];
  status: CourseStatus;
}

export interface AccessDurationOption {
  label: string;
  value: string;
}

export interface SelectValueOption {
  label: string;
  value: string;
}

export interface CreateCourseFormState {
  title: string;
  short_description: string;
  description: string;
  category_id: string;
  language: CourseLanguage;
  difficulty: CourseDifficulty;
  thumbnail_url: string;
  preview_video_url: string;
  is_free: boolean;
  currency: CourseCurrency;
  price: string;
  discounted_price: string;
}

export type ListCoursesParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  [key: string]: string | number | boolean | undefined;
};

export interface CourseApiItem {
  id: string;
  title: string;
  description?: string | null;
  short_description?: string | null;
  subheading?: string | null;
  category_id?: string | null;
  category?: string | { id?: string; name?: string } | null;
  price?: number | string | null;
  actual_price?: number | string | null;
  discounted_price?: number | string | null;
  discount_price?: number | string | null;
  is_free?: boolean;
  currency?: string | null;
  language?: string | null;
  difficulty?: string | null;
  thumbnail_url?: string | null;
  cover_image?: string | null;
  preview_video_url?: string | null;
  video_link?: string | null;
  pricing_type?: PricingType;
  access_type?: AccessType;
  access_duration_days?: number | string | null;
  status?: string;
  is_published?: boolean;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export type CourseListResponse =
  | CourseApiItem[]
  | {
      items?: CourseApiItem[];
      courses?: CourseApiItem[];
      data?: CourseApiItem[];
      total?: number;
      page?: number;
      limit?: number;
    };

export interface CreateCoursePayload {
  title: string;
  description: string;
  short_description: string;
  category_id: string;
  price: number;
  discounted_price: number;
  is_free: boolean;
  currency: string;
  language: string;
  difficulty: string;
  thumbnail_url?: string;
  preview_video_url?: string;
  [key: string]: unknown;
}

export type UpdateCoursePayload = Partial<CreateCoursePayload> & {
  status?: PublishStatus;
};

export interface DeleteCourseResponse {
  message?: string;
  success?: boolean;
  id?: string;
}

export type NormalizedCourse = {
  id: string;
  title: string;
  subheading: string;
  description: string;
  descriptionHtml: string;
  coverImage: string | null;
  videoLink: string | null;
  category: string;
  instructor: string;
  currency: string;
  language: string | null;
  difficulty: string | null;
  pricingType: PricingType;
  actualPrice: number;
  discountPrice: number;
  discountPercent: number;
  accessType: AccessType;
  accessDurationDays: number | null;
  status: CourseStatus;
  studentsCount: number;
  lessonsCount: number;
  createdAt: string | null;
  updatedAt: string | null;
  [key: string]: unknown;
};
