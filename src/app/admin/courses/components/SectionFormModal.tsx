"use client";

import React, { useState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Switch } from "@/components/ui/Switch";
import { isApiError } from "@/services/api";
import { useCreateSection, useUpdateSection } from "../api";
import { sectionSchema } from "../schemas";
import type { NormalizedSection } from "../types";

export interface SectionFormModalProps {
  courseId: string;
  isOpen: boolean;
  onClose: () => void;
  sectionToEdit?: NormalizedSection | null;
  defaultSortOrder?: number;
}

export const SectionFormModal: React.FC<SectionFormModalProps> = ({
  courseId,
  isOpen,
  onClose,
  sectionToEdit,
  defaultSortOrder = 0,
}) => {
  const isEditing = Boolean(sectionToEdit);
  const createSection = useCreateSection(courseId);
  const updateSection = useUpdateSection(courseId);

  const [title, setTitle] = useState(sectionToEdit?.title ?? "");
  const [description, setDescription] = useState(sectionToEdit?.description ?? "");
  const [sortOrder, setSortOrder] = useState(
    sectionToEdit ? String(sectionToEdit.sortOrder) : String(defaultSortOrder)
  );
  const [isFree, setIsFree] = useState(sectionToEdit?.isFree ?? false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isPending = createSection.isPending || updateSection.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsed = sectionSchema.safeParse({
      title,
      description,
      sort_order: sortOrder,
      is_free: isFree,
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
    const payload = {
      title: parsed.data.title,
      description: parsed.data.description?.trim() ? parsed.data.description.trim() : null,
      sort_order: parsed.data.sort_order,
      is_free: parsed.data.is_free,
    };

    try {
      if (sectionToEdit) {
        await updateSection.mutateAsync({ sectionId: sectionToEdit.id, payload });
      } else {
        await createSection.mutateAsync(payload);
      }
      onClose();
    } catch (err) {
      setSubmitError(
        isApiError(err)
          ? err.message
          : err instanceof Error
            ? err.message
            : "Failed to save section."
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isPending && onClose()}
      title={isEditing ? "Edit Section" : "Add Curriculum Section"}
      description="Organize your course into structured modules or chapters."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {submitError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <Input
          label="Section Title *"
          placeholder="e.g., Module 1: Getting Started"
          maxLength={200}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
          }}
          error={errors.title}
        />

        <div className="space-y-1.5">
          <label htmlFor="section-description" className="block text-xs font-medium text-slate-700">
            Description (Optional)
          </label>
          <textarea
            id="section-description"
            rows={3}
            placeholder="Brief overview of what students learn in this section..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-xs sm:text-sm bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-3.5 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <Input
            label="Sort Order"
            type="number"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              if (errors.sort_order) setErrors((prev) => ({ ...prev, sort_order: "" }));
            }}
            error={errors.sort_order}
            helperText="Lower numbers appear first."
          />

          <div className="pb-2">
            <Switch checked={isFree} onCheckedChange={setIsFree} label="Free Preview Section" />
          </div>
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
            {isEditing ? "Save Changes" : "Create Section"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
