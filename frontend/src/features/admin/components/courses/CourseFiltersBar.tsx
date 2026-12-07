import { Search } from "lucide-react";

import { NativeSelect } from "@/components/shared/NativeSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebouncedSearch } from "@/lib/useDebouncedSearch";

import { type AdminCourseFilters, hasActiveCourseFilter } from "../../courses/search-params";
import {
    ADMIN_COURSE_STATUS_LABELS,
    ADMIN_COURSE_STATUSES,
    type AdminCourseStatus,
} from "../../courses/types";
import type { CourseFilterChange } from "../../hooks/useAdminCourseFilters";

interface CourseFiltersBarProps {
    filters: AdminCourseFilters;
    onChange: (change: CourseFilterChange) => void;
    onClear: () => void;
}

export function CourseFiltersBar({ filters, onChange, onClear }: CourseFiltersBarProps) {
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
                    aria-label="Tìm khoá học"
                    placeholder="Tên khoá hoặc slug…"
                    value={searchText}
                    onChange={(event) => changeSearchText(event.target.value)}
                    className="pl-8.5 shadow-none"
                />
            </div>
            <NativeSelect
                aria-label="Lọc theo trạng thái"
                value={filters.status ?? ""}
                onChange={(event) =>
                    onChange({ status: (event.target.value || null) as AdminCourseStatus | null })
                }
            >
                <option value="">Mọi trạng thái</option>
                {ADMIN_COURSE_STATUSES.map((status) => (
                    <option key={status} value={status}>
                        {ADMIN_COURSE_STATUS_LABELS[status]}
                    </option>
                ))}
            </NativeSelect>
            {hasActiveCourseFilter(filters) ? (
                <Button type="button" variant="ghost" onClick={handleClear}>
                    Xoá lọc
                </Button>
            ) : null}
        </div>
    );
}
