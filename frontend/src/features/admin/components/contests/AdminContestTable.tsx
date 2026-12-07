import Link from "next/link";

import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { formatContestMoment, formatMinutes } from "@/lib/contest";
import { cn } from "@/lib/utils";

import type { AdminContestSummary } from "../../contests/types";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";
import { AdminContestPhase } from "./AdminContestPhase";
import { ContestRowActions, type ContestRowAction } from "./ContestRowActions";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");
const TEXT_COLUMNS = ["Contest", "Bắt đầu", "Thời lượng", "Rating", "Giai đoạn"];

interface AdminContestTableProps {
    contests: AdminContestSummary[];
    onAction: (action: ContestRowAction, contest: AdminContestSummary) => void;
}

export function AdminContestTable({ contests, onAction }: AdminContestTableProps) {
    return (
        <div role="region" aria-label="Bảng contest" tabIndex={0} className="overflow-x-auto">
            <table
                aria-label="Contest"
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
                    {contests.map((contest) => (
                        <tr key={contest.id} className="hover:bg-surface/60">
                            <td className={BODY_CELL_CLASS}>
                                <Link
                                    href={ADMIN_ROUTES.contest(contest.id)}
                                    className="font-semibold hover:text-brand"
                                >
                                    {contest.title}
                                </Link>
                                <p className="text-muted-foreground">{contest.slug}</p>
                            </td>
                            <td className={`${BODY_CELL_CLASS} whitespace-nowrap`}>
                                <time dateTime={contest.startAt}>
                                    {formatContestMoment(contest.startAt)}
                                </time>
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                {formatMinutes(contest.durationMinutes)}
                            </td>
                            <td className={BODY_CELL_CLASS}>{contest.isRated ? "Có" : "Không"}</td>
                            <td className={BODY_CELL_CLASS}>
                                <AdminContestPhase phase={contest.phase} />
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <ContestRowActions contest={contest} onAction={onAction} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
