"use client";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { ROUTES } from "@/lib/routes";

import { useReviewProblem } from "../../hooks/useProblemReviews";
import { ReviewProblemDetail } from "./ReviewProblemDetail";

interface AdminProblemReviewProps {
    problemId: string;
}

export function AdminProblemReview({ problemId }: AdminProblemReviewProps) {
    const { data: problem } = useReviewProblem(problemId);

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[
                    { label: "Tổng quan", href: ROUTES.admin },
                    { label: "Duyệt bài tập", href: ADMIN_ROUTES.problemReviews },
                    { label: problem?.title ?? "Chi tiết bài" },
                ]}
            />
            <ReviewProblemDetail problemId={problemId} />
        </main>
    );
}
