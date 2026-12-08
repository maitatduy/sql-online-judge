"use client";

import { Save } from "lucide-react";
import { useState } from "react";

import { ErrorState } from "@/components/shared/ErrorState";
import { Markdown } from "@/components/shared/Markdown";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiRequestError } from "@/lib/api-client";

import { useEditorial, useUpdateEditorial } from "../../hooks/useSolutions";
import { MAX_EDITORIAL_LENGTH } from "../../solutions/api";
import { BlockLoading } from "../users/BlockStates";

interface EditorialFormProps {
    problemId: string;
    onSaved: () => void;
}

export function EditorialForm({ problemId, onSaved }: EditorialFormProps) {
    const { data, error, refetch } = useEditorial(problemId);

    if (error) {
        return (
            <ErrorState
                title="Chưa tải được lời giải"
                message={error.message}
                traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                onRetry={() => void refetch()}
            />
        );
    }
    if (!data) {
        return <BlockLoading label="Đang tải lời giải" rows={4} />;
    }
    return (
        <EditorialEditor
            problemId={problemId}
            initialMarkdown={data.editorialMarkdown ?? ""}
            onSaved={onSaved}
        />
    );
}

interface EditorialEditorProps {
    problemId: string;
    initialMarkdown: string;
    onSaved: () => void;
}

function EditorialEditor({ problemId, initialMarkdown, onSaved }: EditorialEditorProps) {
    const showToast = useToast();
    const update = useUpdateEditorial();
    const [markdown, setMarkdown] = useState(initialMarkdown);
    const isTooLong = markdown.length > MAX_EDITORIAL_LENGTH;
    const hasChanges = markdown !== initialMarkdown;

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        update.mutate(
            { problemId, markdown },
            {
                onSuccess: () => {
                    showToast(markdown.trim() ? "Đã lưu lời giải." : "Đã gỡ lời giải.");
                    onSaved();
                },
                onError: (error) => showToast(error.message, "error"),
            },
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <Tabs defaultValue="write">
                <TabsList>
                    <TabsTrigger value="write">Soạn</TabsTrigger>
                    <TabsTrigger value="preview">Xem trước</TabsTrigger>
                </TabsList>
                <TabsContent value="write">
                    <textarea
                        aria-label="Nội dung lời giải"
                        spellCheck={false}
                        value={markdown}
                        onChange={(event) => setMarkdown(event.target.value)}
                        placeholder="Viết lời giải bằng Markdown…"
                        className="block h-[50vh] w-full resize-y rounded-md border bg-transparent p-4 text-[13px] leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                </TabsContent>
                <TabsContent value="preview">
                    <div className="h-[50vh] overflow-y-auto rounded-md border p-4">
                        {markdown.trim() ? (
                            <Markdown>{markdown}</Markdown>
                        ) : (
                            <p className="text-muted-foreground">Chưa có nội dung.</p>
                        )}
                    </div>
                </TabsContent>
            </Tabs>
            {isTooLong ? (
                <p role="alert" className="text-destructive">
                    Lời giải tối đa 50 KB.
                </p>
            ) : null}
            <div className="flex justify-end gap-2">
                <Button type="submit" disabled={!hasChanges || isTooLong || update.isPending}>
                    <Save aria-hidden="true" />
                    Lưu lời giải
                </Button>
            </div>
        </form>
    );
}
