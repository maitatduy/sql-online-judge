import { useQuery } from "@tanstack/react-query";

import { adminApi } from "../api";

const REFRESH_INTERVAL_MS = 15_000;

export function useJudgeWorkers() {
    return useQuery({
        queryKey: ["admin", "judge-workers"],
        queryFn: ({ signal }) => adminApi.getJudgeWorkers(signal),
        select: (response) => response.items,
        refetchInterval: REFRESH_INTERVAL_MS,
        retry: false,
    });
}
