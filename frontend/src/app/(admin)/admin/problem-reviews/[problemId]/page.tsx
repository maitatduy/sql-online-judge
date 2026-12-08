import type { Metadata } from "next";

import { AdminProblemReview } from "@/features/admin/components/problem-reviews/AdminProblemReview";

export const metadata: Metadata = { title: "Duyệt bài tập" };

interface AdminProblemReviewRouteProps {
    params: Promise<{ problemId: string }>;
}

export default async function AdminProblemReviewRoute({ params }: AdminProblemReviewRouteProps) {
    const { problemId } = await params;
    return <AdminProblemReview problemId={problemId} />;
}
