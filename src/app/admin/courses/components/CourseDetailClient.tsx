/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Infinity as InfinityIcon,
  RefreshCw,
  Trash2,
  User,
  Users,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Switch } from "@/components/ui/Switch";
import { useAccessToken, useAuthHasHydrated, useIsAuthenticated } from "@/stores/useAuthStore";
import { useCourse, useDeleteCourse, usePublishCourse } from "../api";
import {
  formatCourseDate,
  formatCurrency,
  formatDurationSeconds,
  getAccessDurationLabel,
  normalizeApiCourse,
} from "../utils";
import { CourseDetailSkeleton } from "./CourseDetailSkeleton";
import { CourseCurriculum } from "./CourseCurriculum";

export interface CourseDetailClientProps {
  courseId: string;
}

export const CourseDetailClient: React.FC<CourseDetailClientProps> = ({ courseId }) => {
  const router = useRouter();
  const hasHydrated = useAuthHasHydrated();
  const isAuthenticated = useIsAuthenticated();
  const accessToken = useAccessToken();
  const canFetch = hasHydrated && isAuthenticated && Boolean(accessToken);

  const [imageFailed, setImageFailed] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const courseQuery = useCourse(courseId, { enabled: canFetch });
  const publishMutation = usePublishCourse();
  const deleteMutation = useDeleteCourse();

  const course = useMemo(() => {
    if (!courseQuery.data) return null;
    return normalizeApiCourse(courseQuery.data);
  }, [courseQuery.data]);

  const handlePublish = async (enableCourse: boolean) => {
    if (!course || course.status === "Published" || !enableCourse) return;
    setActionError(null);
    try {
      await publishMutation.mutateAsync(course.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to publish course.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!course) return;
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(course.id);
      router.replace("/admin/courses");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete course.");
    }
  };

  if (!canFetch || courseQuery.isLoading) {
    return <CourseDetailSkeleton />;
  }

  if (courseQuery.isError || !course) {
    return (
      <Card rounded="2xl" padding="lg" className="border-rose-200 text-center space-y-4">
        <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">Unable to load course details</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {courseQuery.error?.message || "This course could not be found or loaded."}
          </p>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Link href="/admin/courses" prefetch>
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
              Back to Courses
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            onClick={() => courseQuery.refetch()}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Try Again
          </Button>
        </div>
      </Card>
    );
  }

  const badgeVariant =
    course.status === "Published" ? "success" : course.status === "Draft" ? "warning" : "neutral";

  const createdLabel = formatCourseDate(course.createdAt);
  const updatedLabel = formatCourseDate(course.updatedAt);
  const publishedLabel = formatCourseDate(course.publishedAt);

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <Card padding="sm" className="sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/admin/courses" prefetch>
              <Button variant="secondary" size="sm" aria-label="Back to courses">
                <ArrowLeft className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <div className="h-5 w-px bg-slate-200 shrink-0" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
                  {course.title}
                </h1>
                <Badge variant={badgeVariant} size="sm" dot>
                  {course.status}
                </Badge>
                {course.isFeatured && (
                  <Badge variant="info" size="sm">
                    Featured
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                Category: <span className="font-medium text-slate-700">{course.category}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => courseQuery.refetch()}
              disabled={courseQuery.isFetching}
              leftIcon={
                <RefreshCw
                  className={`w-3.5 h-3.5 ${courseQuery.isFetching ? "animate-spin" : ""}`}
                />
              }
            >
              Refresh
            </Button>

            <div className="px-3 py-1.5 rounded-lg border border-slate-200/90 bg-slate-50/70">
              <Switch
                checked={course.status === "Published"}
                disabled={course.status === "Published"}
                isLoading={publishMutation.isPending}
                onCheckedChange={handlePublish}
                label={course.status === "Published" ? "Published" : "Publish"}
                title={
                  course.status === "Published"
                    ? "Course is already published"
                    : "Click to publish course"
                }
                aria-label="Publish course switch"
              />
            </div>

            <Button
              variant="ghostDanger"
              size="sm"
              onClick={() => setIsDeleteModalOpen(true)}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete
            </Button>
          </div>
        </div>
      </Card>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{actionError}</span>
          </div>
          <Button
            variant="link"
            onClick={() => setActionError(null)}
            className="text-rose-700 font-semibold hover:text-rose-800"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Main Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Media & Description */}
        <div className="lg:col-span-2 space-y-6">
          <Card padding="none" rounded="2xl">
            <div className="aspect-video bg-slate-100 overflow-hidden">
              {course.coverImage && !imageFailed ? (
                <img
                  src={course.coverImage}
                  alt={course.title}
                  onError={() => setImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-linear-to-br from-slate-100 via-slate-50 to-white flex flex-col items-center justify-center gap-2 text-slate-400">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-slate-500" />
                  </div>
                  <span className="text-xs font-medium text-slate-400">
                    No cover image uploaded
                  </span>
                </div>
              )}
            </div>

            {course.videoLink && (
              <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0 text-xs text-slate-600">
                  <Video className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-medium text-slate-700 shrink-0">Preview Video:</span>
                  <span className="truncate font-mono text-[11px] text-slate-500">
                    {course.videoLink}
                  </span>
                </div>
                <a
                  href={course.videoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 hover:text-slate-950 shrink-0"
                >
                  Open
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </Card>

          {/* Curriculum Builder (Sections, Lessons & Bunny Video Uploads) */}
          <CourseCurriculum courseId={course.id} />
        </div>

        {/* Right Column: Pricing, Access & Metadata */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Pricing & Access
              </h3>
              <Badge variant={course.pricingType === "free" ? "success" : "info"} size="sm">
                {course.pricingType === "free" ? "Free" : "Paid"}
              </Badge>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              {course.pricingType === "free" ? (
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-lg">
                  <span>Free Enrollment</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-2xl font-bold text-slate-900">
                      {formatCurrency(course.discountPrice, course.currency)}
                    </span>
                    {course.discountPercent > 0 && (
                      <>
                        <del className="text-sm text-slate-400">
                          {formatCurrency(course.actualPrice, course.currency)}
                        </del>
                        <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          {course.discountPercent}% OFF
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">One-time student enrollment fee</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between py-2.5 border-t border-slate-100 text-xs">
              <span className="text-slate-500 flex items-center gap-1.5">
                {course.accessType === "lifetime" ? (
                  <InfinityIcon className="w-4 h-4 text-slate-500" />
                ) : (
                  <Clock className="w-4 h-4 text-slate-500" />
                )}
                Access Validity
              </span>
              <span className="font-semibold text-slate-900">
                {course.accessType === "lifetime"
                  ? "Lifetime Access"
                  : getAccessDurationLabel(course.accessDurationDays ?? 0)}
              </span>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Course Information
            </h3>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-500">Course ID</span>
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-[160px]">
                  {course.id}
                </span>
              </div>

              {course.slug && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500">Slug</span>
                  <span className="font-mono text-[11px] text-slate-700 truncate max-w-[180px]">
                    {course.slug}
                  </span>
                </div>
              )}

              {course.difficulty && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500">Difficulty</span>
                  <span className="font-medium text-slate-900 capitalize">{course.difficulty}</span>
                </div>
              )}

              {course.language && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500">Language</span>
                  <span className="font-medium text-slate-900 uppercase">{course.language}</span>
                </div>
              )}

              {course.instructor && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    Instructor
                  </span>
                  <span className="font-medium text-slate-900">{course.instructor}</span>
                </div>
              )}

              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  Enrolled Learners
                </span>
                <span className="font-semibold text-slate-900">{course.studentsCount}</span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  Lessons
                </span>
                <span className="font-semibold text-slate-900">{course.lessonsCount}</span>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Total Duration
                </span>
                <span className="font-semibold text-slate-900">
                  {formatDurationSeconds(course.totalDurationSec)}
                </span>
              </div>

              {course.avgRating !== null && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500">Average Rating</span>
                  <span className="font-semibold text-slate-900">
                    {course.avgRating.toFixed(1)}
                  </span>
                </div>
              )}

              {publishedLabel && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Published
                  </span>
                  <span className="text-slate-700">{publishedLabel}</span>
                </div>
              )}

              {createdLabel && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Created
                  </span>
                  <span className="text-slate-700">{createdLabel}</span>
                </div>
              )}

              {updatedLabel && (
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Last Updated
                  </span>
                  <span className="text-slate-700">{updatedLabel}</span>
                </div>
              )}
            </div>
          </Card>
          <Card padding="lg" className="space-y-4">
            <div className="space-y-1.5 pb-4 border-b border-slate-100">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Course Overview
              </span>
              <h2 className="text-lg font-bold text-slate-900">{course.title}</h2>
              {course.subheading && (
                <p className="text-sm text-slate-600 leading-relaxed">{course.subheading}</p>
              )}
            </div>

            {course.descriptionHtml ? (
              <div
                className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2
                  [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h1]:mt-4 [&_h1]:mb-2
                  [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mt-3 [&_h2]:mb-1.5
                  [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-slate-800 [&_h3]:mt-2 [&_h3]:mb-1
                  [&_p]:my-2
                  [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2.5
                  [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2.5
                  [&_li]:my-0.5
                  [&_a]:text-sky-600 [&_a]:underline
                  [&_blockquote]:border-l-3 [&_blockquote]:border-slate-300 [&_blockquote]:pl-3.5 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:my-3
                  [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_code]:text-xs"
                dangerouslySetInnerHTML={{ __html: course.descriptionHtml }}
              />
            ) : (
              <p className="text-xs text-slate-400 italic">No course description provided.</p>
            )}
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => !deleteMutation.isPending && setIsDeleteModalOpen(false)}
        title="Delete Course"
        description="This action permanently removes the course from your catalog."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to delete{" "}
            <strong className="text-slate-900">{course.title}</strong>? Learners will no longer see
            this course in the catalog.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={deleteMutation.isPending}
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={deleteMutation.isPending}
              onClick={handleConfirmDelete}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete Course
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
