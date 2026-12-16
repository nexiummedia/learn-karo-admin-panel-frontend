import React from "react";
import { Card } from "@/components/ui/Card";

export const CourseCardSkeleton: React.FC = () => {
  return (
    <Card padding="none" rounded="2xl" className="animate-pulse">
      <div className="aspect-video bg-slate-100" />
      <div className="p-5 space-y-4">
        <div className="space-y-2">
          <div className="h-4 bg-slate-200/80 rounded w-4/5" />
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-2/3" />
        </div>
        <div className="flex gap-2">
          <div className="h-5 w-20 bg-slate-100 rounded-md" />
          <div className="h-5 w-16 bg-slate-100 rounded-md" />
        </div>
        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
          <div className="h-5 w-24 bg-slate-200/80 rounded" />
          <div className="h-8 w-8 bg-slate-100 rounded-lg" />
        </div>
      </div>
    </Card>
  );
};
