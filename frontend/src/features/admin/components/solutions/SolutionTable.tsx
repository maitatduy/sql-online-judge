import { ExternalLink, Pencil } from "lucide-react";

import { DifficultyLabel } from "@/components/shared/DifficultyLabel";
import { IconAction } from "@/components/shared/IconAction";
import { formatRelativeTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

import type { BankProblem } from "../../problem-bank/types";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");
const TEXT_COLUMNS = ["Bài", "Độ khó", "Lời giải", "Cập nhật"];

interface SolutionTableProps {
    problems: BankProblem[];
    now: Date;
    onEdit: (problem: BankProblem) => void;
}

export function SolutionTable({ problems, now, onEdit }: SolutionTableProps) {
    return (
        <div
            role="region"
            aria-label="Bảng lời giải chính thức"
            tabIndex={0}
            className="overflow-x-auto"
        >
            <table
                aria-label="Lời giải chính thức"
                className="w-full min-w-[720px] border-collapse text-[13px]"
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
                    {problems.map((problem) => (
                        <tr key={problem.id} className="hover:bg-surface/60">
                            <td className={BODY_CELL_CLASS}>
                                <button
                                    type="button"
                                    onClick={() => onEdit(problem)}
                                    className="text-left font-semibold hover:text-brand"
                                >
                                    {problem.number === null
                                        ? problem.title
                                        : `${problem.number}. ${problem.title}`}
                                </button>
                                <p className="text-muted-foreground">{problem.slug}</p>
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <DifficultyLabel difficulty={problem.difficulty} />
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <span
                                    className={cn(
                                        "inline-flex h-6 items-center rounded-full px-2.5 font-semibold whitespace-nowrap",
                                        problem.hasEditorial
                                            ? "bg-brand/12 text-brand"
                                            : "bg-surface-2 text-muted-foreground",
                                    )}
                                >
                                    {problem.hasEditorial ? "Đã có" : "Chưa có"}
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
                                        label={`Sửa lời giải bài ${problem.title}`}
                                        tooltip="Sửa lời giải"
                                        icon={Pencil}
                                        onClick={() => onEdit(problem)}
                                    />
                                    <IconAction
                                        label={`Mở bài ${problem.title} trong Studio`}
                                        tooltip="Mở trong Studio"
                                        icon={ExternalLink}
                                        href={`${ROUTES.studioProblems}/${problem.id}/publish`}
                                    />
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
