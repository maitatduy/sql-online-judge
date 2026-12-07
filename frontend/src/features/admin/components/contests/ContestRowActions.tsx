import { Eye, Pencil, SquareArrowOutUpRight } from "lucide-react";

import { IconAction } from "@/components/shared/IconAction";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { ROUTES } from "@/lib/routes";

import type { AdminContestSummary } from "../../contests/types";

interface ContestRowActionsProps {
    contest: AdminContestSummary;
}

export function ContestRowActions({ contest }: ContestRowActionsProps) {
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
                label={`${isUpcoming ? "Sửa đề" : "Xem chi tiết"} ${contest.title}`}
                tooltip={isUpcoming ? "Sửa đề" : "Xem chi tiết"}
                icon={isUpcoming ? Pencil : Eye}
                href={ADMIN_ROUTES.contest(contest.id)}
            />
        </div>
    );
}
