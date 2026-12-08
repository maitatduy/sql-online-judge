import { useSearchParams } from "next/navigation";

import {
    NO_SOLUTION_FILTERS,
    readSolutionFilters,
    type SolutionFilters,
    solutionsHref,
} from "../solutions/search-params";

export type SolutionFilterChange = Partial<Omit<SolutionFilters, "page">>;

function changeFilters(change: SolutionFilterChange): void {
    const current = readSolutionFilters(new URLSearchParams(window.location.search));
    window.history.replaceState(null, "", solutionsHref({ ...current, ...change, page: 1 }));
}

function clearFilters(): void {
    window.history.replaceState(null, "", solutionsHref(NO_SOLUTION_FILTERS));
}

export function useSolutionFilters() {
    const filters = readSolutionFilters(useSearchParams());

    return { filters, changeFilters, clearFilters };
}
