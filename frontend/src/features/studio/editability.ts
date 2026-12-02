import { EDITABLE_STATUSES, type StudioProblem } from "./types";

export function canEditAnswer(problem: StudioProblem): boolean {
    return (
        EDITABLE_STATUSES.includes(problem.status) ||
        problem.revisionStatus === "EDITING" ||
        problem.revisionStatus === "CHANGES_REQUESTED"
    );
}
