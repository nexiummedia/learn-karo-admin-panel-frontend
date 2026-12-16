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
  slug?: string | null;
  description?: string | null;
  short_description?: string | null;
  subheading?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  category?: string | { id?: string; name?: string } | null;
  instructor_id?: string | null;
  instructor_name?: string | null;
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
  is_featured?: boolean;
  total_lessons?: number | null;
  total_duration_sec?: number | null;
  total_enrollments?: number | null;
  avg_rating?: number | null;
  published_at?: string | null;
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
  slug: string | null;
  title: string;
  subheading: string;
  description: string;
  descriptionHtml: string;
  coverImage: string | null;
  videoLink: string | null;
  categoryId: string | null;
  category: string;
  instructorId: string | null;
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
  isFeatured: boolean;
  avgRating: number | null;
  studentsCount: number;
  lessonsCount: number;
  totalDurationSec: number;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  [key: string]: unknown;
};

/* -------------------------------------------------------------------------- */
/*                      Curriculum: Sections & Lessons                        */
/* -------------------------------------------------------------------------- */

export type LessonType = "video" | "article" | "quiz" | "assignment" | "live_session";

export type LessonVideoStatus = "pending" | "uploading" | "processing" | "ready" | "failed";

export interface LessonApiItem {
  id: string;
  section_id?: string;
  title: string;
  type?: LessonType | string;
  sort_order?: number;
  content_text?: string | null;
  duration_sec?: number | null;
  video_url?: string | null;
  video_key?: string | null;
  thumbnail_url?: string | null;
  is_free_preview?: boolean;
  is_published?: boolean;
  status?: LessonVideoStatus | string | null;
  video_status?: LessonVideoStatus | string | null;
  quiz_data?: Record<string, unknown> | null;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export interface SectionApiItem {
  id: string;
  course_id?: string;
  title: string;
  description?: string | null;
  sort_order?: number;
  is_free?: boolean;
  lessons?: LessonApiItem[] | null;
  items?: LessonApiItem[] | null;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export type SectionListResponse =
  | SectionApiItem[]
  | {
      sections?: SectionApiItem[];
      items?: SectionApiItem[];
      data?: SectionApiItem[];
    };

export interface CreateSectionPayload {
  title: string;
  description?: string | null;
  sort_order?: number;
  is_free?: boolean;
}

export type UpdateSectionPayload = Partial<CreateSectionPayload>;

export interface CreateLessonPayload {
  title: string;
  type?: LessonType;
  sort_order?: number;
  content_text?: string | null;
  duration_sec?: number;
  video_url?: string | null;
  video_key?: string | null;
  thumbnail_url?: string | null;
  is_free_preview?: boolean;
  is_published?: boolean;
  quiz_data?: Record<string, unknown> | null;
}

export type UpdateLessonPayload = Partial<CreateLessonPayload>;

export interface VideoUploadAcceptedResponse {
  lesson_id: string;
  status: LessonVideoStatus;
}

export interface VideoStatusResponse {
  lesson_id: string;
  status: LessonVideoStatus;
  updated_at: string;
}

export type LessonStreamResponse =
  | string
  | {
      url?: string | null;
      stream_url?: string | null;
      hls_url?: string | null;
      embed_url?: string | null;
      playback_url?: string | null;
      video_url?: string | null;
      data?: Record<string, unknown> | null;
      [key: string]: unknown;
    };

export interface NormalizedLesson {
  id: string;
  sectionId: string;
  title: string;
  type: LessonType;
  sortOrder: number;
  contentText: string;
  durationSec: number;
  videoUrl: string | null;
  videoKey: string | null;
  thumbnailUrl: string | null;
  isFreePreview: boolean;
  isPublished: boolean;
  videoStatus: LessonVideoStatus | null;
  quizData: Record<string, unknown> | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface NormalizedSection {
  id: string;
  courseId: string;
  title: string;
  description: string;
  sortOrder: number;
  isFree: boolean;
  lessons: NormalizedLesson[];
  createdAt: string | null;
  updatedAt: string | null;
}
