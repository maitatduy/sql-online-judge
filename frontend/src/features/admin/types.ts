import type { Verdict } from "@/lib/verdict";

export interface MetricSummary {
    value: number;
    changePercent: number;
    changeNote: string;
}

export interface JudgeQueueSummary {
    size: number;
    averageWaitMs: number;
    isDegraded: boolean;
}

export interface VerdictShare {
    verdict: Verdict;
    count: number;
    percent: number;
}

export interface SubmissionTotals {
    allTime: number;
    today: number;
    last7Days: number;
}

export interface MonthlyCount {
    month: number;
    count: number;
}

export interface MonthlySubmissions {
    year: number;
    months: MonthlyCount[];
}

export interface VerdictCount {
    verdict: Verdict;
    count: number;
}

export interface AdminSubmissionStats {
    today: number;
    last7Days: number;
    previous7Days: number;
    allTime: number;
    year: number;
    months: MonthlyCount[];
    verdicts: VerdictCount[];
}

export type PendingTaskType = "PROBLEM_REVIEW" | "COURSE_REVIEW" | "ABUSE_REPORT" | "AI_BLOCKED";

export interface PendingTask {
    type: PendingTaskType;
    status: "pending" | "error" | "success";
    count: number;
}

export type WorkerStatus = "ONLINE" | "BUSY" | "DISCONNECTED";

export interface JudgeWorker {
    name: string;
    status: WorkerStatus;
    activeJobs: number;
    judgedLastHour: number;
    cpuPercent: number | null;
    lastSeenAt: string;
}

export interface JudgeWorkersResponse {
    items: JudgeWorker[];
}
