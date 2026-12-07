import { useQueries } from "@tanstack/react-query";

import type { PendingTask, PendingTaskType } from "../types";
import {
    blockedAiQuestionsQuery,
    openReportsQuery,
    pendingCourseReviewsQuery,
    pendingProblemReviewsQuery,
} from "./pending-count-queries";

const TASK_TYPES: PendingTaskType[] = [
    "PROBLEM_REVIEW",
    "COURSE_REVIEW",
    "ABUSE_REPORT",
    "AI_BLOCKED",
];

export function usePendingTasks(): PendingTask[] {
    const queries = useQueries({
        queries: [
            pendingProblemReviewsQuery,
            pendingCourseReviewsQuery,
            openReportsQuery,
            blockedAiQuestionsQuery,
        ],
    });
    return queries.map((query, index) => ({
        type: TASK_TYPES[index],
        status: query.status,
        count: query.data ?? 0,
    }));
}
