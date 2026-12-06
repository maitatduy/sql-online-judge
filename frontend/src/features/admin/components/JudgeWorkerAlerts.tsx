import { TriangleAlert } from "lucide-react";

import { formatTime } from "@/lib/format";

import type { JudgeWorker } from "../types";

interface JudgeWorkerAlertsProps {
    workers: JudgeWorker[];
}

export function JudgeWorkerAlerts({ workers }: JudgeWorkerAlertsProps) {
    return (
        <>
            {workers
                .filter((worker) => worker.status === "DISCONNECTED")
                .map((worker) => (
                    <div
                        key={worker.name}
                        role="alert"
                        className="mx-4.5 mt-3.5 flex items-center gap-3 rounded-lg border border-status-down/30 bg-status-down/8 px-3.5 py-3 text-sm"
                    >
                        <TriangleAlert
                            aria-hidden="true"
                            className="size-4.5 shrink-0 text-status-down"
                        />
                        <span>
                            <strong>{worker.name}</strong> mất kết nối từ{" "}
                            {formatTime(worker.lastSeenAt)}
                        </span>
                    </div>
                ))}
        </>
    );
}
