"use client";

import React, { useState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { isApiError } from "@/services/api";
import { useCreateLesson, useUpdateLesson } from "../api";
import { LESSON_TYPES } from "../constants";
import { lessonSchema } from "../schemas";
import type { CreateLessonPayload, LessonType, NormalizedLesson } from "../types";
import { formatDurationSeconds } from "../utils";

export interface LessonFormModalProps {
  courseId: string;
  sectionId: string | null;
  sectionTitle?: string;
  isOpen: boolean;
  onClose: () => void;
  lessonToEdit?: NormalizedLesson | null;
  defaultSortOrder?: number;
}

export const LessonFormModal: React.FC<LessonFormModalProps> = ({
  courseId,
  sectionId,
  sectionTitle,
  isOpen,
  onClose,
  lessonToEdit,
  defaultSortOrder = 0,
}) => {
  const isEditing = Boolean(lessonToEdit);
  const createLesson = useCreateLesson(courseId);
  const updateLesson = useUpdateLesson(courseId);

  const [title, setTitle] = useState(lessonToEdit?.title ?? "");
  const [type, setType] = useState<LessonType>(lessonToEdit?.type ?? "video");
  const [sortOrder, setSortOrder] = useState(
    lessonToEdit ? String(lessonToEdit.sortOrder) : String(defaultSortOrder)
  );
  const [durationSec, setDurationSec] = useState(
    lessonToEdit ? String(lessonToEdit.durationSec) : "0"
  );
  const [contentText, setContentText] = useState(lessonToEdit?.contentText ?? "");
  const [videoUrl, setVideoUrl] = useState(lessonToEdit?.videoUrl ?? "");
  const [videoKey, setVideoKey] = useState(lessonToEdit?.videoKey ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(lessonToEdit?.thumbnailUrl ?? "");
  const [quizDataJson, setQuizDataJson] = useState(
    lessonToEdit?.quizData ? JSON.stringify(lessonToEdit.quizData, null, 2) : ""
  );
  const [isFreePreview, setIsFreePreview] = useState(lessonToEdit?.isFreePreview ?? false);
  const [isPublished, setIsPublished] = useState(lessonToEdit?.isPublished ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isPending = createLesson.isPending || updateLesson.isPending;

  const clearError = (key: string) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionId) return;
    setSubmitError(null);

    const parsed = lessonSchema.safeParse({
      title,
      type,
      sort_order: sortOrder,
      duration_sec: durationSec,
      content_text: contentText,
      video_url: videoUrl,
      video_key: videoKey,
      thumbnail_url: thumbnailUrl,
      is_free_preview: isFreePreview,
      is_published: isPublished,
      quiz_data_json: type === "quiz" ? quizDataJson : "",
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (key && !nextErrors[String(key)]) {
          nextErrors[String(key)] = issue.message;
        }
      });
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    let parsedQuizData: Record<string, unknown> | null = null;
    if (type === "quiz" && parsed.data.quiz_data_json) {
      parsedQuizData = JSON.parse(parsed.data.quiz_data_json) as Record<string, unknown>;
    }

    const payload: CreateLessonPayload = {
      title: parsed.data.title,
      type: parsed.data.type,
      sort_order: parsed.data.sort_order,
      duration_sec: parsed.data.duration_sec,
      content_text: contentText.trim() ? contentText.trim() : null,
      video_url: parsed.data.video_url?.trim() ? parsed.data.video_url.trim() : null,
      video_key: parsed.data.video_key?.trim() ? parsed.data.video_key.trim() : null,
      thumbnail_url: parsed.data.thumbnail_url?.trim() ? parsed.data.thumbnail_url.trim() : null,
      is_free_preview: parsed.data.is_free_preview,
      is_published: parsed.data.is_published,
      quiz_data: parsedQuizData,
    };

    try {
      if (lessonToEdit) {
        await updateLesson.mutateAsync({
          sectionId,
          lessonId: lessonToEdit.id,
          payload,
        });
      } else {
        await createLesson.mutateAsync({ sectionId, payload });
      }
      onClose();
    } catch (err) {
      setSubmitError(
        isApiError(err)
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to save lesson."
      );
    }
  };

  const parsedDuration = Math.max(0, Number(durationSec) || 0);
  const showVideoFields = type === "video" || type === "live_session";
  const showContentEditor = type !== "video";

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={isEditing ? "Edit Lesson" : "Add Lesson"}
      description={
        sectionTitle ? `Section: ${sectionTitle}` : "Configure lesson details and content."
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {submitError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="Lesson Title *"
              placeholder="e.g., Introduction & Project Setup"
              maxLength={255}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError("title");
              }}
              error={errors.title}
            />
          </div>

          <Select
            label="Lesson Type *"
            options={LESSON_TYPES}
            value={type}
            onChange={(e) => setType(e.target.value as LessonType)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Sort Order"
            type="number"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              clearError("sort_order");
            }}
            error={errors.sort_order}
          />

          <Input
            label="Duration (seconds)"
            type="number"
            min={0}
            value={durationSec}
            onChange={(e) => {
              setDurationSec(e.target.value);
              clearError("duration_sec");
            }}
            error={errors.duration_sec}
            helperText={
              parsedDuration > 0
                ? `Formatted: ${formatDurationSeconds(parsedDuration)}`
                : "Optional duration in seconds."
            }
          />
        </div>

        {showVideoFields && (
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label={
                  type === "live_session" ? "Live Session URL (Optional)" : "Video URL (Optional)"
                }
                type="url"
                placeholder="https://..."
                value={videoUrl}
                onChange={(e) => {
                  setVideoUrl(e.target.value);
                  clearError("video_url");
                }}
                error={errors.video_url}
              />

              {type === "video" ? (
                <Input
                  label="Bunny Video Key / ID (Optional)"
                  placeholder="Optional Bunny GUID"
                  value={videoKey}
                  onChange={(e) => setVideoKey(e.target.value)}
                />
              ) : (
                <Input
                  label="Thumbnail URL (Optional)"
                  type="url"
                  placeholder="https://..."
                  value={thumbnailUrl}
                  onChange={(e) => {
                    setThumbnailUrl(e.target.value);
                    clearError("thumbnail_url");
                  }}
                  error={errors.thumbnail_url}
                />
              )}
            </div>

            {type === "video" && (
              <Input
                label="Thumbnail URL (Optional)"
                type="url"
                placeholder="https://..."
                value={thumbnailUrl}
                onChange={(e) => {
                  setThumbnailUrl(e.target.value);
                  clearError("thumbnail_url");
                }}
                error={errors.thumbnail_url}
                helperText="Tip: Save this lesson, then use Upload Video on the lesson row to upload a file directly to Bunny.net."
              />
            )}
          </div>
        )}

        {showContentEditor && (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700">
              {type === "assignment"
                ? "Assignment Instructions"
                : type === "quiz"
                  ? "Quiz Description / Notes"
                  : type === "live_session"
                    ? "Session Agenda / Notes"
                    : "Article Content"}
            </label>
            <RichTextEditor
              value={contentText}
              onChange={setContentText}
              placeholder="Write lesson content, summary, or instructions..."
            />
          </div>
        )}

        {type === "quiz" && (
          <div className="space-y-1.5">
            <label htmlFor="quiz-data-json" className="block text-xs font-medium text-slate-700">
              Quiz Data (JSON Object, Optional)
            </label>
            <textarea
              id="quiz-data-json"
              rows={4}
              placeholder='{"questions": [{"prompt": "What is JSX?", "options": ["Syntax extension", "Database"], "answerIndex": 0}]}'
              value={quizDataJson}
              onChange={(e) => {
                setQuizDataJson(e.target.value);
                clearError("quiz_data_json");
              }}
              className={`w-full text-xs font-mono bg-white border rounded-lg px-3.5 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                errors.quiz_data_json
                  ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10"
                  : "border-slate-200 hover:border-slate-300 focus:border-slate-900 focus:ring-slate-900/10"
              }`}
            />
            {errors.quiz_data_json && (
              <p className="text-[11px] text-rose-600 font-medium">{errors.quiz_data_json}</p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <Switch checked={isFreePreview} onCheckedChange={setIsFreePreview} label="Free Preview" />
          <Switch checked={isPublished} onCheckedChange={setIsPublished} label="Published" />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isPending}
            leftIcon={<Check className="w-3.5 h-3.5" />}
          >
            {isEditing ? "Save Lesson" : "Create Lesson"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
