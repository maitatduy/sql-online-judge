import { useQueries } from "@tanstack/react-query";

import type { AdminNavigationCounts, AdminServiceCounts } from "@/lib/admin-navigation";

import { adminApi } from "../api";
import {
    PENDING_COUNTS_REFRESH_MS,
    pendingCourseReviewsQuery,
    pendingProblemReviewsQuery,
} from "./pending-count-queries";

const NO_SERVICE_COUNTS: AdminServiceCounts = {
    abuseReports: 0,
    supportMessages: 0,
    hasLiveContest: false,
    hasJudgeIncident: false,
};

export function useAdminNavigationCounts(): { data: AdminNavigationCounts | undefined } {
    const [services, problemReviews, courseReviews] = useQueries({
        queries: [
            {
                queryKey: ["admin", "navigation-counts", "services"],
                queryFn: ({ signal }: { signal: AbortSignal }) => adminApi.getServiceCounts(signal),
                refetchInterval: PENDING_COUNTS_REFRESH_MS,
                retry: false,
            },
            pendingProblemReviewsQuery,
            pendingCourseReviewsQuery,
        ],
    });
    const isSettled = [services, problemReviews, courseReviews].every((query) => !query.isPending);
    if (!isSettled) {
        return { data: undefined };
    }
    return {
        data: {
            ...NO_SERVICE_COUNTS,
            ...services.data,
            problemReviews: problemReviews.data ?? 0,
            courseReviews: courseReviews.data ?? 0,
        },
    };
}
