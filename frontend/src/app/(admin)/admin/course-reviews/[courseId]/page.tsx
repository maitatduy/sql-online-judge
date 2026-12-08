import type { Metadata } from "next";

import { AdminCourseReview } from "@/features/admin/components/course-reviews/AdminCourseReview";

export const metadata: Metadata = { title: "Duyệt khoá học" };

interface AdminCourseReviewRouteProps {
    params: Promise<{ courseId: string }>;
}

export default async function AdminCourseReviewRoute({ params }: AdminCourseReviewRouteProps) {
    const { courseId } = await params;
    return <AdminCourseReview courseId={courseId} />;
}
