import { useSearchParams } from "next/navigation";

import {
    NO_REVIEW_FILTERS,
    readReviewFilters,
    type ReviewFilters,
    reviewsHref,
} from "../problem-reviews/search-params";

export type ReviewFilterChange = Partial<Omit<ReviewFilters, "page">>;

function changeFilters(change: ReviewFilterChange): void {
    const current = readReviewFilters(new URLSearchParams(window.location.search));
    window.history.replaceState(null, "", reviewsHref({ ...current, ...change, page: 1 }));
}

function clearFilters(): void {
    window.history.replaceState(null, "", reviewsHref(NO_REVIEW_FILTERS));
}

export function useReviewFilters() {
    const filters = readReviewFilters(useSearchParams());

    return { filters, changeFilters, clearFilters };
}
