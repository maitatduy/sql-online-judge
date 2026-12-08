import { ClipboardCheck, Pencil } from "lucide-react";
import Link from "next/link";

import { DifficultyLabel } from "@/components/shared/DifficultyLabel";
import { IconAction } from "@/components/shared/IconAction";
import { formatRelativeTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { REVIEW_STATUS_LABELS } from "../../problem-reviews/labels";
import { reviewProblemHref } from "../../problem-reviews/search-params";
import type { ReviewProblemSummary } from "../../problem-reviews/types";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");
const TEXT_COLUMNS = ["Bài", "Độ khó", "Trạng thái", "Cập nhật"];

interface ReviewProblemTableProps {
    problems: ReviewProblemSummary[];
    now: Date;
}

export function ReviewProblemTable({ problems, now }: ReviewProblemTableProps) {
    return (
        <div role="region" aria-label="Bảng bài cần duyệt" tabIndex={0} className="overflow-x-auto">
            <table
                aria-label="Bài cần duyệt"
                className="w-full min-w-[760px] border-collapse text-[13px]"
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
                    {problems.map((problem) => {
                        const href = reviewProblemHref(problem.id);
                        return (
                            <tr key={problem.id} className="hover:bg-surface/60">
                                <td className={BODY_CELL_CLASS}>
                                    <Link href={href} className="font-semibold hover:text-brand">
                                        {problem.number === null
                                            ? problem.title
                                            : `${problem.number}. ${problem.title}`}
                                    </Link>
                                    <p className="text-muted-foreground">{problem.slug}</p>
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <DifficultyLabel difficulty={problem.difficulty} />
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <span className="inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 font-semibold whitespace-nowrap text-muted-foreground">
                                        {REVIEW_STATUS_LABELS[problem.status]}
                                    </span>
                                </td>
                                <td
                                    className={cn(
                                        BODY_CELL_CLASS,
                                        "whitespace-nowrap text-muted-foreground",
                                    )}
                                >
                                    <time dateTime={problem.updatedAt}>
                                        {formatRelativeTime(problem.updatedAt, now)}
                                    </time>
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <div className="flex justify-end gap-1">
                                        <IconAction
                                            label={`Xem và duyệt bài ${problem.title}`}
                                            tooltip="Xem và duyệt"
                                            icon={ClipboardCheck}
                                            href={href}
                                        />
                                        <IconAction
                                            label={`Mở bài ${problem.title} trong Studio`}
                                            tooltip="Mở trong Studio"
                                            icon={Pencil}
                                            href={`${ROUTES.studioProblems}/${problem.id}/publish`}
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
