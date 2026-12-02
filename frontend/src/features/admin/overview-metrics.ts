import type { JudgeQueue } from "./judge/types";
import type { JudgeQueueSummary, MetricSummary, VerdictCount, VerdictShare } from "./types";

const PERCENT = 100;

export function metricOf(
    current: number,
    previous: number,
    changeNote: string,
    value = current,
): MetricSummary {
    return { value, changePercent: changePercentOf(current, previous), changeNote };
}

export function queueSummaryOf(queue: JudgeQueue): JudgeQueueSummary {
    return {
        size: queue.waiting + queue.judging,
        averageWaitMs: queue.averageWaitMs,
        isDegraded: queue.stuck > 0,
    };
}

export function verdictSharesOf(verdicts: VerdictCount[]): VerdictShare[] {
    const total = verdicts.reduce((sum, verdict) => sum + verdict.count, 0);
    return verdicts.map(({ verdict, count }) => ({
        verdict,
        count,
        percent: (count * PERCENT) / total,
    }));
}

function changePercentOf(current: number, previous: number): number {
    if (previous === 0) {
        return current === 0 ? 0 : PERCENT;
    }
    return Math.round(((current - previous) * PERCENT) / previous);
}
