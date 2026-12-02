import { formatDateKey, vietnamDateKey } from "@/lib/activity-calendar";
import { formatNumber } from "@/lib/format";

import type { RatingPoint } from "../types";
import { RatingChange } from "./RatingSummary";

interface RatingTooltipProps {
    point: RatingPoint;
    change: number | null;
}

export function RatingTooltip({ point, change }: RatingTooltipProps) {
    return (
        <div className="flex max-w-60 flex-col gap-0.5 rounded-md border bg-card px-3 py-2 text-[13px] shadow-md">
            <span className="truncate font-semibold">{point.contestTitle}</span>
            <span className="text-muted-foreground">
                {formatDateKey(vietnamDateKey(new Date(point.finishedAt)))}
            </span>
            <span className="mt-1 flex items-center gap-2">
                <span className="text-base font-extrabold">{formatNumber(point.rating)}</span>
                {change ? <RatingChange change={change} /> : null}
            </span>
            <span className="text-muted-foreground">Hạng #{formatNumber(point.rank)}</span>
        </div>
    );
}
