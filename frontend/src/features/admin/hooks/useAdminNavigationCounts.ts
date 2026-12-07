import { useQueries } from "@tanstack/react-query";

import type { AdminNavigationCounts } from "@/lib/admin-navigation";

import {
    liveContestsQuery,
    openReportsQuery,
    pendingCourseReviewsQuery,
    pendingProblemReviewsQuery,
} from "./pending-count-queries";
import { judgeWorkersQuery } from "./useJudgeWorkers";

export function useAdminNavigationCounts(): { data: AdminNavigationCounts | undefined } {
    const queries = useQueries({
        queries: [
            pendingProblemReviewsQuery,
            pendingCourseReviewsQuery,
            openReportsQuery,
            liveContestsQuery,
            judgeWorkersQuery,
        ],
    });
    if (queries.some((query) => query.isPending)) {
        return { data: undefined };
    }
    const [problemReviews, courseReviews, reports, liveContests, workers] = queries;
    return {
        data: {
            abuseReports: reports.data ?? 0,
            problemReviews: problemReviews.data ?? 0,
            courseReviews: courseReviews.data ?? 0,
            hasLiveContest: (liveContests.data ?? 0) > 0,
            hasJudgeIncident:
                workers.data?.items.some((worker) => worker.status === "DISCONNECTED") ?? false,
        },
    };
}
