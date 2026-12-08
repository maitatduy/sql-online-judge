import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminContestApi } from "../contests/api";
import type { ContestLibraryFilters } from "../contests/library-filters";
import type { AdminContestFilters } from "../contests/search-params";
import type { CreateContestRequest, UpdateContestRequest } from "../contests/types";

const ADMIN_CONTESTS_KEY = "admin-contests";
const ADMIN_CONTEST_KEY = "admin-contest";
const CONTEST_READY_PROBLEMS_KEY = "contest-ready-problems";

export function useAdminContests(filters: AdminContestFilters) {
    return useQuery({
        queryKey: [ADMIN_CONTESTS_KEY, filters],
        queryFn: ({ signal }) => adminContestApi.list(filters, signal),
        placeholderData: keepPreviousData,
    });
}

export function useAdminContest(contestId: string) {
    return useQuery({
        queryKey: [ADMIN_CONTEST_KEY, contestId],
        queryFn: ({ signal }) => adminContestApi.get(contestId, signal),
    });
}

export function useCreateContest() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (request: CreateContestRequest) => adminContestApi.create(request),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [ADMIN_CONTESTS_KEY] }),
    });
}

export function useUpdateContest(contestId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (request: UpdateContestRequest) => adminContestApi.update(contestId, request),
        onSuccess: (contest) => {
            queryClient.setQueryData([ADMIN_CONTEST_KEY, contestId], contest);
            return queryClient.invalidateQueries({ queryKey: [ADMIN_CONTESTS_KEY] });
        },
    });
}

export function useDeleteContest() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (contestId: string) => adminContestApi.remove(contestId),
        onSuccess: (_result, contestId) => {
            queryClient.removeQueries({ queryKey: [ADMIN_CONTEST_KEY, contestId] });
            return queryClient.invalidateQueries({ queryKey: [ADMIN_CONTESTS_KEY] });
        },
    });
}

export function useContestReadyProblems(filters: ContestLibraryFilters) {
    return useQuery({
        queryKey: [CONTEST_READY_PROBLEMS_KEY, filters],
        queryFn: ({ signal }) => adminContestApi.contestReadyProblems(filters, signal),
        placeholderData: keepPreviousData,
    });
}

export function useReplaceContestProblems(contestId: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (problemIds: string[]) =>
            adminContestApi.replaceProblems(contestId, problemIds),
        onSuccess: (contest) => queryClient.setQueryData([ADMIN_CONTEST_KEY, contestId], contest),
    });
}
