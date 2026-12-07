import type {
    AdminSubmissionStats,
    JudgeWorker,
    MonthlyCount,
    PendingTask,
    WorkerStatus,
} from "@/features/admin/types";
import type { AdminServiceCounts } from "@/lib/admin-navigation";
import type { Verdict } from "@/lib/verdict";

const MINUTE_MS = 60_000;
const DISTRIBUTION_VERDICTS: Verdict[] = ["AC", "WA", "OM", "TLE", "RE", "FS"];
const VERDICT_COUNTS = [552348, 449586, 64227, 89917, 102762, 25690];
const HOUR_MS = 60 * MINUTE_MS;
const VIETNAM_UTC_OFFSET_MS = 7 * HOUR_MS;
const MONTHLY_COUNTS = [
    86420, 79310, 98210, 104560, 112340, 96780, 88150, 101920, 118470, 124630, 109870, 93540,
];
const MONTHS_PER_YEAR = 12;

export const ADMIN_PENDING_TASKS: PendingTask[] = [
    { type: "PROBLEM_REVIEW", count: 5, detail: "Cũ nhất gửi 3 ngày trước" },
    { type: "ABUSE_REPORT", count: 12, detail: "4 báo cáo về cùng một bình luận ở Weekly #37" },
    { type: "AI_FLAG", count: 3, detail: "Cố lấy đáp án đầy đủ trước khi AC" },
    { type: "SUPPORT_MESSAGE", count: 3, detail: "Mới nhất lúc 15:20 từ hoa.kieu" },
];

const DISCONNECTED_FOR_MS = 8 * MINUTE_MS;

export function buildJudgeWorkers(now: Date): JudgeWorker[] {
    const lostAt = new Date(now.getTime() - DISCONNECTED_FOR_MS).toISOString();
    const connected = { lastSeenAt: now.toISOString() };

    return [
        {
            name: "judge-pg-01",
            status: "BUSY",
            activeJobs: 2,
            judgedLastHour: 212,
            cpuPercent: 92,
            ...connected,
        },
        {
            name: "judge-pg-02",
            status: "BUSY",
            activeJobs: 2,
            judgedLastHour: 205,
            cpuPercent: 88,
            ...connected,
        },
        {
            name: "judge-pg-03",
            status: "ONLINE",
            activeJobs: 0,
            judgedLastHour: 198,
            cpuPercent: 61,
            ...connected,
        },
        {
            name: "judge-my-01",
            status: "BUSY",
            activeJobs: 2,
            judgedLastHour: 233,
            cpuPercent: 94,
            ...connected,
        },
        {
            name: "judge-my-02",
            status: "DISCONNECTED",
            activeJobs: 0,
            judgedLastHour: 0,
            cpuPercent: null,
            lastSeenAt: lostAt,
        },
        {
            name: "judge-lite-01",
            status: "ONLINE",
            activeJobs: 0,
            judgedLastHour: 121,
            cpuPercent: 22,
            ...connected,
        },
    ];
}

function hasWorkerWithStatus(workers: JudgeWorker[], statuses: WorkerStatus[]): boolean {
    return workers.some((worker) => statuses.includes(worker.status));
}

export function buildNavigationCounts(workers: JudgeWorker[]): AdminServiceCounts {
    return {
        abuseReports: 12,
        supportMessages: 3,
        hasLiveContest: true,
        hasJudgeIncident: hasWorkerWithStatus(workers, ["DISCONNECTED"]),
    };
}

function monthsUpTo(currentMonth: number): MonthlyCount[] {
    return Array.from({ length: MONTHS_PER_YEAR }, (_, index) => ({
        month: index + 1,
        count: index < currentMonth ? MONTHLY_COUNTS[index] : 0,
    }));
}

export function buildSubmissionStats(now: Date = new Date()): AdminSubmissionStats {
    const vietnamNow = new Date(now.getTime() + VIETNAM_UTC_OFFSET_MS);
    return {
        today: 9807,
        last7Days: 44307,
        previous7Days: 42603,
        allTime: 1284530,
        year: vietnamNow.getUTCFullYear(),
        months: monthsUpTo(vietnamNow.getUTCMonth() + 1),
        verdicts: DISTRIBUTION_VERDICTS.map((verdict, index) => ({
            verdict,
            count: VERDICT_COUNTS[index],
        })),
    };
}
