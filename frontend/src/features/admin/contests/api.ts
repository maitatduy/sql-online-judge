import { apiClient } from "@/lib/api-client";

import type { ReviewProblemPage } from "../problem-reviews/types";
import {
    CONTEST_CANDIDATE_VISIBILITIES,
    CONTEST_LIBRARY_PAGE_SIZE,
    type ContestLibraryFilters,
} from "./library-filters";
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
    contestReadyProblems: (
        { q, difficulty, visibility, page }: ContestLibraryFilters,
        signal?: AbortSignal,
    ) =>
        apiClient.get<ReviewProblemPage>("/api/admin/problems", {
            params: {
                status: "PUBLISHED",
                visibility: visibility ?? CONTEST_CANDIDATE_VISIBILITIES.join(","),
                difficulty: difficulty ?? undefined,
                q: q || undefined,
                page,
                size: CONTEST_LIBRARY_PAGE_SIZE,
            },
            signal,
        }),
};
