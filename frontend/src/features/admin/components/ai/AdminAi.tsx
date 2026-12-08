"use client";

import { ShieldCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/shared/Skeleton";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { ApiRequestError } from "@/lib/api-client";
import { formatNumber } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { useNow } from "@/lib/useNow";

import { useAiFlags, useAiSummary } from "../../hooks/useAdminAi";
import { StatTile } from "../StatTile";
import { BlockLoading } from "../users/BlockStates";
import { AiFlagTable } from "./AiFlagTable";
import { AiTranscriptDialog } from "./AiTranscriptDialog";

function pageHref(page: number): string {
    return page > 1 ? `${ADMIN_ROUTES.ai}?page=${page}` : ADMIN_ROUTES.ai;
}

export function AdminAi() {
    const now = useNow();
    const page = Math.max(1, Number(useSearchParams().get("page")) || 1);
    const summary = useAiSummary();
    const flags = useAiFlags(page);
    const [openConversation, setOpenConversation] = useState<string | null>(null);

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[{ label: "Tổng quan", href: ROUTES.admin }, { label: "Trợ lý AI" }]}
            />
            <h1 className="text-[26px] font-extrabold">Trợ lý AI</h1>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {summary.data ? (
                    <>
                        <StatTile
                            label="Câu hỏi hôm nay"
                            value={formatNumber(summary.data.questionsToday)}
                        >
                            {null}
                        </StatTile>
                        <StatTile
                            label="Bị chặn hôm nay"
                            value={formatNumber(summary.data.blockedToday)}
                        >
                            {null}
                        </StatTile>
                        <StatTile
                            label="Người hỏi hôm nay"
                            value={formatNumber(summary.data.activeUsersToday)}
                        >
                            {null}
                        </StatTile>
                        <StatTile
                            label="Lượt mỗi người mỗi ngày"
                            value={formatNumber(summary.data.dailyMessageLimit)}
                        >
                            <p className="mt-1 text-[13px] text-muted-foreground">
                                {summary.data.model}
                            </p>
                        </StatTile>
                    </>
                ) : (
                    Array.from({ length: 4 }, (_, index) => (
                        <Skeleton key={index} className="h-24" />
                    ))
                )}
            </div>
            <section
                aria-label="Câu trả lời bị chặn"
                className="overflow-hidden rounded-lg border bg-card"
            >
                <div className="border-b px-4 py-3">
                    <h2 className="text-base font-bold">Câu trả lời bị chặn</h2>
                </div>
                {flags.isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải câu trả lời bị chặn" rows={5} />
                    </div>
                ) : null}
                {!flags.data && flags.error ? (
                    <ErrorState
                        title="Chưa tải được danh sách"
                        message={flags.error.message}
                        traceId={
                            flags.error instanceof ApiRequestError ? flags.error.traceId : undefined
                        }
                        onRetry={() => void flags.refetch()}
                        className="border-0"
                    />
                ) : null}
                {flags.data && flags.data.items.length === 0 ? (
                    <EmptyState
                        title="Chưa có câu trả lời nào bị chặn."
                        icon={<ShieldCheck />}
                        className="border-0"
                    />
                ) : null}
                {flags.data && flags.data.items.length > 0 ? (
                    <>
                        <AiFlagTable
                            flags={flags.data.items}
                            now={now}
                            onOpenConversation={setOpenConversation}
                        />
                        <Pagination result={flags.data} hrefOf={pageHref} unit="câu trả lời" />
                    </>
                ) : null}
            </section>
            {openConversation ? (
                <AiTranscriptDialog
                    conversationId={openConversation}
                    onClose={() => setOpenConversation(null)}
                />
            ) : null}
        </main>
    );
}
