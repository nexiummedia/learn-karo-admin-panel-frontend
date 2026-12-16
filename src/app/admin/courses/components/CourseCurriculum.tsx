"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { isApiError } from "@/services/api";
import { useCourseSections, useDeleteLesson, useDeleteSection } from "../api";
import type { NormalizedLesson, NormalizedSection } from "../types";
import { normalizeApiSections } from "../utils";
import { LessonFormModal } from "./LessonFormModal";
import { LessonRow } from "./LessonRow";
import { LessonVideoModal } from "./LessonVideoModal";
import { SectionFormModal } from "./SectionFormModal";

export interface CourseCurriculumProps {
  courseId: string;
}

type DeleteTarget =
  | { kind: "section"; section: NormalizedSection }
  | { kind: "lesson"; lesson: NormalizedLesson }
  | null;

export const CourseCurriculum: React.FC<CourseCurriculumProps> = ({ courseId }) => {
  const sectionsQuery = useCourseSections(courseId);
  const deleteSection = useDeleteSection(courseId);
  const deleteLesson = useDeleteLesson(courseId);

  const sections = useMemo(
    () => normalizeApiSections(sectionsQuery.data, courseId),
    [sectionsQuery.data, courseId]
  );

  const totalLessons = useMemo(
    () => sections.reduce((sum, sec) => sum + sec.lessons.length, 0),
    [sections]
  );

  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [sectionModalState, setSectionModalState] = useState<{
    isOpen: boolean;
    sectionToEdit: NormalizedSection | null;
  }>({ isOpen: false, sectionToEdit: null });

  const [lessonModalState, setLessonModalState] = useState<{
    isOpen: boolean;
    sectionId: string | null;
    sectionTitle?: string;
    lessonToEdit: NormalizedLesson | null;
    defaultSortOrder: number;
  }>({
    isOpen: false,
    sectionId: null,
    lessonToEdit: null,
    defaultSortOrder: 0,
  });

  const [videoModalLesson, setVideoModalLesson] = useState<NormalizedLesson | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const toggleSectionCollapse = (sectionId: string) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      if (deleteTarget.kind === "section") {
        await deleteSection.mutateAsync(deleteTarget.section.id);
      } else {
        await deleteLesson.mutateAsync({
          sectionId: deleteTarget.lesson.sectionId,
          lessonId: deleteTarget.lesson.id,
        });
      }
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        isApiError(err)
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to delete item."
      );
    }
  };

  const isDeleting = deleteSection.isPending || deleteLesson.isPending;

  return (
    <Card padding="lg" rounded="2xl" className="space-y-5">
      {/* Curriculum Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Course Curriculum</h2>
            {!sectionsQuery.isLoading && (
              <Badge variant="neutral" size="sm">
                {sections.length} {sections.length === 1 ? "Section" : "Sections"} • {totalLessons}{" "}
                {totalLessons === 1 ? "Lesson" : "Lessons"}
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Build chapters, add lessons, upload videos to Bunny.net, and manage free previews.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => sectionsQuery.refetch()}
            disabled={sectionsQuery.isFetching}
            leftIcon={
              <RefreshCw
                className={`w-3.5 h-3.5 ${sectionsQuery.isFetching ? "animate-spin" : ""}`}
              />
            }
          >
            Refresh
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setSectionModalState({ isOpen: true, sectionToEdit: null })}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Section
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {actionError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2">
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

      {sectionsQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 p-4 space-y-3 animate-pulse bg-slate-50/60"
            >
              <div className="h-4 w-48 bg-slate-200 rounded" />
              <div className="h-10 w-full bg-slate-200/70 rounded-lg" />
              <div className="h-10 w-full bg-slate-200/70 rounded-lg" />
            </div>
          ))}
        </div>
      ) : sectionsQuery.isError ? (
        <div className="p-6 rounded-xl border border-rose-200 bg-rose-50/60 text-center space-y-3">
          <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-900">Unable to load curriculum</p>
            <p className="text-xs text-slate-500">
              {sectionsQuery.error?.message || "Failed to fetch sections for this course."}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => sectionsQuery.refetch()}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Retry
          </Button>
        </div>
      ) : sections.length === 0 ? (
        <div className="py-10 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-500 flex items-center justify-center mx-auto shadow-2xs">
            <Layers className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">No curriculum sections yet</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Start by adding your first section or chapter, then populate it with video lessons,
              articles, or quizzes.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setSectionModalState({ isOpen: true, sectionToEdit: null })}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add First Section
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((section, sectionIdx) => {
            const isCollapsed = Boolean(collapsedSections[section.id]);

            return (
              <div
                key={section.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                {/* Section Header */}
                <div className="px-4 py-3.5 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="iconSm"
                      onClick={() => toggleSectionCollapse(section.id)}
                      aria-label={isCollapsed ? "Expand section" : "Collapse section"}
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </Button>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Section {sectionIdx + 1}
                        </span>
                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                          {section.title}
                        </h3>
                        {section.isFree && (
                          <Badge variant="success" size="sm">
                            Free
                          </Badge>
                        )}
                        <span className="text-[11px] text-slate-500">
                          ({section.lessons.length}{" "}
                          {section.lessons.length === 1 ? "lesson" : "lessons"})
                        </span>
                      </div>
                      {section.description && (
                        <p className="text-xs text-slate-500 line-clamp-1">{section.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setLessonModalState({
                          isOpen: true,
                          sectionId: section.id,
                          sectionTitle: section.title,
                          lessonToEdit: null,
                          defaultSortOrder: section.lessons.length,
                        })
                      }
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                      className="h-7 px-2.5 text-[11px]"
                    >
                      Add Lesson
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="iconSm"
                      onClick={() => setSectionModalState({ isOpen: true, sectionToEdit: section })}
                      title="Edit section"
                      aria-label={`Edit ${section.title}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>

                    <Button
                      type="button"
                      variant="ghostDanger"
                      size="iconSm"
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteTarget({ kind: "section", section });
                      }}
                      title="Delete section"
                      aria-label={`Delete ${section.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Section Lessons */}
                {!isCollapsed && (
                  <div>
                    {section.lessons.length === 0 ? (
                      <div className="px-4 py-6 text-center space-y-2">
                        <BookOpen className="w-4 h-4 text-slate-300 mx-auto" />
                        <p className="text-xs text-slate-500">No lessons in this section yet.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {section.lessons.map((lesson, lIdx) => (
                          <LessonRow
                            key={lesson.id}
                            courseId={courseId}
                            lesson={lesson}
                            index={lIdx}
                            onEdit={(item) =>
                              setLessonModalState({
                                isOpen: true,
                                sectionId: section.id,
                                sectionTitle: section.title,
                                lessonToEdit: item,
                                defaultSortOrder: item.sortOrder,
                              })
                            }
                            onDeleteRequest={(item) => {
                              setDeleteError(null);
                              setDeleteTarget({ kind: "lesson", lesson: item });
                            }}
                            onOpenVideo={(item) => setVideoModalLesson(item)}
                            onError={(msg) => setActionError(msg)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Section Create/Edit Modal */}
      {sectionModalState.isOpen && (
        <SectionFormModal
          key={sectionModalState.sectionToEdit?.id ?? "new-section"}
          courseId={courseId}
          isOpen={sectionModalState.isOpen}
          onClose={() => setSectionModalState({ isOpen: false, sectionToEdit: null })}
          sectionToEdit={sectionModalState.sectionToEdit}
          defaultSortOrder={sections.length}
        />
      )}

      {/* Lesson Create/Edit Modal */}
      {lessonModalState.isOpen && (
        <LessonFormModal
          key={
            lessonModalState.lessonToEdit?.id ??
            `new-lesson-${lessonModalState.sectionId ?? "section"}`
          }
          courseId={courseId}
          sectionId={lessonModalState.sectionId}
          sectionTitle={lessonModalState.sectionTitle}
          isOpen={lessonModalState.isOpen}
          onClose={() =>
            setLessonModalState((prev) => ({ ...prev, isOpen: false, lessonToEdit: null }))
          }
          lessonToEdit={lessonModalState.lessonToEdit}
          defaultSortOrder={lessonModalState.defaultSortOrder}
        />
      )}

      {/* Bunny Video Upload, Status Polling & Stream Preview Modal */}
      {videoModalLesson && (
        <LessonVideoModal
          key={videoModalLesson.id}
          courseId={courseId}
          lesson={videoModalLesson}
          isOpen={Boolean(videoModalLesson)}
          onClose={() => setVideoModalLesson(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title={deleteTarget?.kind === "section" ? "Delete Section" : "Delete Lesson"}
        description="This action cannot be undone."
        maxWidth="sm"
      >
        <div className="space-y-4">
          {deleteError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {deleteError}
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            {deleteTarget?.kind === "section" ? (
              <>
                Are you sure you want to delete section{" "}
                <strong className="text-slate-900">{deleteTarget.section.title}</strong> and its{" "}
                {deleteTarget.section.lessons.length} lesson(s)?
              </>
            ) : (
              <>
                Are you sure you want to delete lesson{" "}
                <strong className="text-slate-900">{deleteTarget?.lesson.title}</strong>?
              </>
            )}
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
};
