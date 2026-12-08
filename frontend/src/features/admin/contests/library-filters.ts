import type { Difficulty } from "@/lib/difficulty";

import type { ProblemVisibility } from "../problem-reviews/types";

export type ContestCandidateVisibility = Extract<ProblemVisibility, "CONTEST_ONLY" | "HIDDEN">;

export const CONTEST_CANDIDATE_VISIBILITIES: readonly ContestCandidateVisibility[] = [
    "CONTEST_ONLY",
    "HIDDEN",
];

export const CONTEST_LIBRARY_PAGE_SIZE = 10;

export interface ContestLibraryFilters {
    q: string;
    difficulty: Difficulty | null;
    visibility: ContestCandidateVisibility | null;
    page: number;
}

export const NO_CONTEST_LIBRARY_FILTERS: ContestLibraryFilters = {
    q: "",
    difficulty: null,
    visibility: null,
    page: 1,
};

export function hasActiveLibraryFilter({ q, difficulty, visibility }: ContestLibraryFilters) {
    return Boolean(q || difficulty || visibility);
}
