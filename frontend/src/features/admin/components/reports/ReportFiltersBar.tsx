import { NativeSelect } from "@/components/shared/NativeSelect";
import { Button } from "@/components/ui/button";

import type { ReportFilterChange } from "../../hooks/useReportFilters";
import { REPORT_STATUS_LABELS, REPORT_STATUSES, REPORT_TARGET_LABELS } from "../../reports/labels";
import {
    hasActiveReportFilter,
    readReportTarget,
    REPORT_TARGETS,
    type ReportFilters,
} from "../../reports/search-params";
import type { ReportStatus } from "../../reports/types";

interface ReportFiltersBarProps {
    filters: ReportFilters;
    onChange: (change: ReportFilterChange) => void;
    onClear: () => void;
}

export function ReportFiltersBar({ filters, onChange, onClear }: ReportFiltersBarProps) {
    return (
        <div className="flex flex-wrap items-center gap-2 border-b px-3.5 py-3">
            <NativeSelect
                aria-label="Lọc theo trạng thái"
                value={filters.status}
                onChange={(event) => onChange({ status: event.target.value as ReportStatus })}
            >
                {REPORT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                        {REPORT_STATUS_LABELS[status]}
                    </option>
                ))}
            </NativeSelect>
            <NativeSelect
                aria-label="Lọc theo loại nội dung"
                value={filters.targetType ?? ""}
                onChange={(event) => onChange({ targetType: readReportTarget(event.target.value) })}
            >
                <option value="">Mọi loại nội dung</option>
                {REPORT_TARGETS.map((target) => (
                    <option key={target} value={target}>
                        {REPORT_TARGET_LABELS[target]}
                    </option>
                ))}
            </NativeSelect>
            {hasActiveReportFilter(filters) ? (
                <Button type="button" variant="ghost" onClick={onClear}>
                    Xoá lọc
                </Button>
            ) : null}
        </div>
    );
}
