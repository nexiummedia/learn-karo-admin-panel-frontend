"use client";

import React, { useState, type FormEvent } from "react";
import { AlertCircle, FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { isApiError } from "@/services/api";
import { useCreateCategory } from "../api";
import { createCategorySchema } from "../schemas";
import type { CategoryViewModel } from "../types";
import { slugifyCategoryName } from "../utils";

export interface CreateCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCategories: CategoryViewModel[];
  onSuccess?: (categoryName: string) => void;
}

export const CreateCategoryModal: React.FC<CreateCategoryModalProps> = ({
  isOpen,
  onClose,
  existingCategories,
  onSuccess,
}) => {
  const createMutation = useCreateCategory();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [iconUrl, setIconUrl] = useState("");
  const [parentId, setParentId] = useState("");
  const [sortOrder, setSortOrder] = useState("0");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const resetForm = () => {
    setName("");
    setSlug("");
    setSlugManuallyEdited(false);
    setDescription("");
    setIconUrl("");
    setParentId("");
    setSortOrder("0");
    setFieldErrors({});
    setSubmitError(null);
  };

  const handleClose = () => {
    if (createMutation.isPending) return;
    resetForm();
    onClose();
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugManuallyEdited) {
      setSlug(slugifyCategoryName(value));
    }
    if (fieldErrors.name) {
      setFieldErrors((prev) => ({ ...prev, name: "" }));
    }
  };

  const handleSlugChange = (value: string) => {
    setSlugManuallyEdited(true);
    setSlug(value);
    if (fieldErrors.slug) {
      setFieldErrors((prev) => ({ ...prev, slug: "" }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const parsedSortOrder = sortOrder.trim() === "" ? 0 : Number(sortOrder);
    const parsed = createCategorySchema.safeParse({
      name,
      slug,
      description,
      icon_url: iconUrl,
      parent_id: parentId,
      sort_order: parsedSortOrder,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (key && !nextErrors[String(key)]) {
          nextErrors[String(key)] = issue.message;
        }
      });
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});

    try {
      const created = await createMutation.mutateAsync({
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        icon_url: parsed.data.icon_url || null,
        parent_id: parsed.data.parent_id ? parsed.data.parent_id : null,
        sort_order: parsed.data.sort_order,
      });

      resetForm();
      onClose();
      onSuccess?.(created.name || parsed.data.name);
    } catch (err) {
      if (isApiError(err)) {
        setSubmitError(err.message);
      } else {
        setSubmitError(err instanceof Error ? err.message : "Failed to create category.");
      }
    }
  };

  const parentOptions = [
    { value: "", label: "None (Top-Level Category)" },
    ...existingCategories.map((cat) => ({
      value: cat.id,
      label: cat.name,
    })),
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Category"
      description="Organize courses under structured top-level or nested categories."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {submitError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Category Name *"
            placeholder="e.g. Educational"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            error={fieldErrors.name}
            required
            autoFocus
          />

          <Input
            label="Slug *"
            placeholder="e.g. educational"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            error={fieldErrors.slug}
            helperText="URL-friendly identifier"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="category-description"
            className="block text-xs font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="category-description"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: "" }));
              }
            }}
            placeholder="Brief description of what courses belong in this category..."
            className={`w-full text-xs sm:text-sm bg-white border rounded-lg px-3.5 py-2 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none ${
              fieldErrors.description
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10"
                : "border-slate-200 hover:border-slate-300 focus:border-slate-900 focus:ring-slate-900/10"
            }`}
          />
          {fieldErrors.description && (
            <p className="text-[11px] text-rose-600 font-medium">{fieldErrors.description}</p>
          )}
        </div>

        <Input
          label="Icon URL"
          type="url"
          placeholder="https://example.com/icon.png"
          value={iconUrl}
          onChange={(e) => {
            setIconUrl(e.target.value);
            if (fieldErrors.icon_url) {
              setFieldErrors((prev) => ({ ...prev, icon_url: "" }));
            }
          }}
          error={fieldErrors.icon_url}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Parent Category"
            options={parentOptions}
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
          />

          <Input
            label="Sort Order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              if (fieldErrors.sort_order) {
                setFieldErrors((prev) => ({ ...prev, sort_order: "" }));
              }
            }}
            error={fieldErrors.sort_order}
            helperText="Lower numbers appear first"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={createMutation.isPending}
            leftIcon={<FolderPlus className="w-3.5 h-3.5" />}
          >
            Create Category
          </Button>
        </div>
      </form>
    </Modal>
  );
};
