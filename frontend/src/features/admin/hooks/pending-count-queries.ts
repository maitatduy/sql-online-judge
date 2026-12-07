import { adminApi } from "../api";

const PENDING_COUNTS_KEY = ["admin", "pending-counts"] as const;

export const PENDING_COUNTS_REFRESH_MS = 60_000;

function pendingCountQuery(name: string, fetchCount: (signal: AbortSignal) => Promise<number>) {
    return {
        queryKey: [...PENDING_COUNTS_KEY, name],
        queryFn: ({ signal }: { signal: AbortSignal }) => fetchCount(signal),
        refetchInterval: PENDING_COUNTS_REFRESH_MS,
        retry: false,
    };
}

export const pendingProblemReviewsQuery = pendingCountQuery(
    "problem-reviews",
    adminApi.getPendingProblemCount,
);
export const pendingCourseReviewsQuery = pendingCountQuery(
    "course-reviews",
    adminApi.getPendingCourseCount,
);
export const openReportsQuery = pendingCountQuery("reports", adminApi.getOpenReportCount);
export const liveContestsQuery = pendingCountQuery("live-contests", adminApi.getLiveContestCount);
export const blockedAiQuestionsQuery = pendingCountQuery(
    "blocked-ai-questions",
    adminApi.getBlockedAiQuestionsToday,
);
