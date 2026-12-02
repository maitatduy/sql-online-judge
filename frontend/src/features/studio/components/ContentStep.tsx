"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { NativeSelect } from "@/components/shared/NativeSelect";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiRequestError } from "@/lib/api-client";
import { DIFFICULTIES, DIFFICULTY_LABELS } from "@/lib/difficulty";
import { useUnsavedChangesWarning } from "@/lib/useUnsavedChangesWarning";

import { type ProblemSave, useStudioTags } from "../hooks/useStudioProblem";
import { problemInfoSchema, type ProblemInfoValues } from "../schemas";
import type { StudioProblem, UpdateProblemRequest } from "../types";
import { SaveBar } from "./SaveBar";
import { StatementEditor } from "./StatementEditor";
import { TagPicker } from "./TagPicker";

type ContentField = keyof ProblemInfoValues;

interface ContentStepProps {
    problem: StudioProblem;
    disabled: boolean;
    isSlugLocked: boolean;
    save: ProblemSave;
}

function serverErrorOf(error: Error | null, field: ContentField): string | undefined {
    if (!(error instanceof ApiRequestError)) {
        return undefined;
    }
    if (field === "slug" && error.code === "SLUG_TAKEN") {
        return error.message;
    }
    return error.errors.find((fieldError) => fieldError.field === field)?.message;
}

function sameTags(first: string[], second: string[]): boolean {
    return first.length === second.length && first.every((slug) => second.includes(slug));
}

function changesOf(values: ProblemInfoValues, problem: StudioProblem): UpdateProblemRequest {
    const title = values.title.trim();
    const tagSlugs = problem.tags.map((tag) => tag.slug);
    const editorial = problem.editorialMarkdown ?? "";
    return {
        ...(title !== problem.title ? { title } : {}),
        ...(values.slug !== problem.slug ? { slug: values.slug } : {}),
        ...(values.difficulty !== problem.difficulty ? { difficulty: values.difficulty } : {}),
        ...(sameTags(values.tagSlugs, tagSlugs) ? {} : { tagSlugs: values.tagSlugs }),
        ...(values.statementMarkdown !== problem.statementMarkdown
            ? { statementMarkdown: values.statementMarkdown }
            : {}),
        ...(values.editorialMarkdown !== editorial
            ? { editorialMarkdown: values.editorialMarkdown }
            : {}),
    };
}

export function ContentStep({ problem, disabled, isSlugLocked, save }: ContentStepProps) {
    const { data: tags } = useStudioTags();
    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isValid },
    } = useForm<ProblemInfoValues>({
        mode: "onChange",
        resolver: zodResolver(problemInfoSchema),
        defaultValues: {
            title: problem.title,
            slug: problem.slug,
            difficulty: problem.difficulty,
            tagSlugs: problem.tags.map((tag) => tag.slug),
            statementMarkdown: problem.statementMarkdown,
            editorialMarkdown: problem.editorialMarkdown ?? "",
        },
    });
    const values = watch();
    const hasChanges = Object.keys(changesOf(values, problem)).length > 0;
    useUnsavedChangesWarning(hasChanges);

    function errorOf(field: ContentField): string | undefined {
        return errors[field]?.message ?? serverErrorOf(save.error, field);
    }

    function textField(field: "title" | "slug", label: string, isReadOnly = false) {
        const message = errorOf(field);
        return (
            <div className="flex flex-col gap-1.5">
                <Label htmlFor={`problem-${field}`}>{label}</Label>
                <Input
                    id={`problem-${field}`}
                    autoComplete="off"
                    readOnly={isReadOnly}
                    className={isReadOnly ? "bg-surface-2 text-muted-foreground" : undefined}
                    {...(message
                        ? { "aria-invalid": true, "aria-describedby": `problem-${field}-error` }
                        : {})}
                    {...register(field)}
                />
                {message ? (
                    <p id={`problem-${field}-error`} className="text-[13px] text-destructive">
                        {message}
                    </p>
                ) : null}
            </div>
        );
    }

    function toggleTag(slug: string) {
        const next = values.tagSlugs.includes(slug)
            ? values.tagSlugs.filter((selected) => selected !== slug)
            : [...values.tagSlugs, slug];
        setValue("tagSlugs", next, { shouldValidate: true });
    }

    const submitSave = handleSubmit((validValues) => save.save(changesOf(validValues, problem)));

    return (
        <section aria-labelledby="content-step-title" className="rounded-lg border bg-card p-6">
            <h2 id="content-step-title" className="text-base font-bold">
                Đề bài
            </h2>
            <form noValidate onSubmit={(event) => void submitSave(event)}>
                <fieldset disabled={disabled} className="mt-4 flex flex-col gap-4">
                    <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)]">
                        {textField("title", "Tên bài")}
                        {textField("slug", "Slug", isSlugLocked)}
                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="problem-difficulty">Độ khó</Label>
                            <NativeSelect id="problem-difficulty" {...register("difficulty")}>
                                {DIFFICULTIES.map((difficulty) => (
                                    <option key={difficulty} value={difficulty}>
                                        {DIFFICULTY_LABELS[difficulty]}
                                    </option>
                                ))}
                            </NativeSelect>
                        </div>
                    </div>
                    <TagPicker
                        tags={tags?.items ?? []}
                        selected={values.tagSlugs}
                        error={errorOf("tagSlugs")}
                        onToggle={toggleTag}
                    />
                    <StatementEditor
                        value={values.statementMarkdown}
                        error={errorOf("statementMarkdown")}
                        onChange={(statement) =>
                            setValue("statementMarkdown", statement, { shouldValidate: true })
                        }
                    />
                    <details className="rounded-md border px-4 py-3">
                        <summary className="cursor-pointer text-sm font-semibold">
                            Lời giải chính thức
                        </summary>
                        <p className="mt-2 text-[13px] text-muted-foreground">
                            Không bắt buộc, chỉ người đã AC mới xem được.
                        </p>
                        <textarea
                            aria-label="Lời giải chính thức"
                            spellCheck={false}
                            {...register("editorialMarkdown")}
                            className="mt-2 block min-h-[200px] w-full resize-y rounded-md border bg-transparent p-4 text-[13px] leading-relaxed outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        />
                    </details>
                </fieldset>
            </form>
            {disabled ? null : (
                <div className="mt-5 border-t pt-4">
                    <SaveBar
                        hasChanges={hasChanges}
                        canSave={hasChanges && isValid}
                        isSaving={save.isSaving}
                        savedAt={save.savedAt}
                        onSave={() => void submitSave()}
                    />
                </div>
            )}
        </section>
    );
}
