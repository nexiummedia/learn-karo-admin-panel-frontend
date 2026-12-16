export type CourseStatus = "Published" | "Draft" | "Archived";
export type PricingType = "free" | "paid";
export type AccessType = "lifetime" | "limited";
export type PublishStatus = "draft" | "published";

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

export interface CreateCourseFormState {
  courseTitle: string;
  courseSubheading: string;
  coverImage: string | null;
  videoLink: string;
  description: string;
  category: string;
  pricingType: PricingType;
  actualPrice: string;
  discountPrice: string;
  accessType: AccessType;
  accessDurationDays: string;
  publishStatus: PublishStatus;
}

export interface Step1ValidationInput {
  courseTitle: string;
  courseSubheading: string;
  coverImage?: string | null;
  videoLink?: string;
  description: string;
  category: string;
}

export interface Step2ValidationInput {
  pricingType: PricingType;
  actualPrice?: string;
  discountPrice?: string;
  accessType: AccessType;
  accessDurationDays: string;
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
  subheading?: string | null;
  description?: string | null;
  cover_image?: string | null;
  video_link?: string | null;
  category?: string | null;
  pricing_type?: PricingType;
  actual_price?: number | string | null;
  discount_price?: number | string | null;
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
  subheading?: string;
  description?: string;
  cover_image?: string | null;
  video_link?: string;
  category?: string;
  pricing_type?: PricingType;
  actual_price?: number;
  discount_price?: number;
  access_type?: AccessType;
  access_duration_days?: number;
  status?: PublishStatus;
  [key: string]: unknown;
}

export type UpdateCoursePayload = Partial<CreateCoursePayload>;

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
