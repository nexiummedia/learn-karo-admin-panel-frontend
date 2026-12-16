import React from "react";
import { Card } from "@/components/ui/Card";

export const CourseDetailSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <Card padding="sm" className="sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-8 rounded-lg bg-slate-200/80" />
          <div className="space-y-2">
            <div className="h-4 w-56 bg-slate-200/80 rounded" />
            <div className="h-3 w-32 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-20 h-8 bg-slate-100 rounded-lg" />
          <div className="w-20 h-8 bg-slate-200/80 rounded-lg" />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card padding="none" rounded="2xl">
            <div className="aspect-video bg-slate-100" />
          </Card>
          <Card padding="lg" className="space-y-4">
            <div className="h-5 w-40 bg-slate-200/80 rounded" />
            <div className="h-3.5 w-full bg-slate-100 rounded" />
            <div className="h-3.5 w-5/6 bg-slate-100 rounded" />
            <div className="h-3.5 w-2/3 bg-slate-100 rounded" />
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="h-4 w-28 bg-slate-200/80 rounded" />
            <div className="h-7 w-32 bg-slate-200/80 rounded" />
            <div className="h-4 w-36 bg-slate-100 rounded" />
          </Card>
          <Card className="space-y-3">
            <div className="h-4 w-24 bg-slate-200/80 rounded" />
            <div className="h-3 w-full bg-slate-100 rounded" />
            <div className="h-3 w-4/5 bg-slate-100 rounded" />
          </Card>
        </div>
      </div>
    </div>
  );
};
