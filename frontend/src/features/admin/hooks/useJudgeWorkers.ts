import { useQuery } from "@tanstack/react-query";

import { adminApi } from "../api";

const REFRESH_INTERVAL_MS = 15_000;

export const judgeWorkersQuery = {
    queryKey: ["admin", "judge-workers"],
    queryFn: ({ signal }: { signal: AbortSignal }) => adminApi.getJudgeWorkers(signal),
    refetchInterval: REFRESH_INTERVAL_MS,
    retry: false,
};

export function useJudgeWorkers() {
    return useQuery({
        ...judgeWorkersQuery,
        select: (response) => response.items,
    });
}
