import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";

import { JudgeWorkersCard } from "./JudgeWorkersCard";
import { OverviewStatTiles } from "./OverviewStatTiles";
import { PendingTasksCard } from "./PendingTasksCard";
import { SubmissionTotalSection } from "./SubmissionTotalSection";

export function AdminOverview() {
    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-6 px-4 pt-7 pb-12 md:px-8">
            <h1 className="text-[26px] font-extrabold">Tổng quan</h1>
            <OverviewStatTiles />
            <SubmissionTotalSection />
            <div className="flex flex-wrap items-start gap-5">
                <JudgeWorkersCard />
                <PendingTasksCard />
            </div>
        </main>
    );
}
