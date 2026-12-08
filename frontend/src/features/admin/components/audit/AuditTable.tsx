import { Eye } from "lucide-react";

import { IconAction } from "@/components/shared/IconAction";
import { AUDIT_ACTION_LABELS } from "@/features/admin/audit/action-labels";
import { targetSummaryOf } from "@/features/admin/audit/entry-summary";
import type { AuditLogEntry } from "@/features/admin/audit/types";
import { formatAuditMoment, formatAuditTime } from "@/features/admin/format";
import { cn } from "@/lib/utils";

import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";
import { AuditActionLabel } from "./AuditActionLabel";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");

interface AuditTableProps {
    entries: AuditLogEntry[];
    onView: (entryId: string) => void;
    now: Date;
}

export function AuditTable({ entries, onView, now }: AuditTableProps) {
    return (
        <table
            aria-label="Nhật ký thao tác"
            className="w-full min-w-[760px] border-collapse text-[13px]"
        >
            <thead>
                <tr>
                    <th scope="col" className={cn(TABLE_HEADER_CLASS, "w-36")}>
                        Thời gian
                    </th>
                    <th scope="col" className={cn(TABLE_HEADER_CLASS, "w-32")}>
                        Người thực hiện
                    </th>
                    <th scope="col" className={TABLE_HEADER_CLASS}>
                        Thao tác
                    </th>
                    <th scope="col" className={TABLE_HEADER_CLASS}>
                        Đối tượng
                    </th>
                    <th scope="col" className={TABLE_HEADER_CLASS}>
                        Lý do
                    </th>
                    <th scope="col" className={cn(TABLE_HEADER_CLASS, "w-24 text-right")}>
                        Hành động
                    </th>
                </tr>
            </thead>
            <tbody>
                {entries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-surface">
                        <td className={cn(BODY_CELL_CLASS, "text-muted-foreground")}>
                            {formatAuditMoment(entry.occurredAt, now)}
                        </td>
                        <td className={cn(BODY_CELL_CLASS, "font-semibold")}>
                            {entry.actorUsername}
                        </td>
                        <td className={BODY_CELL_CLASS}>
                            <AuditActionLabel action={entry.action} />
                        </td>
                        <td className={cn(BODY_CELL_CLASS, "text-[12.5px]")}>
                            {targetSummaryOf(entry)}
                        </td>
                        <td className={cn(BODY_CELL_CLASS, "text-muted-foreground")}>
                            {entry.reason ?? "-"}
                        </td>
                        <td className={cn(BODY_CELL_CLASS, "text-right")}>
                            <div className="flex justify-end">
                                <IconAction
                                    label={`Xem chi tiết: ${AUDIT_ACTION_LABELS[entry.action]} lúc ${formatAuditTime(entry.occurredAt)}`}
                                    tooltip="Xem chi tiết"
                                    icon={Eye}
                                    onClick={() => onView(entry.id)}
                                />
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
