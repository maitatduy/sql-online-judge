import { apiClient } from "@/lib/api-client";

import type { BankProblemPage } from "../problem-bank/types";
import type { SolutionFilters } from "./search-params";

export const SOLUTION_PAGE_SIZE = 20;
export const MAX_EDITORIAL_LENGTH = 51_200;

export interface AdminEditorial {
    editorialMarkdown: string | null;
}

function editorialPath(problemId: string): string {
    return `/api/admin/problems/${encodeURIComponent(problemId)}/editorial`;
}

export const solutionsApi = {
    list: (filters: SolutionFilters, signal?: AbortSignal) =>
        apiClient.get<BankProblemPage>("/api/admin/problems", {
            params: {
                status: "PUBLISHED",
                sort: "number",
                q: filters.q || undefined,
                hasEditorial: filters.editorial ? filters.editorial === "present" : undefined,
                page: filters.page,
                size: SOLUTION_PAGE_SIZE,
            },
            signal,
        }),
    editorial: (problemId: string, signal?: AbortSignal) =>
        apiClient.get<AdminEditorial>(editorialPath(problemId), { signal }),
    updateEditorial: ({ problemId, markdown }: { problemId: string; markdown: string }) =>
        apiClient.put<void>(editorialPath(problemId), { editorialMarkdown: markdown }),
};
