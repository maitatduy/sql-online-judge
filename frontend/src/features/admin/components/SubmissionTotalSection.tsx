"use client";

import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/shared/Skeleton";
import { ApiRequestError } from "@/lib/api-client";

import { useSubmissionStats } from "../hooks/useSubmissionStats";
import { verdictSharesOf } from "../overview-metrics";
import { SubmissionTotalCard } from "./SubmissionTotalCard";

export function SubmissionTotalSection() {
    const { data: stats, error, isPending, refetch } = useSubmissionStats();

    if (stats) {
        return (
            <SubmissionTotalCard
                totals={{ allTime: stats.allTime, today: stats.today, last7Days: stats.last7Days }}
                verdictShares={verdictSharesOf(stats.verdicts)}
                monthly={{ year: stats.year, months: stats.months }}
            />
        );
    }
    if (isPending) {
        return (
            <div role="status" aria-label="Đang tải tổng số bài nộp">
                <Skeleton className="h-72 rounded-lg" />
            </div>
        );
    }
    return (
        <ErrorState
            title="Chưa tải được tổng số bài nộp"
            message={error.message}
            traceId={error instanceof ApiRequestError ? error.traceId : undefined}
            onRetry={() => void refetch()}
        />
    );
}
