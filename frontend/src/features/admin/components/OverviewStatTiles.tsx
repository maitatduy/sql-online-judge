"use client";

import { formatNumber } from "@/lib/format";

import { useAiSummary } from "../hooks/useAdminAi";
import { useJudgeQueue } from "../hooks/useAdminJudge";
import { useSubmissionStats } from "../hooks/useSubmissionStats";
import { useUserCounts } from "../hooks/useUserCounts";
import { metricOf, queueSummaryOf } from "../overview-metrics";
import type { MetricSummary } from "../types";
import { QueryTile } from "./QueryTile";
import { QueueSize, QueueWait } from "./QueueTile";
import { TrendDelta } from "./TrendDelta";

function metricValue(metric: MetricSummary) {
    return formatNumber(metric.value);
}

function MetricTrend({ metric }: { metric: MetricSummary }) {
    return <TrendDelta changePercent={metric.changePercent} note={metric.changeNote} />;
}

export function OverviewStatTiles() {
    const users = useUserCounts();
    const submissions = useSubmissionStats();
    const queue = useJudgeQueue();
    const ai = useAiSummary();

    const usersMetric = (counts: NonNullable<typeof users.data>) =>
        metricOf(
            counts.newLast7Days,
            counts.newPrevious7Days,
            "người mới so với tuần trước",
            counts.total,
        );
    const submissionsMetric = (stats: NonNullable<typeof submissions.data>) =>
        metricOf(stats.last7Days, stats.previous7Days, "so với 7 ngày trước");
    const aiMetric = (summary: NonNullable<typeof ai.data>) =>
        metricOf(summary.questionsToday, summary.questionsYesterday, "so với hôm qua");

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
            <QueryTile
                label="Tổng người dùng"
                query={users}
                renderValue={(counts) => metricValue(usersMetric(counts))}
                renderDetail={(counts) => <MetricTrend metric={usersMetric(counts)} />}
            />
            <QueryTile
                label="Bài nộp 7 ngày"
                query={submissions}
                renderValue={(stats) => metricValue(submissionsMetric(stats))}
                renderDetail={(stats) => <MetricTrend metric={submissionsMetric(stats)} />}
            />
            <QueryTile
                label="Hàng đợi chấm"
                query={queue}
                renderValue={(judgeQueue) => <QueueSize queue={queueSummaryOf(judgeQueue)} />}
                renderDetail={(judgeQueue) => <QueueWait queue={queueSummaryOf(judgeQueue)} />}
            />
            <QueryTile
                label="Câu hỏi AI hôm nay"
                query={ai}
                renderValue={(summary) => metricValue(aiMetric(summary))}
                renderDetail={(summary) => <MetricTrend metric={aiMetric(summary)} />}
            />
        </div>
    );
}
