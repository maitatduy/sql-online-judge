import type { WorkerStatus } from "./types";

const HIGH_CPU_PERCENT = 60;
const CRITICAL_CPU_PERCENT = 85;
const ACTIVE_STATUSES: WorkerStatus[] = ["ONLINE", "BUSY"];

export type CpuLevel = "normal" | "high" | "critical";

export function cpuLevel(cpuPercent: number): CpuLevel {
    if (cpuPercent >= CRITICAL_CPU_PERCENT) {
        return "critical";
    }
    return cpuPercent >= HIGH_CPU_PERCENT ? "high" : "normal";
}

export function countActiveWorkers(statuses: WorkerStatus[]): number {
    return statuses.filter((status) => ACTIVE_STATUSES.includes(status)).length;
}
