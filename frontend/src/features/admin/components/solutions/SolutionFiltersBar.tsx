import { Search } from "lucide-react";

import { NativeSelect } from "@/components/shared/NativeSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebouncedSearch } from "@/lib/useDebouncedSearch";

import type { SolutionFilterChange } from "../../hooks/useSolutionFilters";
import {
    EDITORIAL_FILTER_LABELS,
    EDITORIAL_FILTERS,
    type EditorialFilter,
    hasActiveSolutionFilter,
    type SolutionFilters,
} from "../../solutions/search-params";

interface SolutionFiltersBarProps {
    filters: SolutionFilters;
    onChange: (change: SolutionFilterChange) => void;
    onClear: () => void;
}

export function SolutionFiltersBar({ filters, onChange, onClear }: SolutionFiltersBarProps) {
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
                    aria-label="Tìm bài"
                    placeholder="Tên bài hoặc số bài…"
                    value={searchText}
                    onChange={(event) => changeSearchText(event.target.value)}
                    className="pl-8.5 shadow-none"
                />
            </div>
            <NativeSelect
                aria-label="Lọc theo lời giải"
                value={filters.editorial ?? ""}
                onChange={(event) =>
                    onChange({ editorial: (event.target.value || null) as EditorialFilter | null })
                }
            >
                <option value="">Mọi bài</option>
                {EDITORIAL_FILTERS.map((filter) => (
                    <option key={filter} value={filter}>
                        {EDITORIAL_FILTER_LABELS[filter]}
                    </option>
                ))}
            </NativeSelect>
            {hasActiveSolutionFilter(filters) ? (
                <Button type="button" variant="ghost" onClick={handleClear}>
                    Xoá lọc
                </Button>
            ) : null}
        </div>
    );
}
