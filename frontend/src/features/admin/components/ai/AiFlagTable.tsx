import { MessagesSquare, SquareArrowOutUpRight } from "lucide-react";
import Link from "next/link";

import { IconAction } from "@/components/shared/IconAction";
import { formatRelativeTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

import type { AiBlockReason, AiFlag } from "../../ai/types";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");
const TEXT_COLUMNS = ["Người hỏi", "Câu hỏi", "Bài", "Lý do", "Thời gian"];

const REASON_LABELS: Record<AiBlockReason, string> = {
    SOLUTION_REVEAL: "Lộ lời giải",
    MODEL_REFUSAL: "Mô hình từ chối",
};

const REASON_CLASSES: Record<AiBlockReason, string> = {
    SOLUTION_REVEAL: "bg-ai/12 text-ai",
    MODEL_REFUSAL: "bg-surface-2 text-muted-foreground",
};

interface AiFlagTableProps {
    flags: AiFlag[];
    now: Date;
    onOpenConversation: (conversationId: string) => void;
}

export function AiFlagTable({ flags, now, onOpenConversation }: AiFlagTableProps) {
    return (
        <div
            role="region"
            aria-label="Bảng câu trả lời bị chặn"
            tabIndex={0}
            className="overflow-x-auto"
        >
            <table
                aria-label="Câu trả lời bị chặn"
                className="w-full min-w-[820px] border-collapse text-[13px]"
            >
                <thead>
                    <tr>
                        {TEXT_COLUMNS.map((column) => (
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
                    {flags.map((flag) => {
                        const asker = flag.username ?? "Người dùng";
                        return (
                            <tr key={flag.messageId} className="hover:bg-surface/60">
                                <td className={BODY_CELL_CLASS}>
                                    {flag.username ? (
                                        <Link
                                            href={ROUTES.adminUser(flag.username)}
                                            className="font-semibold hover:text-brand"
                                        >
                                            {flag.username}
                                        </Link>
                                    ) : (
                                        <span className="font-semibold">{asker}</span>
                                    )}
                                </td>
                                <td className={cn(BODY_CELL_CLASS, "max-w-md")}>
                                    <span className="line-clamp-2">{flag.question ?? "-"}</span>
                                </td>
                                <td className={cn(BODY_CELL_CLASS, "text-muted-foreground")}>
                                    {flag.problemSlug ?? "-"}
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <span
                                        className={cn(
                                            "inline-flex h-6 items-center rounded-full px-2.5 font-semibold whitespace-nowrap",
                                            REASON_CLASSES[flag.reason],
                                        )}
                                    >
                                        {REASON_LABELS[flag.reason]}
                                    </span>
                                </td>
                                <td
                                    className={cn(
                                        BODY_CELL_CLASS,
                                        "whitespace-nowrap text-muted-foreground",
                                    )}
                                >
                                    <time dateTime={flag.createdAt}>
                                        {formatRelativeTime(flag.createdAt, now)}
                                    </time>
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <div className="flex justify-end gap-1">
                                        {flag.problemSlug ? (
                                            <IconAction
                                                label={`Xem bài ${flag.problemSlug}`}
                                                tooltip="Xem bài"
                                                icon={SquareArrowOutUpRight}
                                                href={ROUTES.problem(flag.problemSlug)}
                                            />
                                        ) : null}
                                        <IconAction
                                            label={`Xem hội thoại của ${asker}`}
                                            tooltip="Xem hội thoại"
                                            icon={MessagesSquare}
                                            onClick={() => onOpenConversation(flag.conversationId)}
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
