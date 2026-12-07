import { Search } from "lucide-react";

import { NativeSelect } from "@/components/shared/NativeSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebouncedSearch } from "@/lib/useDebouncedSearch";

import { CONTEST_PHASE_LABELS, type ContestPhase } from "@/lib/contest";

import {
    type AdminContestFilters,
    CONTEST_PHASES,
    hasActiveContestFilter,
} from "../../contests/search-params";
import type { ContestFilterChange } from "../../hooks/useAdminContestFilters";

interface ContestFiltersBarProps {
    filters: AdminContestFilters;
    onChange: (change: ContestFilterChange) => void;
    onClear: () => void;
}

export function ContestFiltersBar({ filters, onChange, onClear }: ContestFiltersBarProps) {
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
                    aria-label="Tìm contest"
                    placeholder="Tên contest hoặc slug…"
                    value={searchText}
                    onChange={(event) => changeSearchText(event.target.value)}
                    className="pl-8.5 shadow-none"
                />
            </div>
            <NativeSelect
                aria-label="Lọc theo giai đoạn"
                value={filters.phase ?? ""}
                onChange={(event) =>
                    onChange({ phase: (event.target.value || null) as ContestPhase | null })
                }
            >
                <option value="">Mọi giai đoạn</option>
                {CONTEST_PHASES.map((phase) => (
                    <option key={phase} value={phase}>
                        {CONTEST_PHASE_LABELS[phase]}
                    </option>
                ))}
            </NativeSelect>
            {hasActiveContestFilter(filters) ? (
                <Button type="button" variant="ghost" onClick={handleClear}>
                    Xoá lọc
                </Button>
            ) : null}
        </div>
    );
}
