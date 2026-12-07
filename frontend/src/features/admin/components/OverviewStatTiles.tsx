"use client";

import { formatNumber } from "@/lib/format";

import { useAiSummary } from "../hooks/useAdminAi";
import { useJudgeQueue } from "../hooks/useAdminJudge";
import { useSubmissionStats } from "../hooks/useSubmissionStats";
import { useUserCounts } from "../hooks/useUserCounts";
import { queueSummaryOf } from "../overview-metrics";
import { QueryTile } from "./QueryTile";
import { QueueSize, QueueWait } from "./QueueTile";

export function OverviewStatTiles() {
    const users = useUserCounts();
    const submissions = useSubmissionStats();
    const queue = useJudgeQueue();
    const ai = useAiSummary();

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
            <QueryTile
                label="Tổng người dùng"
                query={users}
                renderValue={(counts) => formatNumber(counts.total)}
            />
            <QueryTile
                label="Bài nộp 7 ngày"
                query={submissions}
                renderValue={(stats) => formatNumber(stats.last7Days)}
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
                renderValue={(summary) => formatNumber(summary.questionsToday)}
            />
        </div>
    );
}
