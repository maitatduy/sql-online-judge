import { apiClient } from "@/lib/api-client";

import type { ReviewProblemPage } from "../problem-reviews/types";
import type { AdminContestFilters } from "./search-params";
import type {
    AdminContest,
    AdminContestPage,
    CreateContestRequest,
    UpdateContestRequest,
} from "./types";

export const ADMIN_CONTESTS_PAGE_SIZE = 20;

export const adminContestApi = {
    list: ({ q, phase, page }: AdminContestFilters, signal?: AbortSignal) =>
        apiClient.get<AdminContestPage>("/api/admin/contests", {
            params: {
                q: q || undefined,
                phase: phase ?? undefined,
                page,
                size: ADMIN_CONTESTS_PAGE_SIZE,
            },
            signal,
        }),
    get: (contestId: string, signal?: AbortSignal) =>
        apiClient.get<AdminContest>(`/api/admin/contests/${encodeURIComponent(contestId)}`, {
            signal,
        }),
    create: (request: CreateContestRequest) =>
        apiClient.post<AdminContest>("/api/admin/contests", request),
    update: (contestId: string, request: UpdateContestRequest) =>
        apiClient.put<AdminContest>(
            `/api/admin/contests/${encodeURIComponent(contestId)}`,
            request,
        ),
    remove: (contestId: string) =>
        apiClient.delete<void>(`/api/admin/contests/${encodeURIComponent(contestId)}`),
    replaceProblems: (contestId: string, problemIds: string[]) =>
        apiClient.put<AdminContest>(
            `/api/admin/contests/${encodeURIComponent(contestId)}/problems`,
            { problemIds },
        ),
    contestReadyProblems: (signal?: AbortSignal) =>
        apiClient.get<ReviewProblemPage>("/api/admin/problems", {
            params: {
                status: "PUBLISHED",
                visibility: "CONTEST_ONLY,HIDDEN",
                page: 1,
                size: ADMIN_CONTESTS_PAGE_SIZE,
            },
            signal,
        }),
};
