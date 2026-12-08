import { DIFFICULTIES, type Difficulty } from "@/lib/difficulty";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";

import type { ReviewProblemStatus } from "./types";

export const REVIEW_STATUSES: readonly ReviewProblemStatus[] = [
    "PENDING_REVIEW",
    "CHANGES_REQUESTED",
    "REJECTED",
    "PUBLISHED",
];

export interface ReviewFilters {
    status: ReviewProblemStatus;
    q: string;
    difficulty: Difficulty | null;
    page: number;
}

export const NO_REVIEW_FILTERS: ReviewFilters = {
    status: "PENDING_REVIEW",
    q: "",
    difficulty: null,
    page: 1,
};

export function readReviewFilters(params: URLSearchParams): ReviewFilters {
    const status = REVIEW_STATUSES.find((candidate) => candidate === params.get("status"));
    const difficulty = DIFFICULTIES.find((candidate) => candidate === params.get("difficulty"));
    return {
        status: status ?? NO_REVIEW_FILTERS.status,
        q: params.get("q") ?? "",
        difficulty: difficulty ?? null,
        page: Math.max(1, Number(params.get("page")) || 1),
    };
}

export function hasActiveReviewFilter(filters: ReviewFilters): boolean {
    return (
        filters.status !== NO_REVIEW_FILTERS.status ||
        filters.q.trim() !== "" ||
        filters.difficulty !== null
    );
}

export function reviewsHref({ status, q, difficulty, page }: ReviewFilters): string {
    const params = new URLSearchParams();
    if (status !== NO_REVIEW_FILTERS.status) {
        params.set("status", status);
    }
    if (q.trim()) {
        params.set("q", q.trim());
    }
    if (difficulty) {
        params.set("difficulty", difficulty);
    }
    if (page > 1) {
        params.set("page", String(page));
    }
    const query = params.toString();
    return `${ADMIN_ROUTES.problemReviews}${query ? `?${query}` : ""}`;
}

export function reviewProblemHref(problemId: string): string {
    return `${ADMIN_ROUTES.problemReviews}/${encodeURIComponent(problemId)}`;
}
