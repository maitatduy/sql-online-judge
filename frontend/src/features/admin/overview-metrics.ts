import type { JudgeQueue } from "./judge/types";
import type { JudgeQueueSummary, VerdictCount, VerdictShare } from "./types";

const PERCENT = 100;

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
