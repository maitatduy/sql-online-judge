import { TriangleAlert } from "lucide-react";

import { formatNumber } from "@/lib/format";

import { formatWaitDuration } from "../format";
import type { JudgeQueueSummary } from "../types";

interface QueueProps {
    queue: JudgeQueueSummary;
}

export function QueueSize({ queue }: QueueProps) {
    if (!queue.isDegraded) {
        return formatNumber(queue.size);
    }
    return (
        <span className="inline-flex items-center gap-2 text-status-busy">
            {formatNumber(queue.size)}
            <TriangleAlert aria-hidden="true" className="size-5" />
            <span className="sr-only">Cao hơn bình thường</span>
        </span>
    );
}

export function QueueWait({ queue }: QueueProps) {
    return (
        <p className="mt-1 text-xs font-semibold text-muted-foreground">
            Chờ trung bình {formatWaitDuration(queue.averageWaitMs)}
        </p>
    );
}
