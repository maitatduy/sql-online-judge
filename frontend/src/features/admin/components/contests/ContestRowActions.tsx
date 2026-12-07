import { Eye, Pencil, SquareArrowOutUpRight, Trash2 } from "lucide-react";

import { IconAction } from "@/components/shared/IconAction";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { ROUTES } from "@/lib/routes";

import type { AdminContestSummary } from "../../contests/types";

export type ContestRowAction = "edit" | "delete";

interface ContestRowActionsProps {
    contest: AdminContestSummary;
    onAction: (action: ContestRowAction, contest: AdminContestSummary) => void;
}

export function ContestRowActions({ contest, onAction }: ContestRowActionsProps) {
    const isUpcoming = contest.phase === "UPCOMING";

    return (
        <div className="flex justify-end gap-1">
            <IconAction
                label={`Xem trang contest ${contest.title}`}
                tooltip="Xem trang contest"
                icon={SquareArrowOutUpRight}
                href={ROUTES.contest(contest.slug)}
            />
            <IconAction
                label={`Xem chi tiết ${contest.title}`}
                tooltip="Xem chi tiết"
                icon={Eye}
                href={ADMIN_ROUTES.contest(contest.id)}
            />
            {isUpcoming ? (
                <>
                    <IconAction
                        label={`Sửa contest ${contest.title}`}
                        tooltip="Sửa"
                        icon={Pencil}
                        onClick={() => onAction("edit", contest)}
                    />
                    <IconAction
                        label={`Xoá contest ${contest.title}`}
                        tooltip="Xoá"
                        icon={Trash2}
                        onClick={() => onAction("delete", contest)}
                        className="hover:bg-destructive/10 hover:text-destructive"
                    />
                </>
            ) : null}
        </div>
    );
}
