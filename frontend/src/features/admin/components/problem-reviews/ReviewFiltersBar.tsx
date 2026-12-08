import { Search } from "lucide-react";

import { NativeSelect } from "@/components/shared/NativeSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from "@/lib/difficulty";
import { useDebouncedSearch } from "@/lib/useDebouncedSearch";

import type { ReviewFilterChange } from "../../hooks/useReviewFilters";
import { REVIEW_STATUS_LABELS } from "../../problem-reviews/labels";
import {
    hasActiveReviewFilter,
    REVIEW_STATUSES,
    type ReviewFilters,
} from "../../problem-reviews/search-params";
import type { ReviewProblemStatus } from "../../problem-reviews/types";

interface ReviewFiltersBarProps {
    filters: ReviewFilters;
    onChange: (change: ReviewFilterChange) => void;
    onClear: () => void;
}

export function ReviewFiltersBar({ filters, onChange, onClear }: ReviewFiltersBarProps) {
    const { searchText, changeSearchText, clearSearchText } = useDebouncedSearch(filters.q, (q) =>
        onChange({ q }),
    );

    function handleClear() {
        clearSearchText();
        onClear();
    }

    return (
        <div className="flex flex-wrap items-center gap-2 border-b px-3.5 py-3">
            <div className="relative min-w-55 flex-1">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                    type="search"
                    aria-label="Tìm bài cần duyệt"
                    placeholder="Tên bài hoặc số bài…"
                    value={searchText}
                    onChange={(event) => changeSearchText(event.target.value)}
                    className="pl-8.5 shadow-none"
                />
            </div>
            <NativeSelect
                aria-label="Lọc theo trạng thái"
                value={filters.status}
                onChange={(event) =>
                    onChange({ status: event.target.value as ReviewProblemStatus })
                }
            >
                {REVIEW_STATUSES.map((status) => (
                    <option key={status} value={status}>
                        {REVIEW_STATUS_LABELS[status]}
                    </option>
                ))}
            </NativeSelect>
            <NativeSelect
                aria-label="Lọc theo độ khó"
                value={filters.difficulty ?? ""}
                onChange={(event) =>
                    onChange({ difficulty: (event.target.value || null) as Difficulty | null })
                }
            >
                <option value="">Mọi độ khó</option>
                {DIFFICULTIES.map((difficulty) => (
                    <option key={difficulty} value={difficulty}>
                        {DIFFICULTY_LABELS[difficulty]}
                    </option>
                ))}
            </NativeSelect>
            {hasActiveReviewFilter(filters) ? (
                <Button type="button" variant="ghost" onClick={handleClear}>
                    Xoá lọc
                </Button>
            ) : null}
        </div>
    );
}
