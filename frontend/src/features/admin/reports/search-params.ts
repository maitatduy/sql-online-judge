import { ADMIN_ROUTES } from "@/lib/admin-navigation";

import { REPORT_STATUSES } from "./labels";
import type { ReportCaseKey, ReportStatus, ReportTarget } from "./types";

export const REPORT_TARGETS: readonly ReportTarget[] = ["POST", "COMMENT", "USER"];

export interface ReportFilters {
    status: ReportStatus;
    targetType: ReportTarget | null;
    page: number;
}

export const NO_REPORT_FILTERS: ReportFilters = { status: "OPEN", targetType: null, page: 1 };

export function readReportFilters(params: URLSearchParams): ReportFilters {
    const status = REPORT_STATUSES.find((candidate) => candidate === params.get("status"));
    const targetType = REPORT_TARGETS.find((candidate) => candidate === params.get("type"));
    return {
        status: status ?? NO_REPORT_FILTERS.status,
        targetType: targetType ?? null,
        page: Math.max(1, Number(params.get("page")) || 1),
    };
}

export function hasActiveReportFilter(filters: ReportFilters): boolean {
    return filters.status !== NO_REPORT_FILTERS.status || filters.targetType !== null;
}

export function reportsHref({ status, targetType, page }: ReportFilters): string {
    const params = new URLSearchParams();
    if (status !== NO_REPORT_FILTERS.status) {
        params.set("status", status);
    }
    if (targetType) {
        params.set("type", targetType);
    }
    if (page > 1) {
        params.set("page", String(page));
    }
    const query = params.toString();
    return `${ADMIN_ROUTES.reports}${query ? `?${query}` : ""}`;
}

export function reportCaseHref({ targetType, targetId }: ReportCaseKey): string {
    return `${ADMIN_ROUTES.reports}/${targetType}/${encodeURIComponent(targetId)}`;
}

export function readReportTarget(value: string): ReportTarget | null {
    return REPORT_TARGETS.find((candidate) => candidate === value) ?? null;
}
