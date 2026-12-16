import { Suspense } from "react";
import { CourseDetailClient } from "../components/CourseDetailClient";
import { CourseDetailSkeleton } from "../components/CourseDetailSkeleton";

interface CourseDetailPageProps {
  params: Promise<{ courseId: string }>;
}

async function CourseDetailLoader({ params }: CourseDetailPageProps) {
  const { courseId } = await params;
  return <CourseDetailClient courseId={courseId} />;
}

export default function CourseDetailPage({ params }: CourseDetailPageProps) {
  return (
    <Suspense fallback={<CourseDetailSkeleton />}>
      <CourseDetailLoader params={params} />
    </Suspense>
  );
}
