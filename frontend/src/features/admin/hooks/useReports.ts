import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { reportApi } from "../reports/api";
import type { ReportFilters } from "../reports/search-params";
import type { ReportCaseKey } from "../reports/types";

export function useReportCases(filters: ReportFilters) {
    return useQuery({
        queryKey: ["admin", "reports", filters],
        queryFn: ({ signal }) => reportApi.cases(filters, signal),
        placeholderData: keepPreviousData,
        retry: false,
    });
}

export function useReportCase(key: ReportCaseKey) {
    return useQuery({
        queryKey: ["admin", "report", key.targetType, key.targetId],
        queryFn: ({ signal }) => reportApi.detail(key, signal),
        retry: false,
    });
}

export function useResolveReport() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: reportApi.resolve,
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: ["admin", "reports"] }),
                queryClient.invalidateQueries({ queryKey: ["admin", "report"] }),
            ]),
    });
}
