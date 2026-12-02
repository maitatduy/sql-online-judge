import { Markdown } from "@/components/shared/Markdown";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatNumber } from "@/lib/format";

import { MAX_STATEMENT_LENGTH } from "../schemas";

interface StatementEditorProps {
    value: string;
    error: string | undefined;
    onChange: (value: string) => void;
}

export function StatementEditor({ value, error, onChange }: StatementEditorProps) {
    return (
        <div className="flex flex-col gap-2">
            <Tabs defaultValue="write" className="overflow-hidden rounded-md border">
                <TabsList>
                    <TabsTrigger value="write">Soạn</TabsTrigger>
                    <TabsTrigger value="preview">Xem trước</TabsTrigger>
                </TabsList>
                <TabsContent value="write" forceMount className="data-[state=inactive]:hidden">
                    <textarea
                        aria-label="Đề bài"
                        value={value}
                        spellCheck={false}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? "statement-error" : "statement-length"}
                        onChange={(event) => onChange(event.target.value)}
                        className="block min-h-[360px] w-full resize-y bg-transparent p-4 text-[13px] leading-relaxed outline-none disabled:cursor-not-allowed disabled:opacity-60"
                    />
                </TabsContent>
                <TabsContent value="preview" className="min-h-[360px] p-4">
                    {value.trim() ? (
                        <Markdown>{value}</Markdown>
                    ) : (
                        <p className="text-muted-foreground">Chưa có nội dung để xem trước.</p>
                    )}
                </TabsContent>
            </Tabs>
            <div className="flex justify-between gap-3 text-[13px]">
                {error ? (
                    <p id="statement-error" className="text-destructive">
                        {error}
                    </p>
                ) : (
                    <span />
                )}
                <p id="statement-length" className="text-muted-foreground">
                    {formatNumber(value.length)} / {formatNumber(MAX_STATEMENT_LENGTH)} ký tự
                </p>
            </div>
        </div>
    );
}
