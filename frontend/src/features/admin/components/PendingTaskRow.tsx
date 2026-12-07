import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { PendingTask, PendingTaskType } from "../types";

interface PendingTaskAppearance {
    label: string;
    href: string;
    countClassName: string;
}

const TASK_APPEARANCES: Record<PendingTaskType, PendingTaskAppearance> = {
    PROBLEM_REVIEW: {
        label: "Bài chờ duyệt",
        href: ADMIN_ROUTES.problemReviews,
        countClassName: "bg-count-review",
    },
    COURSE_REVIEW: {
        label: "Khoá học chờ duyệt",
        href: ADMIN_ROUTES.courseReviews,
        countClassName: "bg-count-review",
    },
    ABUSE_REPORT: {
        label: "Báo cáo vi phạm chờ xử lý",
        href: ADMIN_ROUTES.reports,
        countClassName: "bg-count-report",
    },
    AI_BLOCKED: {
        label: "Câu hỏi AI bị chặn hôm nay",
        href: ADMIN_ROUTES.ai,
        countClassName: "bg-count-ai-flag",
    },
};

interface PendingTaskRowProps {
    task: PendingTask;
}

export function PendingTaskRow({ task }: PendingTaskRowProps) {
    const { label, href, countClassName } = TASK_APPEARANCES[task.type];
    const isFailed = task.status === "error";

    return (
        <Link
            href={href}
            className="flex min-h-11 items-center gap-3 border-t px-4.5 py-3.5 hover:bg-surface"
        >
            <span className="min-w-0 flex-1">
                {label}
                {isFailed && (
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                        Chưa tải được số liệu
                    </span>
                )}
            </span>
            {!isFailed && (
                <span
                    className={cn(
                        "inline-flex h-6 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold text-white",
                        countClassName,
                    )}
                >
                    <span>{formatNumber(task.count)}</span>
                    <span className="sr-only"> việc</span>
                </span>
            )}
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </Link>
    );
}
