"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileVideo,
  Loader2,
  Play,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { isApiError } from "@/services/api";
import { useLessonStream, useLessonVideoStatus, useUploadLessonVideo } from "../api";
import type { LessonVideoStatus, NormalizedLesson } from "../types";
import { extractStreamUrl, formatCourseDate } from "../utils";

export interface LessonVideoModalProps {
  courseId: string;
  lesson: NormalizedLesson | null;
  isOpen: boolean;
  onClose: () => void;
}

const VIDEO_STATUS_VARIANTS: Record<
  LessonVideoStatus,
  "neutral" | "info" | "warning" | "success" | "danger"
> = {
  pending: "neutral",
  uploading: "info",
  processing: "warning",
  ready: "success",
  failed: "danger",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function isDirectMediaUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

export const LessonVideoModal: React.FC<LessonVideoModalProps> = ({
  courseId,
  lesson,
  isOpen,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [shouldFetchStream, setShouldFetchStream] = useState(false);

  const uploadMutation = useUploadLessonVideo(courseId);

  const sectionId = lesson?.sectionId ?? "";
  const lessonId = lesson?.id ?? "";

  const statusQuery = useLessonVideoStatus(courseId, sectionId, lessonId, {
    enabled: isOpen && Boolean(lesson && lesson.type === "video"),
    shouldPoll: lesson?.videoStatus === "uploading" || lesson?.videoStatus === "processing",
  });

  const currentStatus: LessonVideoStatus | null =
    statusQuery.data?.status ?? lesson?.videoStatus ?? null;

  const streamQuery = useLessonStream(
    courseId,
    sectionId,
    lessonId,
    isOpen && Boolean(lesson) && (shouldFetchStream || currentStatus === "ready")
  );

  const resolvedStreamUrl = extractStreamUrl(streamQuery.data) ?? lesson?.videoUrl ?? null;

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setUploadError(null);
    setUploadProgress(0);
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!lesson || !selectedFile) return;
    setUploadError(null);
    setUploadProgress(0);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await uploadMutation.mutateAsync({
        sectionId: lesson.sectionId,
        lessonId: lesson.id,
        file: selectedFile,
        onProgress: (percent) => setUploadProgress(percent),
        signal: controller.signal,
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      await statusQuery.refetch();
    } catch (err) {
      setUploadError(
        isApiError(err) ? err.message : err instanceof Error ? err.message : "Video upload failed."
      );
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  if (!lesson) return null;

  const isUploading = uploadMutation.isPending;
  const isTranscoding = currentStatus === "uploading" || currentStatus === "processing";
  const lastUpdatedLabel = formatCourseDate(statusQuery.data?.updated_at ?? lesson.updatedAt);

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isUploading && onClose()}
      title="Lesson Video & Stream"
      description={lesson.title}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Status Strip */}
        {lesson.type === "video" && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-slate-600">Bunny Video Status:</span>
              {currentStatus ? (
                <Badge
                  variant={VIDEO_STATUS_VARIANTS[currentStatus]}
                  size="sm"
                  dot
                  className="capitalize"
                >
                  {currentStatus}
                </Badge>
              ) : (
                <Badge variant="neutral" size="sm">
                  Not uploaded
                </Badge>
              )}
              {isTranscoding && (
                <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Auto-checking status...
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {lastUpdatedLabel && (
                <span className="text-[11px] text-slate-400">Updated {lastUpdatedLabel}</span>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={statusQuery.isFetching}
                onClick={() => statusQuery.refetch()}
                leftIcon={
                  <RefreshCw
                    className={`w-3 h-3 ${statusQuery.isFetching ? "animate-spin" : ""}`}
                  />
                }
              >
                Check Status
              </Button>
            </div>
          </div>
        )}

        {/* Upload Dropzone / Picker (Video lessons only) */}
        {lesson.type === "video" && (
          <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-white space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <FileVideo className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {selectedFile ? selectedFile.name : "Upload video file to Bunny.net"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {selectedFile
                      ? `${formatFileSize(selectedFile.size)} • Ready to upload`
                      : "MP4, MOV, MKV, or WebM supported"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Choose Video
                </Button>

                {selectedFile && !isUploading && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleUpload}
                    leftIcon={<Upload className="w-3.5 h-3.5" />}
                  >
                    Upload
                  </Button>
                )}

                {isUploading && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={handleCancelUpload}
                    leftIcon={<X className="w-3.5 h-3.5" />}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>

            {isUploading && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-700">
                  <span>
                    {uploadProgress < 100
                      ? "Uploading file to server..."
                      : "Upload complete — handing off to Bunny.net..."}
                  </span>
                  <span className="tabular-nums font-semibold">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-slate-900 transition-all duration-200 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {uploadError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadMutation.isSuccess && !isUploading && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>
                  Video uploaded successfully. Bunny.net processing status will update
                  automatically.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Stream Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Stream Preview
            </h4>
            {!shouldFetchStream && currentStatus !== "ready" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShouldFetchStream(true)}
                leftIcon={<Play className="w-3.5 h-3.5" />}
              >
                Load Stream Preview
              </Button>
            )}
          </div>

          {streamQuery.isLoading ? (
            <div className="aspect-video rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-500 gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading stream preview...
            </div>
          ) : resolvedStreamUrl ? (
            <div className="space-y-2">
              <div className="aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200">
                {isDirectMediaUrl(resolvedStreamUrl) ? (
                  <video src={resolvedStreamUrl} controls className="w-full h-full" />
                ) : (
                  <iframe
                    src={resolvedStreamUrl}
                    title={lesson.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/80">
                <span className="truncate font-mono text-[11px]">{resolvedStreamUrl}</span>
                <a
                  href={resolvedStreamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-slate-800 hover:text-slate-950 shrink-0 ml-3"
                >
                  Open
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ) : streamQuery.isError ? (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              {streamQuery.error?.message || "Stream is not available yet."}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 text-center text-xs text-slate-500">
              {currentStatus === "ready"
                ? "Stream URL was not returned by the endpoint."
                : "Upload a video file or click Load Stream Preview once video processing is ready."}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
