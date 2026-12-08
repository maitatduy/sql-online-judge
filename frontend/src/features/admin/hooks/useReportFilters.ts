import { useSearchParams } from "next/navigation";

import {
    NO_REPORT_FILTERS,
    readReportFilters,
    type ReportFilters,
    reportsHref,
} from "../reports/search-params";

export type ReportFilterChange = Partial<Omit<ReportFilters, "page">>;

function changeFilters(change: ReportFilterChange): void {
    const current = readReportFilters(new URLSearchParams(window.location.search));
    window.history.replaceState(null, "", reportsHref({ ...current, ...change, page: 1 }));
}

function clearFilters(): void {
    window.history.replaceState(null, "", reportsHref(NO_REPORT_FILTERS));
}

export function useReportFilters() {
    const filters = readReportFilters(useSearchParams());

    return { filters, changeFilters, clearFilters };
}
