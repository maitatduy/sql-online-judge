"use client";

import { useState } from "react";

import { useToast } from "@/components/shared/ToastProvider";
import { ApiRequestError } from "@/lib/api-client";
import type { Dialect } from "@/lib/dialect";
import type { CompletionSchema } from "@/lib/sql-completion";
import { useUnsavedChangesWarning } from "@/lib/useUnsavedChangesWarning";

import {
    type AnswerDraft,
    draftFrom,
    isDraftComplete,
    requestFrom,
    withReference,
    withSeparateSolution,
} from "../answer-draft";
import { useSaveProblemAnswer } from "../hooks/useProblemAnswer";
import type { ProblemAnswer } from "../types";
import { AnswerCheckPanel } from "./AnswerCheckPanel";
import { CompareSettings } from "./CompareSettings";
import { SaveBar } from "./SaveBar";
import { SolutionEditors } from "./SolutionEditors";
import { TestcasePicker } from "./TestcasePicker";

interface AnswerFormProps {
    problemId: string;
    answer: ProblemAnswer;
    schema: CompletionSchema;
    disabled: boolean;
}

function fieldErrorOf(error: Error | null, fieldPrefix: string): string | undefined {
    return error instanceof ApiRequestError
        ? error.errors.find((fieldError) => fieldError.field.startsWith(fieldPrefix))?.message
        : undefined;
}

export function AnswerForm({ problemId, answer, schema, disabled }: AnswerFormProps) {
    const showToast = useToast();
    const [draft, setDraft] = useState<AnswerDraft>(() => draftFrom(answer));
    const save = useSaveProblemAnswer(problemId, (error) => {
        if (!(error instanceof ApiRequestError) || error.errors.length === 0) {
            showToast(`Chưa lưu được đáp án. ${error.message}`, "error");
        }
    });
    const hasChanges =
        JSON.stringify(requestFrom(draft)) !== JSON.stringify(requestFrom(draftFrom(answer)));
    useUnsavedChangesWarning(hasChanges);

    function update(change: Partial<AnswerDraft>) {
        setDraft((current) => ({ ...current, ...change }));
    }

    function handleToggleDialect(dialect: Dialect, isEnabled: boolean) {
        setDraft((current) => withSeparateSolution(current, dialect, isEnabled));
    }

    function handleReferenceChange(dialect: Dialect) {
        setDraft((current) => withReference(current, dialect));
    }

    return (
        <div className="flex flex-col gap-6">
            <SolutionEditors
                sqlByDialect={draft.sqlByDialect}
                referenceDialect={draft.referenceDialect}
                enabledDialects={draft.enabledDialects}
                schema={schema}
                disabled={disabled}
                error={fieldErrorOf(save.error, "solutions")}
                onSqlChange={(dialect, sql) =>
                    update({ sqlByDialect: { ...draft.sqlByDialect, [dialect]: sql } })
                }
                onReferenceChange={handleReferenceChange}
                onToggleDialect={handleToggleDialect}
            />
            <TestcasePicker
                variants={answer.variants}
                selectedIds={draft.testcaseIds}
                disabled={disabled}
                error={fieldErrorOf(save.error, "testcaseVariantIds")}
                onChange={(testcaseIds) => update({ testcaseIds })}
            />
            <details className="rounded-md border px-4 py-3">
                <summary className="cursor-pointer text-sm font-semibold">Nâng cao</summary>
                <div className="mt-3">
                    <CompareSettings
                        requiresOrder={draft.requiresOrder}
                        compareColumnNames={draft.compareColumnNames}
                        floatTolerance={draft.floatTolerance}
                        disabled={disabled}
                        error={fieldErrorOf(save.error, "floatTolerance")}
                        onRequiresOrderChange={(requiresOrder) => update({ requiresOrder })}
                        onCompareColumnNamesChange={(compareColumnNames) =>
                            update({ compareColumnNames })
                        }
                        onFloatToleranceChange={(floatTolerance) => update({ floatTolerance })}
                    />
                </div>
            </details>
            {disabled ? null : (
                <div className="border-t pt-4">
                    <SaveBar
                        hasChanges={hasChanges}
                        canSave={hasChanges && isDraftComplete(draft)}
                        isSaving={save.isSaving}
                        savedAt={save.savedAt}
                        onSave={() => save.save(requestFrom(draft))}
                    />
                </div>
            )}
            {disabled ? null : (
                <AnswerCheckPanel
                    key={save.savedAt ?? "saved"}
                    problemId={problemId}
                    canCheck={!hasChanges && answer.testcases.length > 0}
                />
            )}
        </div>
    );
}
