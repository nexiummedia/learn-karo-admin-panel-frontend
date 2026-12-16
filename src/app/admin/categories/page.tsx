/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Folder,
  FolderTree,
  Layers,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, type ColumnDef } from "@/components/ui/DataTable";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { useDebounce } from "@/hooks/useDebounce";
import { useAccessToken, useAuthHasHydrated, useIsAuthenticated } from "@/stores/useAuthStore";
import { useCategories } from "./api";
import { CreateCategoryModal } from "./components/CreateCategoryModal";
import type { CategoryViewModel } from "./types";
import {
  buildCategoryViewModels,
  extractCategoriesFromResponse,
  formatCategoryDate,
} from "./utils";

type StatusFilter = "all" | "active" | "inactive";
type HierarchyFilter = "all" | "top" | "nested";

export default function CategoriesPage() {
  const hasHydrated = useAuthHasHydrated();
  const isAuthenticated = useIsAuthenticated();
  const accessToken = useAccessToken();
  const canFetch = hasHydrated && isAuthenticated && Boolean(accessToken);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [hierarchyFilter, setHierarchyFilter] = useState<HierarchyFilter>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const categoriesQuery = useCategories({ enabled: canFetch });

  const categories = useMemo<CategoryViewModel[]>(() => {
    const rawList = extractCategoriesFromResponse(categoriesQuery.data);
    return buildCategoryViewModels(rawList);
  }, [categoriesQuery.data]);

  const metrics = useMemo(() => {
    let active = 0;
    let topLevel = 0;
    let nested = 0;
    for (const item of categories) {
      if (item.isActive) active++;
      if (item.parentId) nested++;
      else topLevel++;
    }
    return {
      total: categories.length,
      active,
      topLevel,
      nested,
    };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return categories.filter((cat) => {
      const matchesSearch =
        !query ||
        cat.name.toLowerCase().includes(query) ||
        cat.slug.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && cat.isActive) ||
        (statusFilter === "inactive" && !cat.isActive);

      const matchesHierarchy =
        hierarchyFilter === "all" ||
        (hierarchyFilter === "top" && !cat.parentId) ||
        (hierarchyFilter === "nested" && Boolean(cat.parentId));

      return matchesSearch && matchesStatus && matchesHierarchy;
    });
  }, [categories, debouncedSearch, statusFilter, hierarchyFilter]);

  const columns = useMemo<ColumnDef<CategoryViewModel>[]>(
    () => [
      {
        key: "name",
        header: "Category",
        sortable: true,
        cell: (row) => (
          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center overflow-hidden shrink-0">
              {row.iconUrl ? (
                <img src={row.iconUrl} alt={row.name} className="w-full h-full object-cover" />
              ) : (
                <Folder className="w-4 h-4 text-slate-500" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate max-w-[240px]">
                {row.name}
              </p>
              <p className="text-[11px] text-slate-400 truncate max-w-[260px]">
                {row.description || "No description"}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: "slug",
        header: "Slug",
        sortable: true,
        cell: (row) => (
          <span className="font-mono text-[11px] text-slate-600 bg-slate-100 border border-slate-200/70 px-2 py-0.5 rounded">
            /{row.slug}
          </span>
        ),
      },
      {
        key: "parentName",
        header: "Hierarchy",
        cell: (row) =>
          row.parentName ? (
            <span className="inline-flex items-center gap-1 text-xs text-slate-700">
              <FolderTree className="w-3.5 h-3.5 text-slate-400" />
              {row.parentName}
            </span>
          ) : (
            <span className="text-[11px] font-medium text-slate-500 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded">
              Top-Level
            </span>
          ),
      },
      {
        key: "sortOrder",
        header: "Order",
        sortable: true,
        align: "center",
        cell: (row) => (
          <span className="font-mono text-xs font-semibold text-slate-700">{row.sortOrder}</span>
        ),
      },
      {
        key: "isActive",
        header: "Status",
        sortable: true,
        cell: (row) => (
          <Badge variant={row.isActive ? "success" : "neutral"} size="sm" dot>
            {row.isActive ? "Active" : "Inactive"}
          </Badge>
        ),
      },
      {
        key: "createdAt",
        header: "Created",
        sortable: true,
        cell: (row) => (
          <span className="text-xs text-slate-500">{formatCategoryDate(row.createdAt)}</span>
        ),
      },
    ],
    []
  );

  const isLoading = !canFetch || categoriesQuery.isLoading;
  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== "all" || hierarchyFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Categories</h1>
            {!isLoading && (
              <span className="text-[11px] font-semibold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full shadow-2xs">
                {categories.length} {categories.length === 1 ? "category" : "categories"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Create and organize course categories, slugs, and parent hierarchies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => categoriesQuery.refetch()}
            disabled={categoriesQuery.isFetching}
            leftIcon={
              <RefreshCw
                className={`w-3.5 h-3.5 ${categoriesQuery.isFetching ? "animate-spin" : ""}`}
              />
            }
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Category
          </Button>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Total Categories
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : metrics.total}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Active
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : metrics.active}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Top-Level
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : metrics.topLevel}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <Folder className="w-4 h-4" />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
              Subcategories
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {isLoading ? "—" : metrics.nested}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <FolderTree className="w-4 h-4" />
          </div>
        </Card>
      </div>

      {/* Success Feedback */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
          <Button
            variant="link"
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 font-semibold hover:text-emerald-900"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Filter Toolbar */}

      {/* Error State or Table */}
      {categoriesQuery.isError ? (
        <Card rounded="2xl" padding="lg" className="border-rose-200 text-center space-y-3">
          <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">Unable to load categories</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {categoriesQuery.error?.message ||
                "An unexpected error occurred while fetching categories."}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => categoriesQuery.refetch()}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Try Again
          </Button>
        </Card>
      ) : !isLoading && filteredCategories.length === 0 ? (
        <Card rounded="2xl" padding="lg" className="text-center space-y-3 py-12!">
          <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <FolderTree className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900">
              {hasActiveFilters ? "No matching categories found" : "No categories created yet"}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {hasActiveFilters
                ? "Try clearing your search or status filter."
                : "Create your first category to start organizing your LMS catalog."}
            </p>
          </div>
          <div className="pt-1">
            {hasActiveFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setHierarchyFilter("all");
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsCreateModalOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Create Category
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <DataTable
          data={filteredCategories}
          columns={columns}
          keyExtractor={(item) => item.id}
          isLoading={isLoading}
          initialPageSize={10}
          emptyMessage="No categories found."
        />
      )}

      {/* Create Category Modal */}
      <CreateCategoryModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        existingCategories={categories}
        onSuccess={(createdName) =>
          setSuccessMessage(`Category "${createdName}" created successfully.`)
        }
      />
    </div>
  );
}
