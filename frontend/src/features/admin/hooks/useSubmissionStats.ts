import { useQuery } from "@tanstack/react-query";

import { adminApi } from "../api";

const REFRESH_INTERVAL_MS = 60_000;

export function useSubmissionStats() {
    return useQuery({
        queryKey: ["admin", "submissions", "stats"],
        queryFn: ({ signal }) => adminApi.getSubmissionStats(signal),
        refetchInterval: REFRESH_INTERVAL_MS,
        retry: false,
    });
}
