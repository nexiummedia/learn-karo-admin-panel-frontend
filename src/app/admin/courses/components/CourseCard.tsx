/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Globe,
  Infinity as InfinityIcon,
  Trash2,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { NormalizedCourse } from "../types/course.types";
import { formatCourseDate, formatCurrency, formatDurationSeconds } from "../utils/course.utils";

export interface CourseCardProps {
  course: NormalizedCourse;
  onPublish: (course: NormalizedCourse) => void;
  onDeleteRequest: (course: NormalizedCourse) => void;
  isPublishing?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  onPublish,
  onDeleteRequest,
  isPublishing = false,
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const detailHref = `/admin/courses/${course.id}`;

  const badgeVariant =
    course.status === "Published" ? "success" : course.status === "Draft" ? "warning" : "neutral";

  const displayDate = formatCourseDate(course.updatedAt ?? course.createdAt);

  return (
    <Card padding="none" rounded="2xl" hoverable className="group flex flex-col">
      {/* Clickable Cover Image / Placeholder */}
      <Link
        href={detailHref}
        prefetch
        className="relative aspect-video bg-slate-100 border-b border-slate-100 overflow-hidden block"
      >
        {course.coverImage && !imageFailed ? (
          <img
            src={course.coverImage}
            alt={course.title}
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-linear-to-br from-slate-100 via-slate-50 to-white flex flex-col items-center justify-center gap-2 text-slate-400">
            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-slate-500" />
            </div>
            <span className="text-[11px] font-medium text-slate-400">Course Cover</span>
          </div>
        )}

        {/* Top Badges Overlay */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-700 bg-white/95 backdrop-blur-xs border border-slate-200/80 px-2.5 py-1 rounded-md shadow-2xs truncate max-w-[60%]">
            {course.category}
          </span>
          <Badge variant={badgeVariant} size="sm" dot className="shadow-2xs bg-white/95">
            {course.status}
          </Badge>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <Link href={detailHref} prefetch className="block">
            <h3 className="text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-slate-700 transition-colors">
              {course.title}
            </h3>
          </Link>

          {(course.subheading || course.description) && (
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {course.subheading || course.description}
            </p>
          )}

          {/* Metadata Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md font-medium text-slate-600">
              {course.accessType === "lifetime" ? (
                <>
                  <InfinityIcon className="w-3 h-3 text-slate-500" />
                  <span>Lifetime</span>
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span>{course.accessDurationDays}d Access</span>
                </>
              )}
            </span>

            {course.lessonsCount > 0 && (
              <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md">
                <BookOpen className="w-3 h-3 text-slate-400" />
                <span>
                  {course.lessonsCount} {course.lessonsCount === 1 ? "lesson" : "lessons"}
                </span>
              </span>
            )}

            {course.totalDurationSec > 0 && (
              <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>{formatDurationSeconds(course.totalDurationSec)}</span>
              </span>
            )}

            {course.studentsCount > 0 && (
              <span className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md">
                <Users className="w-3 h-3 text-slate-400" />
                <span>{course.studentsCount}</span>
              </span>
            )}

            {course.instructor && (
              <span className="text-slate-400 truncate max-w-[140px]">by {course.instructor}</span>
            )}
          </div>
        </div>

        {/* Footer: Pricing + Actions */}
        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            {course.pricingType === "free" ? (
              <span className="inline-flex items-center text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                Free
              </span>
            ) : (
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-base font-bold text-slate-900 tracking-tight">
                  {formatCurrency(course.discountPrice, course.currency)}
                </span>
                {course.discountPercent > 0 && (
                  <>
                    <del className="text-xs text-slate-400">
                      {formatCurrency(course.actualPrice, course.currency)}
                    </del>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {course.discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>
            )}
            {displayDate && (
              <p className="text-[10px] text-slate-400 mt-0.5">Updated {displayDate}</p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Link href={detailHref} prefetch>
              <Button
                variant="ghost"
                size="xs"
                rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
                className="h-8 px-2 text-xs text-slate-700"
              >
                View
              </Button>
            </Link>

            {course.status === "Draft" && (
              <Button
                size="xs"
                variant="outline"
                isLoading={isPublishing}
                onClick={() => onPublish(course)}
                leftIcon={<Globe className="w-3.5 h-3.5" />}
                className="h-8 px-2.5 text-xs"
              >
                Publish
              </Button>
            )}

            <Button
              variant="ghostDanger"
              size="iconSm"
              onClick={() => onDeleteRequest(course)}
              title="Delete course"
              aria-label={`Delete ${course.title}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
