import { Search } from "lucide-react";

import { NativeSelect } from "@/components/shared/NativeSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from "@/lib/difficulty";
import { useDebouncedSearch } from "@/lib/useDebouncedSearch";

import {
    CONTEST_CANDIDATE_VISIBILITIES,
    type ContestCandidateVisibility,
    type ContestLibraryFilters as Filters,
    hasActiveLibraryFilter,
} from "../../contests/library-filters";
import { VISIBILITY_LABELS } from "../../problem-bank/labels";

interface ContestLibraryFiltersProps {
    filters: Filters;
    onChange: (change: Partial<Omit<Filters, "page">>) => void;
    onClear: () => void;
}

export function ContestLibraryFilters({ filters, onChange, onClear }: ContestLibraryFiltersProps) {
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
                    aria-label="Tìm bài trong kho"
                    placeholder="Tên bài hoặc số bài…"
                    value={searchText}
                    onChange={(event) => changeSearchText(event.target.value)}
                    className="pl-8.5 shadow-none"
                />
            </div>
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
            <NativeSelect
                aria-label="Lọc theo phạm vi"
                value={filters.visibility ?? ""}
                onChange={(event) =>
                    onChange({
                        visibility: (event.target.value ||
                            null) as ContestCandidateVisibility | null,
                    })
                }
            >
                <option value="">Ẩn và chỉ trong contest</option>
                {CONTEST_CANDIDATE_VISIBILITIES.map((visibility) => (
                    <option key={visibility} value={visibility}>
                        {VISIBILITY_LABELS[visibility]}
                    </option>
                ))}
            </NativeSelect>
            {hasActiveLibraryFilter(filters) ? (
                <Button type="button" variant="ghost" onClick={handleClear}>
                    Xoá lọc
                </Button>
            ) : null}
        </div>
    );
}
