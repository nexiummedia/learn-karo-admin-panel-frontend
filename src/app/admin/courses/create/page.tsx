/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Languages,
  RefreshCw,
  Sparkles,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { Select } from "@/components/ui/Select";
import { isApiError } from "@/services/api";
import { useAccessToken, useAuthHasHydrated, useIsAuthenticated } from "@/stores/useAuthStore";
import { useCategories } from "../../categories/api";
import { buildCategoryViewModels, extractCategoriesFromResponse } from "../../categories/utils";
import { useCreateCourse } from "../api";
import {
  COURSE_CURRENCIES,
  COURSE_DIFFICULTIES,
  COURSE_LANGUAGES,
  COURSE_LIMITS,
  CREATE_COURSE_STEPS,
  DEFAULT_COURSE_FORM_VALUES,
} from "../constants";
import { step1Schema, step2Schema } from "../schemas";
import type {
  CourseCurrency,
  CourseDifficulty,
  CourseLanguage,
  CreateCoursePayload,
} from "../types";
import { calculateDiscountPercentage, formatCurrency, isValidUrl, stripHtmlTags } from "../utils";

export default function CreateCoursePage() {
  const hasHydrated = useAuthHasHydrated();
  const isAuthenticated = useIsAuthenticated();
  const accessToken = useAccessToken();
  const canFetchCategories = hasHydrated && isAuthenticated && Boolean(accessToken);

  // MUI Stepper zero-based index: 0 = Details, 1 = Media & Pricing, 2 = Review & Create
  const [activeStep, setActiveStep] = useState(0);

  // Step 1 State
  const [title, setTitle] = useState(DEFAULT_COURSE_FORM_VALUES.title);
  const [shortDescription, setShortDescription] = useState(
    DEFAULT_COURSE_FORM_VALUES.short_description
  );
  const [categoryId, setCategoryId] = useState(DEFAULT_COURSE_FORM_VALUES.category_id);
  const [language, setLanguage] = useState<CourseLanguage>(DEFAULT_COURSE_FORM_VALUES.language);
  const [difficulty, setDifficulty] = useState<CourseDifficulty>(
    DEFAULT_COURSE_FORM_VALUES.difficulty
  );
  const [description, setDescription] = useState(DEFAULT_COURSE_FORM_VALUES.description);

  // Step 2 State
  const [thumbnailUrl, setThumbnailUrl] = useState(DEFAULT_COURSE_FORM_VALUES.thumbnail_url);
  const [thumbnailPreviewError, setThumbnailPreviewError] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState(
    DEFAULT_COURSE_FORM_VALUES.preview_video_url
  );
  const [isFree, setIsFree] = useState<boolean>(DEFAULT_COURSE_FORM_VALUES.is_free);
  const [currency, setCurrency] = useState<CourseCurrency>(DEFAULT_COURSE_FORM_VALUES.currency);
  const [price, setPrice] = useState(DEFAULT_COURSE_FORM_VALUES.price);
  const [discountedPrice, setDiscountedPrice] = useState(
    DEFAULT_COURSE_FORM_VALUES.discounted_price
  );

  // Submission & Errors State
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdCourseId, setCreatedCourseId] = useState<string | null>(null);

  // API Hooks
  const categoriesQuery = useCategories({ enabled: canFetchCategories });
  const createCourseMutation = useCreateCourse();

  const categories = useMemo(() => {
    const raw = extractCategoriesFromResponse(categoriesQuery.data);
    return buildCategoryViewModels(raw).filter((cat) => cat.isActive);
  }, [categoriesQuery.data]);

  const categoryOptions = useMemo(() => {
    if (categoriesQuery.isLoading || !canFetchCategories) {
      return [{ value: "", label: "Loading categories..." }];
    }
    if (categories.length === 0) {
      return [{ value: "", label: "No active categories found" }];
    }
    return [
      { value: "", label: "Select a category..." },
      ...categories.map((cat) => ({
        value: cat.id,
        label: cat.parentName ? `${cat.parentName} / ${cat.name}` : cat.name,
      })),
    ];
  }, [categories, categoriesQuery.isLoading, canFetchCategories]);

  const selectedCategoryName = useMemo(() => {
    const found = categories.find((c) => c.id === categoryId);
    return found?.name || "Uncategorized";
  }, [categories, categoryId]);

  const clearFieldError = (field: string) => {
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateStep1 = (): boolean => {
    const result = step1Schema.safeParse({
      title,
      short_description: shortDescription,
      category_id: categoryId,
      language,
      difficulty,
      description,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path[0];
        if (path && !nextErrors[String(path)]) {
          nextErrors[String(path)] = issue.message;
        }
      });
      setFormErrors(nextErrors);
      return false;
    }

    setFormErrors({});
    return true;
  };

  const validateStep2 = (): boolean => {
    const result = step2Schema.safeParse({
      thumbnail_url: thumbnailUrl,
      preview_video_url: previewVideoUrl,
      is_free: isFree,
      currency,
      price,
      discounted_price: discountedPrice,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path[0];
        if (path && !nextErrors[String(path)]) {
          nextErrors[String(path)] = issue.message;
        }
      });
      setFormErrors(nextErrors);
      return false;
    }

    setFormErrors({});
    return true;
  };

  const handleNextStep = () => {
    setSubmitError(null);
    if (activeStep === 0 && validateStep1()) {
      setActiveStep(1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (activeStep === 1 && validateStep2()) {
      setActiveStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevStep = () => {
    setFormErrors({});
    setSubmitError(null);
    setActiveStep((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep === activeStep || isSubmitting) return;
    setSubmitError(null);
    if (targetStep < activeStep) {
      setFormErrors({});
      setActiveStep(targetStep);
      return;
    }
    if (targetStep === 1 && validateStep1()) {
      setActiveStep(1);
    } else if (targetStep === 2 && validateStep1() && validateStep2()) {
      setActiveStep(2);
    }
  };

  const resetForm = () => {
    setTitle(DEFAULT_COURSE_FORM_VALUES.title);
    setShortDescription(DEFAULT_COURSE_FORM_VALUES.short_description);
    setCategoryId(DEFAULT_COURSE_FORM_VALUES.category_id);
    setLanguage(DEFAULT_COURSE_FORM_VALUES.language);
    setDifficulty(DEFAULT_COURSE_FORM_VALUES.difficulty);
    setDescription(DEFAULT_COURSE_FORM_VALUES.description);
    setThumbnailUrl(DEFAULT_COURSE_FORM_VALUES.thumbnail_url);
    setThumbnailPreviewError(false);
    setPreviewVideoUrl(DEFAULT_COURSE_FORM_VALUES.preview_video_url);
    setIsFree(DEFAULT_COURSE_FORM_VALUES.is_free);
    setCurrency(DEFAULT_COURSE_FORM_VALUES.currency);
    setPrice(DEFAULT_COURSE_FORM_VALUES.price);
    setDiscountedPrice(DEFAULT_COURSE_FORM_VALUES.discounted_price);
    setFormErrors({});
    setSubmitError(null);
    setActiveStep(0);
  };

  const handleCreateCourse = async () => {
    setSubmitError(null);
    if (!validateStep1() || !validateStep2()) {
      return;
    }

    const numericPrice = isFree ? 0 : Number(price);
    const numericDiscounted = isFree
      ? 0
      : discountedPrice.trim() !== ""
        ? Number(discountedPrice)
        : 0;

    const payload: CreateCoursePayload = {
      title: title.trim(),
      description: description.trim(),
      short_description: shortDescription.trim(),
      category_id: categoryId,
      price: numericPrice,
      discounted_price: numericDiscounted,
      is_free: isFree,
      currency,
      language,
      difficulty,
      ...(thumbnailUrl.trim() ? { thumbnail_url: thumbnailUrl.trim() } : {}),
      ...(previewVideoUrl.trim() ? { preview_video_url: previewVideoUrl.trim() } : {}),
    };

    try {
      const created = await createCourseMutation.mutateAsync(payload);
      resetForm();
      setCreatedCourseId(created?.id ?? "created");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (isApiError(err)) {
        setSubmitError(err.message);
      } else {
        setSubmitError(err instanceof Error ? err.message : "Failed to create course.");
      }
    }
  };

  const isSubmitting = createCourseMutation.isPending;
  const numericDiscountAmount =
    !isFree && discountedPrice.trim() !== "" ? Math.max(0, Number(discountedPrice) || 0) : 0;
  const effectiveSellingPrice = Math.max(0, Number(price || 0) - numericDiscountAmount);
  const discountPercentage = !isFree
    ? calculateDiscountPercentage(price, numericDiscountAmount)
    : 0;
  const hasVisibleErrors = Object.values(formErrors).some(Boolean);

  return (
    <div className="w-full space-y-6">
      {/* MUI Stepper */}
      <Card padding="sm" className="sm:px-6 sm:py-5">
        <Stepper
          activeStep={activeStep}
          alternativeLabel
          sx={{
            "& .MuiStepConnector-line": {
              borderColor: "#e2e8f0",
              borderTopWidth: 2,
            },
            "& .MuiStepConnector-root.Mui-active .MuiStepConnector-line, & .MuiStepConnector-root.Mui-completed .MuiStepConnector-line":
              {
                borderColor: "#0f172a",
              },
            "& .MuiStepIcon-root": {
              color: "#e2e8f0",
              fontSize: "1.5rem",
            },
            "& .MuiStepIcon-text": {
              fill: "#475569",
              fontSize: "0.75rem",
              fontWeight: 600,
            },
            "& .MuiStepIcon-root.Mui-active": {
              color: "#0f172a",
            },
            "& .MuiStepIcon-root.Mui-active .MuiStepIcon-text": {
              fill: "#ffffff",
            },
            "& .MuiStepIcon-root.Mui-completed": {
              color: "#10b981",
            },
          }}
        >
          {CREATE_COURSE_STEPS.map((step, index) => (
            <Step
              key={step.label}
              onClick={() => handleStepClick(index)}
              className="cursor-pointer"
            >
              <StepLabel
                optional={
                  <span className="hidden sm:block text-[11px] text-slate-400 mt-0.5">
                    {step.description}
                  </span>
                }
              >
                <span
                  className={`text-xs font-semibold ${
                    activeStep === index
                      ? "text-slate-900"
                      : activeStep > index
                        ? "text-emerald-700"
                        : "text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Card>

      {/* Success Banner */}
      {createdCourseId && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold">Course created successfully!</p>
              <p className="text-xs text-emerald-700">
                All fields have been cleared. You can create another course or view it now.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {createdCourseId !== "created" && (
              <Link href={`/admin/courses/${createdCourseId}`} prefetch>
                <Button variant="outline" size="xs" className="border-emerald-300 bg-white">
                  View Course
                </Button>
              </Link>
            )}
            <Link href="/admin/courses" prefetch>
              <Button variant="outline" size="xs" className="border-emerald-300 bg-white">
                All Courses
              </Button>
            </Link>
            <Button
              variant="link"
              onClick={() => setCreatedCourseId(null)}
              className="text-emerald-700 font-semibold hover:text-emerald-900"
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {/* Validation or API Error Banner */}
      {(hasVisibleErrors || submitError) && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{submitError || "Please fix the highlighted fields before continuing."}</span>
        </div>
      )}

      {/* STEP 1: COURSE DETAILS */}
      {activeStep === 0 && (
        <Card padding="lg" className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Course Details</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Define your course title, summary, category, language, and rich curriculum overview.
            </p>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="course-title" className="text-xs font-medium text-slate-700">
                Course Title <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-mono ${
                  title.length > COURSE_LIMITS.TITLE_MAX
                    ? "text-rose-600 font-bold"
                    : "text-slate-400"
                }`}
              >
                {title.length}/{COURSE_LIMITS.TITLE_MAX}
              </span>
            </div>
            <Input
              id="course-title"
              value={title}
              maxLength={COURSE_LIMITS.TITLE_MAX}
              onChange={(e) => {
                setTitle(e.target.value);
                clearFieldError("title");
              }}
              placeholder="e.g. Full Stack Next.js & React 19 Mastery"
              error={formErrors.title}
            />
          </div>

          {/* Short Description */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="short-description" className="text-xs font-medium text-slate-700">
                Short Description <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-mono ${
                  shortDescription.length > COURSE_LIMITS.SHORT_DESCRIPTION_MAX
                    ? "text-rose-600 font-bold"
                    : "text-slate-400"
                }`}
              >
                {shortDescription.length}/{COURSE_LIMITS.SHORT_DESCRIPTION_MAX}
              </span>
            </div>
            <Input
              id="short-description"
              value={shortDescription}
              maxLength={COURSE_LIMITS.SHORT_DESCRIPTION_MAX}
              onChange={(e) => {
                setShortDescription(e.target.value);
                clearFieldError("short_description");
              }}
              placeholder="Concise 1–2 line tagline shown on course cards..."
              error={formErrors.short_description}
            />
          </div>

          {/* Category + Language + Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Select
                label="Category *"
                options={categoryOptions}
                value={categoryId}
                disabled={categoriesQuery.isLoading}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  clearFieldError("category_id");
                }}
                error={formErrors.category_id}
              />
              {categoriesQuery.isError ? (
                <div className="flex items-center justify-between text-[11px] text-rose-600">
                  <span>Failed to load categories.</span>
                  <Button
                    variant="link"
                    onClick={() => categoriesQuery.refetch()}
                    leftIcon={<RefreshCw className="w-3 h-3" />}
                    className="text-rose-700"
                  >
                    Retry
                  </Button>
                </div>
              ) : !categoriesQuery.isLoading && categories.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  No categories available.{" "}
                  <Link
                    href="/admin/categories"
                    className="font-semibold text-slate-800 hover:underline"
                  >
                    Create one first
                  </Link>
                  .
                </p>
              ) : null}
            </div>

            <Select
              label="Language *"
              options={COURSE_LANGUAGES}
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value as CourseLanguage);
                clearFieldError("language");
              }}
              error={formErrors.language}
            />

            <Select
              label="Difficulty Level *"
              options={COURSE_DIFFICULTIES}
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value as CourseDifficulty);
                clearFieldError("difficulty");
              }}
              error={formErrors.difficulty}
            />
          </div>

          {/* Rich Text Description */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <RichTextEditor
              value={description}
              onChange={(html) => {
                setDescription(html);
                clearFieldError("description");
              }}
              error={formErrors.description}
            />
            {formErrors.description && (
              <p className="text-[11px] font-medium text-rose-600">{formErrors.description}</p>
            )}
          </div>
        </Card>
      )}

      {/* STEP 2: MEDIA & PRICING */}
      {activeStep === 1 && (
        <Card padding="lg" className="space-y-7">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Media & Pricing</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Attach cover thumbnail and preview video URLs, then configure pricing.
            </p>
          </div>

          {/* Thumbnail & Preview Video */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
            <div className="lg:col-span-3 space-y-4">
              <Input
                label="Thumbnail Image URL"
                type="url"
                leftIcon={<ImageIcon className="w-4 h-4" />}
                value={thumbnailUrl}
                onChange={(e) => {
                  setThumbnailUrl(e.target.value);
                  setThumbnailPreviewError(false);
                  clearFieldError("thumbnail_url");
                }}
                placeholder="https://cdn.example.com/courses/cover.jpg"
                helperText="Recommended 1280 × 720 (16:9) image URL"
                error={formErrors.thumbnail_url}
              />

              <Input
                label="Preview Video URL"
                type="url"
                leftIcon={<Video className="w-4 h-4" />}
                value={previewVideoUrl}
                onChange={(e) => {
                  setPreviewVideoUrl(e.target.value);
                  clearFieldError("preview_video_url");
                }}
                placeholder="https://iframe.mediadelivery.net/... (Bunny.net, YouTube, Vimeo)"
                helperText="Optional intro or trailer video shown to prospective learners"
                error={formErrors.preview_video_url}
              />
            </div>

            {/* Live Thumbnail Preview Box */}
            <div className="lg:col-span-2">
              <p className="text-xs font-medium text-slate-700 mb-1.5">Thumbnail Preview</p>
              <div className="aspect-video rounded-xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                {thumbnailUrl.trim() && isValidUrl(thumbnailUrl) && !thumbnailPreviewError ? (
                  <img
                    src={thumbnailUrl.trim()}
                    alt="Course thumbnail preview"
                    onError={() => setThumbnailPreviewError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4 text-slate-400 space-y-1">
                    <ImageIcon className="w-6 h-6 mx-auto opacity-60" />
                    <p className="text-[11px]">
                      {thumbnailPreviewError
                        ? "Unable to load preview from URL"
                        : "Enter a valid image URL to preview"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pricing Model */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <label className="block text-xs font-medium text-slate-700">
              Pricing Model <span className="text-rose-500">*</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card
                padding="sm"
                onClick={() => {
                  setIsFree(false);
                  clearFieldError("price");
                  clearFieldError("discounted_price");
                }}
                className={`cursor-pointer border-2 transition-all flex items-start gap-3 ${
                  !isFree
                    ? "border-slate-900 bg-slate-50/70"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 ${
                    !isFree ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300"
                  }`}
                >
                  {!isFree && <Check className="w-2.5 h-2.5" />}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Paid Course</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Charge students a set fee with an optional flat discount amount.
                  </p>
                </div>
              </Card>

              <Card
                padding="sm"
                onClick={() => {
                  setIsFree(true);
                  clearFieldError("price");
                  clearFieldError("discounted_price");
                }}
                className={`cursor-pointer border-2 transition-all flex items-start gap-3 ${
                  isFree
                    ? "border-slate-900 bg-slate-50/70"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 ${
                    isFree ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300"
                  }`}
                >
                  {isFree && <Check className="w-2.5 h-2.5" />}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Free Course</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Open enrollment with zero fee (`price: 0`, `is_free: true`).
                  </p>
                </div>
              </Card>
            </div>

            {!isFree && (
              <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Select
                    label="Currency *"
                    options={COURSE_CURRENCIES}
                    value={currency}
                    onChange={(e) => {
                      setCurrency(e.target.value as CourseCurrency);
                      clearFieldError("currency");
                    }}
                    error={formErrors.currency}
                  />

                  <Input
                    label={`Actual Price (${currency}) *`}
                    type="number"
                    min={0}
                    placeholder="5000"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      clearFieldError("price");
                    }}
                    error={formErrors.price}
                  />

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="discounted-price"
                        className="text-xs font-medium text-slate-700"
                      >
                        Discount Amount ({currency})
                      </label>
                      {discountPercentage > 0 && (
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          {discountPercentage}% OFF
                        </span>
                      )}
                    </div>
                    <Input
                      id="discounted-price"
                      type="number"
                      min={0}
                      placeholder="200"
                      value={discountedPrice}
                      onChange={(e) => {
                        setDiscountedPrice(e.target.value);
                        clearFieldError("discounted_price");
                      }}
                      error={formErrors.discounted_price}
                    />
                  </div>
                </div>

                {price && Number(price) > 0 && (
                  <div className="text-xs text-slate-600 flex items-center gap-1.5 flex-wrap">
                    <Sparkles className="w-3.5 h-3.5 text-slate-600" />
                    <span>
                      Learner checkout price:{" "}
                      <strong className="text-slate-900 font-bold">
                        {formatCurrency(effectiveSellingPrice, currency)}
                      </strong>
                      {numericDiscountAmount > 0 && (
                        <>
                          {" "}
                          <del className="text-slate-400">
                            {formatCurrency(price, currency)}
                          </del>{" "}
                          <span className="text-emerald-700 font-medium">
                            (Save {formatCurrency(numericDiscountAmount, currency)})
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* STEP 3: REVIEW & CREATE */}
      {activeStep === 2 && (
        <Card padding="lg" className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Review & Create</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Confirm your course configuration before saving as draft or publishing live.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row gap-5 items-start">
            <div className="w-full md:w-64 aspect-video rounded-lg bg-slate-200/70 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
              {thumbnailUrl.trim() && isValidUrl(thumbnailUrl) && !thumbnailPreviewError ? (
                <img
                  src={thumbnailUrl.trim()}
                  alt={title || "Course preview"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-3 text-slate-400">
                  <ImageIcon className="w-7 h-7 mx-auto mb-1 opacity-50" />
                  <span className="text-[11px]">No thumbnail URL</span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral" size="sm">
                  {selectedCategoryName}
                </Badge>
                <Badge variant="info" size="sm" className="capitalize">
                  {difficulty}
                </Badge>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                  <Languages className="w-3 h-3 text-slate-400" />
                  {language.toUpperCase()}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 leading-snug">
                {title || "Untitled Course"}
              </h3>

              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                {shortDescription}
              </p>

              <p className="text-xs text-slate-500 line-clamp-2">{stripHtmlTags(description)}</p>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-700 font-medium">
                {isFree ? (
                  <Badge variant="success" size="sm">
                    Free Course
                  </Badge>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <strong className="text-slate-900 text-sm">
                      {formatCurrency(effectiveSellingPrice, currency)}
                    </strong>
                    {numericDiscountAmount > 0 && (
                      <>
                        <del className="text-slate-400 text-xs">
                          {formatCurrency(price, currency)}
                        </del>
                        {discountPercentage > 0 && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            {discountPercentage}% OFF
                          </span>
                        )}
                      </>
                    )}
                  </div>
                )}

                {previewVideoUrl.trim() && (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Video className="w-3.5 h-3.5 text-slate-400" />
                    Preview video attached
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Action Buttons Directly Below Card */}
      <div className="flex items-center justify-between pt-1 pb-10">
        <div>
          {activeStep === 0 ? (
            <Link href="/admin/courses" prefetch>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Back to Courses
              </Button>
            </Link>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={handlePrevStep}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Previous Step
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeStep < 2 ? (
            <Button
              variant="primary"
              size="sm"
              onClick={handleNextStep}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Continue
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled={isSubmitting}
              isLoading={isSubmitting}
              onClick={handleCreateCourse}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Create Course
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
