import { useSearchParams } from "next/navigation";

import {
    type AdminContestFilters,
    contestListHref,
    NO_CONTEST_FILTERS,
    readContestFilters,
} from "../contests/search-params";

export type ContestFilterChange = Partial<Omit<AdminContestFilters, "page">>;

function currentFilters(): AdminContestFilters {
    return readContestFilters(new URLSearchParams(window.location.search));
}

function changeFilters(change: ContestFilterChange): void {
    window.history.replaceState(
        null,
        "",
        contestListHref({ ...currentFilters(), ...change, page: NO_CONTEST_FILTERS.page }),
    );
}

function clearFilters(): void {
    window.history.replaceState(null, "", contestListHref(NO_CONTEST_FILTERS));
}

export function useAdminContestFilters() {
    const filters = readContestFilters(useSearchParams());

    return { filters, changeFilters, clearFilters };
}
