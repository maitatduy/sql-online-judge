import { LazySqlEditor } from "@/components/shared/LazySqlEditor";
import { NativeSelect } from "@/components/shared/NativeSelect";
import { type Dialect, DIALECT_LABELS } from "@/lib/dialect";
import type { CompletionSchema } from "@/lib/sql-completion";

import { ANSWER_DIALECTS } from "../answer-draft";

interface SolutionEditorsProps {
    sqlByDialect: Record<Dialect, string>;
    referenceDialect: Dialect;
    enabledDialects: Dialect[];
    schema: CompletionSchema;
    disabled: boolean;
    error: string | undefined;
    onSqlChange: (dialect: Dialect, sql: string) => void;
    onReferenceChange: (dialect: Dialect) => void;
    onToggleDialect: (dialect: Dialect, isEnabled: boolean) => void;
}

interface SolutionEditorProps {
    dialect: Dialect;
    sql: string;
    schema: CompletionSchema;
    disabled: boolean;
    onChange: (sql: string) => void;
}

function SolutionEditor({ dialect, sql, schema, disabled, onChange }: SolutionEditorProps) {
    return (
        <div className="h-48 overflow-hidden rounded-md border">
            <LazySqlEditor
                value={sql}
                onChange={onChange}
                ariaLabel={`Đáp án ${DIALECT_LABELS[dialect]}`}
                readOnly={disabled}
                schema={schema}
            />
        </div>
    );
}

export function SolutionEditors({
    sqlByDialect,
    referenceDialect,
    enabledDialects,
    schema,
    disabled,
    error,
    onSqlChange,
    onReferenceChange,
    onToggleDialect,
}: SolutionEditorsProps) {
    const otherDialects = ANSWER_DIALECTS.filter((dialect) => dialect !== referenceDialect);
    const separateDialects = enabledDialects.filter((dialect) => dialect !== referenceDialect);

    return (
        <fieldset className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <legend className="text-sm font-semibold">Đáp án chuẩn</legend>
                <NativeSelect
                    aria-label="Viết đáp án bằng"
                    value={referenceDialect}
                    disabled={disabled}
                    onChange={(event) => onReferenceChange(event.target.value as Dialect)}
                >
                    {ANSWER_DIALECTS.map((dialect) => (
                        <option key={dialect} value={dialect}>
                            {DIALECT_LABELS[dialect]}
                        </option>
                    ))}
                </NativeSelect>
            </div>
            <SolutionEditor
                dialect={referenceDialect}
                sql={sqlByDialect[referenceDialect]}
                schema={schema}
                disabled={disabled}
                onChange={(sql) => onSqlChange(referenceDialect, sql)}
            />
            <p className="text-[13px] text-muted-foreground">
                Dialect khác được máy thử bằng chính đáp án này.
            </p>
            <div className="flex flex-wrap gap-4">
                {otherDialects.map((dialect) => (
                    <label key={dialect} className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={enabledDialects.includes(dialect)}
                            disabled={disabled}
                            onChange={(event) => onToggleDialect(dialect, event.target.checked)}
                        />
                        {`Viết riêng cho ${DIALECT_LABELS[dialect]}`}
                    </label>
                ))}
            </div>
            {separateDialects.map((dialect) => (
                <div key={dialect} className="flex flex-col gap-1.5">
                    <p aria-hidden="true" className="text-sm font-medium">
                        {DIALECT_LABELS[dialect]}
                    </p>
                    <SolutionEditor
                        dialect={dialect}
                        sql={sqlByDialect[dialect]}
                        schema={schema}
                        disabled={disabled}
                        onChange={(sql) => onSqlChange(dialect, sql)}
                    />
                </div>
            ))}
            {error ? <p className="text-[13px] text-destructive">{error}</p> : null}
        </fieldset>
    );
}
