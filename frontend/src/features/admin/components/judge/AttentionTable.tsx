import { Eye, RotateCcw } from "lucide-react";
import Link from "next/link";

import { IconAction } from "@/components/shared/IconAction";
import { DIALECT_LABELS } from "@/lib/dialect";
import { formatRelativeTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { useNow } from "@/lib/useNow";
import { cn } from "@/lib/utils";

import { problemLabel } from "../../submissions/labels";
import type { AdminSubmission } from "../../submissions/types";
import { SubmissionResult } from "../submissions/SubmissionResult";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");
const COLUMNS = ["Lúc nộp", "Người nộp", "Bài", "Dialect", "Tình trạng"];

interface AttentionTableProps {
    submissions: AdminSubmission[];
    rejudgingId: string | null;
    onOpen: (submissionId: string) => void;
    onRejudge: (submissionId: string) => void;
}

export function AttentionTable({
    submissions,
    rejudgingId,
    onOpen,
    onRejudge,
}: AttentionTableProps) {
    const now = useNow();

    return (
        <div role="region" aria-label="Bảng bài cần xử lý" tabIndex={0} className="overflow-x-auto">
            <table
                aria-label="Bài cần xử lý"
                className="w-full min-w-[820px] border-collapse text-[13px]"
            >
                <thead>
                    <tr>
                        {COLUMNS.map((column) => (
                            <th key={column} scope="col" className={TABLE_HEADER_CLASS}>
                                {column}
                            </th>
                        ))}
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Hành động
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {submissions.map((submission) => {
                        const label = problemLabel(submission);
                        return (
                            <tr key={submission.id} className="hover:bg-surface">
                                <td className={`${BODY_CELL_CLASS} whitespace-nowrap`}>
                                    {formatRelativeTime(submission.createdAt, now)}
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    {submission.username ? (
                                        <Link
                                            href={ROUTES.adminUser(submission.username)}
                                            className="font-semibold text-brand hover:underline"
                                        >
                                            {submission.username}
                                        </Link>
                                    ) : (
                                        <span className="text-muted-foreground">
                                            Tài khoản đã xoá
                                        </span>
                                    )}
                                </td>
                                <td className={`${BODY_CELL_CLASS} max-w-72 truncate`}>{label}</td>
                                <td className={BODY_CELL_CLASS}>
                                    {DIALECT_LABELS[submission.dialect]}
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <span className="inline-flex items-center gap-2">
                                        <SubmissionResult submission={submission} />
                                        {submission.status === "COMPLETED" ? null : (
                                            <span className="text-[13px] text-muted-foreground">
                                                Bị kẹt
                                            </span>
                                        )}
                                    </span>
                                </td>
                                <td className={`${BODY_CELL_CLASS} whitespace-nowrap text-right`}>
                                    <span className="inline-flex justify-end gap-1">
                                        <IconAction
                                            label={`Xem bài nộp ${label}`}
                                            tooltip="Xem chi tiết"
                                            icon={Eye}
                                            onClick={() => onOpen(submission.id)}
                                        />
                                        <IconAction
                                            label={`Chấm lại bài nộp ${label}`}
                                            tooltip="Chấm lại"
                                            icon={RotateCcw}
                                            disabled={rejudgingId === submission.id}
                                            onClick={() => onRejudge(submission.id)}
                                        />
                                    </span>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
