"use client";

import React from "react";
import {
  ClipboardList,
  Clock,
  FileText,
  HelpCircle,
  Pencil,
  Play,
  Radio,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { isApiError } from "@/services/api";
import { useLessonVideoStatus, useUpdateLesson } from "../api";
import type { LessonType, LessonVideoStatus, NormalizedLesson } from "../types";
import { formatDurationSeconds } from "../utils";

export interface LessonRowProps {
  courseId: string;
  lesson: NormalizedLesson;
  index: number;
  onEdit: (lesson: NormalizedLesson) => void;
  onDeleteRequest: (lesson: NormalizedLesson) => void;
  onOpenVideo: (lesson: NormalizedLesson) => void;
  onError?: (message: string) => void;
}

const LESSON_TYPE_META: Record<
  LessonType,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  video: { label: "Video", icon: Video },
  article: { label: "Article", icon: FileText },
  quiz: { label: "Quiz", icon: HelpCircle },
  assignment: { label: "Assignment", icon: ClipboardList },
  live_session: { label: "Live", icon: Radio },
};

const VIDEO_STATUS_BADGE: Record<
  LessonVideoStatus,
  "neutral" | "info" | "warning" | "success" | "danger"
> = {
  pending: "neutral",
  uploading: "info",
  processing: "warning",
  ready: "success",
  failed: "danger",
};

export const LessonRow: React.FC<LessonRowProps> = ({
  courseId,
  lesson,
  index,
  onEdit,
  onDeleteRequest,
  onOpenVideo,
  onError,
}) => {
  const updateLesson = useUpdateLesson(courseId);

  const shouldPollStatus =
    lesson.type === "video" &&
    (lesson.videoStatus === "uploading" || lesson.videoStatus === "processing");

  const statusQuery = useLessonVideoStatus(courseId, lesson.sectionId, lesson.id, {
    enabled: shouldPollStatus,
    shouldPoll: shouldPollStatus,
  });

  const liveVideoStatus = statusQuery.data?.status ?? lesson.videoStatus;
  const meta = LESSON_TYPE_META[lesson.type];
  const TypeIcon = meta.icon;

  const handleTogglePublished = async (nextPublished: boolean) => {
    try {
      await updateLesson.mutateAsync({
        sectionId: lesson.sectionId,
        lessonId: lesson.id,
        payload: { is_published: nextPublished },
      });
    } catch (err) {
      const msg = isApiError(err)
        ? err.message
        : err instanceof Error
          ? err.message
          : "Failed to update lesson status.";
      onError?.(msg);
    }
  };

  return (
    <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <span className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold flex items-center justify-center shrink-0">
          {index + 1}
        </span>

        <div className="w-8 h-8 rounded-lg bg-slate-100/80 text-slate-600 flex items-center justify-center shrink-0">
          <TypeIcon className="w-4 h-4" />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-xs sm:text-sm font-medium text-slate-900 truncate">{lesson.title}</p>
            <Badge variant="neutral" size="sm">
              {meta.label}
            </Badge>
            {lesson.isFreePreview && (
              <Badge variant="info" size="sm">
                Free Preview
              </Badge>
            )}
            {lesson.type === "video" && liveVideoStatus && (
              <Badge
                variant={VIDEO_STATUS_BADGE[liveVideoStatus]}
                size="sm"
                dot
                className="capitalize"
              >
                {liveVideoStatus}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            {lesson.durationSec > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                {formatDurationSeconds(lesson.durationSec)}
              </span>
            )}
            {lesson.type === "video" && lesson.videoUrl && (
              <span className="truncate max-w-[220px] font-mono text-[10px] text-slate-400">
                {lesson.videoUrl}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 shrink-0 pl-9 sm:pl-0">
        <Switch
          id={`lesson-publish-${lesson.id}`}
          checked={lesson.isPublished}
          isLoading={updateLesson.isPending}
          onCheckedChange={handleTogglePublished}
          label={lesson.isPublished ? "Published" : "Draft"}
          aria-label={`Publish ${lesson.title}`}
        />

        {(lesson.type === "video" || lesson.type === "live_session") && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenVideo(lesson)}
            leftIcon={
              liveVideoStatus === "ready" || lesson.videoUrl ? (
                <Play className="w-3 h-3" />
              ) : (
                <Upload className="w-3 h-3" />
              )
            }
            className="h-7 px-2.5 text-[11px]"
          >
            {liveVideoStatus === "ready" || lesson.videoUrl ? "Stream" : "Video"}
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="iconSm"
          onClick={() => onEdit(lesson)}
          title="Edit lesson"
          aria-label={`Edit ${lesson.title}`}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>

        <Button
          type="button"
          variant="ghostDanger"
          size="iconSm"
          onClick={() => onDeleteRequest(lesson)}
          title="Delete lesson"
          aria-label={`Delete ${lesson.title}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
};
