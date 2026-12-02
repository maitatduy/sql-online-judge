import type { Dialect } from "@/lib/dialect";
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

export type PendingTaskType = "PROBLEM_REVIEW" | "ABUSE_REPORT" | "AI_FLAG" | "SUPPORT_MESSAGE";

export interface PendingTask {
    type: PendingTaskType;
    count: number;
    detail: string;
}

export interface PendingTasksResponse {
    items: PendingTask[];
}

export type WorkerStatus = "ONLINE" | "BUSY" | "DISCONNECTED" | "RESTARTING";

export interface JudgeWorker {
    name: string;
    dialect: Dialect;
    status: WorkerStatus;
    judgedPerHour: number;
    cpuPercent: number | null;
    disconnectedAt: string | null;
}

export interface JudgeWorkersResponse {
    items: JudgeWorker[];
}

export interface RestartWorkerRequest {
    name: string;
    reason: string;
}

export interface RestartWorkerResponse {
    name: string;
    status: WorkerStatus;
}
