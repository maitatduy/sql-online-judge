import { Eye } from "lucide-react";
import Link from "next/link";

import { IconAction } from "@/components/shared/IconAction";
import { formatNumber, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import { REPORT_REASON_LABELS, REPORT_TARGET_LABELS } from "../../reports/labels";
import { reportCaseHref } from "../../reports/search-params";
import type { ReportCase, ReportReason } from "../../reports/types";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");
const TEXT_COLUMNS = ["Nội dung", "Loại", "Tác giả", "Lý do chính"];

function topReason(reportCase: ReportCase): ReportReason | null {
    const entries = Object.entries(reportCase.reasons) as [ReportReason, number][];
    return entries.sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

interface ReportCaseTableProps {
    cases: ReportCase[];
    now: Date;
}

export function ReportCaseTable({ cases, now }: ReportCaseTableProps) {
    return (
        <div role="region" aria-label="Bảng báo cáo" tabIndex={0} className="overflow-x-auto">
            <table
                aria-label="Báo cáo vi phạm"
                className="w-full min-w-[860px] border-collapse text-[13px]"
            >
                <thead>
                    <tr>
                        {TEXT_COLUMNS.map((column) => (
                            <th key={column} scope="col" className={TABLE_HEADER_CLASS}>
                                {column}
                            </th>
                        ))}
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Số báo cáo
                        </th>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Gần nhất
                        </th>
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Hành động
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {cases.map((reportCase) => {
                        const href = reportCaseHref(reportCase);
                        const reason = topReason(reportCase);
                        return (
                            <tr
                                key={`${reportCase.targetType}-${reportCase.targetId}`}
                                className="hover:bg-surface/60"
                            >
                                <td className={cn(BODY_CELL_CLASS, "max-w-md")}>
                                    <Link
                                        href={href}
                                        className="line-clamp-2 font-semibold hover:text-brand"
                                    >
                                        {reportCase.preview}
                                    </Link>
                                </td>
                                <td className={cn(BODY_CELL_CLASS, "whitespace-nowrap")}>
                                    {REPORT_TARGET_LABELS[reportCase.targetType]}
                                </td>
                                <td className={cn(BODY_CELL_CLASS, "text-muted-foreground")}>
                                    {reportCase.authorUsername ?? "Người dùng"}
                                </td>
                                <td className={cn(BODY_CELL_CLASS, "whitespace-nowrap")}>
                                    {reason ? REPORT_REASON_LABELS[reason] : "-"}
                                </td>
                                <td className={`${BODY_CELL_CLASS} text-right`}>
                                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-count-report px-2 font-bold text-white">
                                        {formatNumber(reportCase.reportCount)}
                                    </span>
                                </td>
                                <td
                                    className={cn(
                                        BODY_CELL_CLASS,
                                        "whitespace-nowrap text-muted-foreground",
                                    )}
                                >
                                    <time dateTime={reportCase.latestReportAt}>
                                        {formatRelativeTime(reportCase.latestReportAt, now)}
                                    </time>
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <div className="flex justify-end gap-1">
                                        <IconAction
                                            label={`Xem chi tiết báo cáo: ${reportCase.preview}`}
                                            tooltip="Xem chi tiết"
                                            icon={Eye}
                                            href={href}
                                        />
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
