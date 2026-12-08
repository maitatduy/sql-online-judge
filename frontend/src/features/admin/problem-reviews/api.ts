import { apiClient } from "@/lib/api-client";

import type { ReviewFilters } from "./search-params";
import type {
    ReviewAction,
    ReviewAnswerCheck,
    ReviewProblemDetail,
    ReviewProblemPage,
} from "./types";

export const REVIEW_QUEUE_PAGE_SIZE = 20;

function problemPath(problemId: string): string {
    return encodeURIComponent(problemId);
}

export const problemReviewApi = {
    getQueue: ({ status, q, difficulty, page }: ReviewFilters, signal?: AbortSignal) =>
        apiClient.get<ReviewProblemPage>("/api/admin/problems", {
            params: {
                status,
                q: q.trim() || undefined,
                difficulty: difficulty ?? undefined,
                page,
                size: REVIEW_QUEUE_PAGE_SIZE,
            },
            signal,
        }),
    getProblem: (problemId: string, signal?: AbortSignal) =>
        apiClient.get<ReviewProblemDetail>(`/api/studio/problems/${problemPath(problemId)}`, {
            signal,
        }),
    getLatestAnswerCheck: (problemId: string, signal?: AbortSignal) =>
        apiClient.get<ReviewAnswerCheck>(
            `/api/studio/problems/${problemPath(problemId)}/answer-checks/latest`,
            { signal },
        ),
    review: (problemId: string, action: ReviewAction, reason: string | null) =>
        apiClient.post<ReviewProblemDetail>(
            `/api/admin/problems/${problemPath(problemId)}/${action}`,
            reason === null ? undefined : { reason },
        ),
};
