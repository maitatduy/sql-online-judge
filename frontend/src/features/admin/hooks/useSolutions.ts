import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { solutionsApi } from "../solutions/api";
import type { SolutionFilters } from "../solutions/search-params";
import { useProblemBankMutation } from "./useProblemBankMutation";

export function useSolutionProblems(filters: SolutionFilters) {
    return useQuery({
        queryKey: ["admin", "problems", "solutions", filters],
        queryFn: ({ signal }) => solutionsApi.list(filters, signal),
        placeholderData: keepPreviousData,
        retry: false,
    });
}

export function useEditorial(problemId: string) {
    return useQuery({
        queryKey: ["admin", "problems", "editorial", problemId],
        queryFn: ({ signal }) => solutionsApi.editorial(problemId, signal),
        retry: false,
    });
}

export function useUpdateEditorial() {
    return useProblemBankMutation(solutionsApi.updateEditorial);
}
