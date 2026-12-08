import { apiClient } from "@/lib/api-client";

import type { ReportFilters } from "./search-params";
import type { ReportCaseDetail, ReportCaseKey, ReportCasePage, ResolveReport } from "./types";

export const REPORT_PAGE_SIZE = 20;

function casePath({ targetType, targetId }: ReportCaseKey): string {
    return `/api/admin/reports/${targetType}/${encodeURIComponent(targetId)}`;
}

export const reportApi = {
    cases: ({ status, targetType, page }: ReportFilters, signal?: AbortSignal) =>
        apiClient.get<ReportCasePage>("/api/admin/reports", {
            params: { status, targetType: targetType ?? undefined, page, size: REPORT_PAGE_SIZE },
            signal,
        }),
    detail: (key: ReportCaseKey, signal?: AbortSignal) =>
        apiClient.get<ReportCaseDetail>(casePath(key), { signal }),
    resolve: ({ action, note, ...key }: ResolveReport) =>
        apiClient.post<void>(`${casePath(key)}/resolve`, { action, note }),
};
