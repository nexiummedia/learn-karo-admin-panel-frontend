/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileEdit,
  Globe,
  IndianRupee,
  LayoutGrid,
  List,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { DataTable, type ColumnDef } from "@/components/ui/DataTable";
import { useDebounce } from "@/hooks/useDebounce";
import { useAccessToken, useAuthHasHydrated, useIsAuthenticated } from "@/stores/useAuthStore";
import { useCourses, useDeleteCourse, usePublishCourse } from "./api";
import { COURSE_CATEGORIES } from "./constants";
import type { CourseStatus, NormalizedCourse } from "./types";
import { extractCoursesFromResponse, formatCurrency, normalizeApiCourse } from "./utils";
import { CourseCard } from "./components/CourseCard";
import { CourseCardSkeleton } from "./components/CourseCardSkeleton";

type StatusFilter = "all" | CourseStatus;
type ViewMode = "grid" | "table";

export default function CoursesPage() {
  const hasHydrated = useAuthHasHydrated();
  const isAuthenticated = useIsAuthenticated();
  const accessToken = useAccessToken();
  const canFetch = hasHydrated && isAuthenticated && Boolean(accessToken);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<NormalizedCourse | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const coursesQuery = useCourses(undefined, { enabled: canFetch });
  const publishMutation = usePublishCourse();
  const deleteMutation = useDeleteCourse();

  const courses = useMemo<NormalizedCourse[]>(() => {
    const rawList = extractCoursesFromResponse(coursesQuery.data);
    return rawList.map((item, idx) => normalizeApiCourse(item, idx));
  }, [coursesQuery.data]);

  // Dynamic category options combining presets and any live backend categories
  const categoryOptions = useMemo(() => {
    const unique = new Set<string>(COURSE_CATEGORIES);
    courses.forEach((c) => {
      if (c.category) unique.add(c.category);
    });
    return [
      { value: "all", label: "All Categories" },
      ...Array.from(unique).map((cat) => ({
        value: cat.toLowerCase(),
        label: cat,
      })),
    ];
  }, [courses]);

  const statusCounts = useMemo(() => {
    let published = 0;
    let draft = 0;
    let paid = 0;
    for (const c of courses) {
      if (c.status === "Published") published++;
      else if (c.status === "Draft") draft++;
      if (c.pricingType === "paid") paid++;
    }
    return {
      total: courses.length,
      published,
      draft,
      paid,
    };
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesSearch =
        !query ||
        c.title.toLowerCase().includes(query) ||
        c.subheading.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query) ||
        c.instructor.toLowerCase().includes(query);

      const matchesStatus = statusFilter === "all" || c.status === statusFilter;
      const matchesCategory =
        categoryFilter === "all" || c.category.toLowerCase() === categoryFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [courses, debouncedSearch, statusFilter, categoryFilter]);

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== "all" || categoryFilter !== "all";

  const handlePublish = useCallback(
    async (course: NormalizedCourse) => {
      setActionError(null);
      setPublishingId(course.id);
      try {
        await publishMutation.mutateAsync(course.id);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : "Failed to publish course.");
      } finally {
        setPublishingId(null);
      }
    },
    [publishMutation]
  );

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(courseToDelete.id);
      setCourseToDelete(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete course.");
    }
  };

  const tableColumns = useMemo<ColumnDef<NormalizedCourse>[]>(
    () => [
      {
        key: "title",
        header: "Course",
        sortable: true,
        cell: (row) => (
          <div className="flex items-center gap-3 min-w-[220px]">
            <div className="w-14 h-9 rounded-lg bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center">
              {row.coverImage ? (
                <img src={row.coverImage} alt={row.title} className="w-full h-full object-cover" />
              ) : (
                <BookOpen className="w-3.5 h-3.5 text-slate-400" />
              )}
            </div>
            <div className="min-w-0">
              <Link
                href={`/admin/courses/${row.id}`}
                prefetch
                className="text-xs font-semibold text-slate-900 hover:underline truncate max-w-[260px] block"
              >
                {row.title}
              </Link>
              <p className="text-[11px] text-slate-400 truncate max-w-[260px]">
                {row.subheading || row.instructor || row.category}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "category",
        header: "Category",
        sortable: true,
        cell: (row) => (
          <span className="text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200/70 px-2 py-0.5 rounded-md">
            {row.category}
          </span>
        ),
      },
      {
        key: "discountPrice",
        header: "Pricing",
        sortable: true,
        cell: (row) =>
          row.pricingType === "free" ? (
            <Badge variant="success" size="sm">
              Free
            </Badge>
          ) : (
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs font-semibold text-slate-900">
                {formatCurrency(row.discountPrice)}
              </span>
              {row.discountPercent > 0 && (
                <del className="text-[11px] text-slate-400">{formatCurrency(row.actualPrice)}</del>
              )}
            </div>
          ),
      },
      {
        key: "accessType",
        header: "Access",
        cell: (row) => (
          <span className="text-xs text-slate-600">
            {row.accessType === "lifetime" ? "Lifetime" : `${row.accessDurationDays} Days`}
          </span>
        ),
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        cell: (row) => (
          <Badge
            variant={
              row.status === "Published"
                ? "success"
                : row.status === "Draft"
                  ? "warning"
                  : "neutral"
            }
            size="sm"
            dot
          >
            {row.status}
          </Badge>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        align: "right",
        cell: (row) => (
          <div className="inline-flex items-center justify-end gap-1.5">
            <Link href={`/admin/courses/${row.id}`} prefetch>
              <Button
                size="xs"
                variant="ghost"
                rightIcon={<ArrowUpRight className="w-3 h-3" />}
                className="h-7 px-2 text-[11px]"
              >
                View
              </Button>
            </Link>
            {row.status === "Draft" && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                isLoading={publishingId === row.id}
                onClick={() => handlePublish(row)}
                leftIcon={<Globe className="w-3 h-3" />}
                className="h-7 px-2 text-[11px]"
              >
                Publish
              </Button>
            )}
            <Button
              variant="ghostDanger"
              size="iconSm"
              onClick={() => setCourseToDelete(row)}
              title="Delete course"
              aria-label={`Delete ${row.title}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [publishingId, handlePublish]
  );

  const isLoading = !canFetch || coursesQuery.isLoading;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Course Management</h1>
            {!isLoading && (
              <span className="text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full shadow-2xs">
                {courses.length} {courses.length === 1 ? "course" : "courses"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage published curriculum, draft programs, pricing tiers, and learner access.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => coursesQuery.refetch()}
            disabled={coursesQuery.isFetching}
            title="Refresh courses"
            leftIcon={
              <RefreshCw
                className={`w-3.5 h-3.5 ${coursesQuery.isFetching ? "animate-spin" : ""}`}
              />
            }
          >
            Refresh
          </Button>
          <Link href="/admin/courses/create" prefetch>
            <Button leftIcon={<Plus className="w-4 h-4" />} size="sm">
              Create Course
            </Button>
          </Link>
        </div>
      </div>

      {/* Live Summary Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Total Catalog
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : statusCounts.total}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Published
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : statusCounts.published}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Drafts
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : statusCounts.draft}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <FileEdit className="w-4 h-4" />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Paid Programs
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : statusCounts.paid}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <IndianRupee className="w-4 h-4" />
          </div>
        </Card>
      </div>

      {/* Action Error Banner */}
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

      {/* Filter, Search & View Mode Toolbar */}
      <Card
        padding="sm"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="w-full sm:w-72">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch("")}
              placeholder="Search courses, category, or instructor..."
            />
          </div>

          {/* Status Segmented Tabs */}
          <div className="inline-flex items-center bg-slate-100/90 p-1 rounded-lg border border-slate-200/60 self-start sm:self-auto gap-0.5">
            {(["all", "Published", "Draft"] as const).map((tab) => {
              const isActive = statusFilter === tab;
              const label = tab === "all" ? "All" : tab;
              return (
                <Button
                  key={tab}
                  variant={isActive ? "secondary" : "ghost"}
                  size="xs"
                  onClick={() => setStatusFilter(tab)}
                  className={
                    isActive
                      ? "border-transparent shadow-2xs font-semibold text-slate-900"
                      : "text-slate-600 hover:bg-transparent"
                  }
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          <div className="w-48">
            <Select
              options={categoryOptions}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
          </div>

          {/* Grid / Table View Switcher */}
          <div className="inline-flex items-center bg-slate-100/90 p-1 rounded-lg border border-slate-200/60 gap-0.5">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="iconSm"
              onClick={() => setViewMode("grid")}
              title="Card Grid View"
              aria-label="Card Grid View"
              className={
                viewMode === "grid"
                  ? "border-transparent shadow-2xs text-slate-900"
                  : "text-slate-500 hover:bg-transparent"
              }
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "table" ? "secondary" : "ghost"}
              size="iconSm"
              onClick={() => setViewMode("table")}
              title="Table View"
              aria-label="Table View"
              className={
                viewMode === "table"
                  ? "border-transparent shadow-2xs text-slate-900"
                  : "text-slate-500 hover:bg-transparent"
              }
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Main Content: Loading -> Error -> Empty -> Grid/Table */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CourseCardSkeleton key={idx} />
          ))}
        </div>
      ) : coursesQuery.isError ? (
        <Card rounded="2xl" padding="lg" className="border-rose-200 text-center space-y-3">
          <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">Unable to load courses</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {coursesQuery.error?.message ||
                "An unexpected error occurred while fetching courses."}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => coursesQuery.refetch()}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Try Again
          </Button>
        </Card>
      ) : filteredCourses.length === 0 ? (
        <Card rounded="2xl" padding="lg" className="text-center space-y-3 py-12!">
          <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">
              {hasActiveFilters ? "No matching courses found" : "No courses created yet"}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {hasActiveFilters
                ? "No courses match your current search or filter criteria."
                : "Create your first course to start publishing curriculum and enrolling learners."}
            </p>
          </div>
          <div className="pt-1">
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Link href="/admin/courses/create" prefetch>
                <Button leftIcon={<Plus className="w-4 h-4" />} size="sm">
                  Create Course
                </Button>
              </Link>
            )}
          </div>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onPublish={handlePublish}
              onDeleteRequest={setCourseToDelete}
              isPublishing={publishingId === course.id}
            />
          ))}
        </div>
      ) : (
        <DataTable
          data={filteredCourses}
          columns={tableColumns}
          keyExtractor={(item) => item.id}
          initialPageSize={10}
          emptyMessage="No courses match your filters."
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(courseToDelete)}
        onClose={() => !deleteMutation.isPending && setCourseToDelete(null)}
        title="Delete Course"
        description="This action permanently removes the course from your catalog."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to delete{" "}
            <strong className="text-slate-900">{courseToDelete?.title}</strong>? Learners will no
            longer see this course in the catalog.
          </p>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={deleteMutation.isPending}
              onClick={() => setCourseToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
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
}
