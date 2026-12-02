import type { Dialect } from "@/lib/dialect";

import type { ProblemAnswer, SaveProblemAnswerRequest } from "./types";

export const ANSWER_DIALECTS: readonly Dialect[] = ["POSTGRESQL", "MYSQL", "SQLITE"];
const DEFAULT_REFERENCE_DIALECT: Dialect = "POSTGRESQL";

export interface AnswerDraft {
    sqlByDialect: Record<Dialect, string>;
    referenceDialect: Dialect;
    enabledDialects: Dialect[];
    testcaseIds: string[];
    requiresOrder: boolean;
    compareColumnNames: boolean;
    floatTolerance: string;
}

function inAnswerOrder(dialects: Iterable<Dialect>): Dialect[] {
    const chosen = new Set(dialects);
    return ANSWER_DIALECTS.filter((dialect) => chosen.has(dialect));
}

export function draftFrom(answer: ProblemAnswer): AnswerDraft {
    const sqlByDialect: Record<Dialect, string> = { POSTGRESQL: "", MYSQL: "", SQLITE: "" };
    answer.solutions.forEach((solution) => {
        sqlByDialect[solution.dialect] = solution.sql;
    });
    const referenceDialect =
        answer.referenceDialect ?? answer.solutions[0]?.dialect ?? DEFAULT_REFERENCE_DIALECT;
    return {
        sqlByDialect,
        referenceDialect,
        enabledDialects: inAnswerOrder([
            referenceDialect,
            ...answer.solutions.map((solution) => solution.dialect),
        ]),
        testcaseIds:
            answer.testcases.length > 0
                ? answer.testcases.map((testcase) => testcase.variantId)
                : [...answer.variants]
                      .sort((first, second) => Number(second.isPublic) - Number(first.isPublic))
                      .map((variant) => variant.id),
        requiresOrder: answer.requiresOrder,
        compareColumnNames: answer.compareColumnNames,
        floatTolerance: String(answer.floatTolerance),
    };
}

export function withReference(draft: AnswerDraft, dialect: Dialect): AnswerDraft {
    const previous = draft.referenceDialect;
    if (dialect === previous) {
        return draft;
    }
    if (draft.enabledDialects.includes(dialect)) {
        return { ...draft, referenceDialect: dialect };
    }
    return {
        ...draft,
        referenceDialect: dialect,
        sqlByDialect: { ...draft.sqlByDialect, [dialect]: draft.sqlByDialect[previous] },
        enabledDialects: inAnswerOrder([
            dialect,
            ...draft.enabledDialects.filter((enabled) => enabled !== previous),
        ]),
    };
}

export function withSeparateSolution(
    draft: AnswerDraft,
    dialect: Dialect,
    isEnabled: boolean,
): AnswerDraft {
    if (dialect === draft.referenceDialect) {
        return draft;
    }
    const others = draft.enabledDialects.filter((enabled) => enabled !== dialect);
    return { ...draft, enabledDialects: inAnswerOrder(isEnabled ? [...others, dialect] : others) };
}

export function requestFrom(draft: AnswerDraft): SaveProblemAnswerRequest {
    return {
        solutions: draft.enabledDialects.map((dialect) => ({
            dialect,
            sql: draft.sqlByDialect[dialect],
        })),
        referenceDialect: draft.referenceDialect,
        testcaseVariantIds: draft.testcaseIds,
        requiresOrder: draft.requiresOrder,
        compareColumnNames: draft.compareColumnNames,
        floatTolerance: Number(draft.floatTolerance),
    };
}

export function isToleranceValid(floatTolerance: string): boolean {
    const value = Number(floatTolerance);
    return floatTolerance.trim() !== "" && Number.isFinite(value) && value >= 0 && value <= 1;
}

export function isDraftComplete(draft: AnswerDraft): boolean {
    return (
        draft.enabledDialects.every((dialect) => draft.sqlByDialect[dialect].trim() !== "") &&
        draft.testcaseIds.length > 0 &&
        isToleranceValid(draft.floatTolerance)
    );
}
