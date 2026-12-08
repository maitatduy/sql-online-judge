"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Megaphone } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { useNow } from "@/lib/useNow";

import { announcementApi } from "../../announcements/api";
import { BlockLoading } from "../users/BlockStates";
import { AnnouncementTable } from "./AnnouncementTable";
import { SendAnnouncementDialog } from "./SendAnnouncementDialog";

const ANNOUNCEMENTS_KEY = ["admin", "announcements"] as const;
const REFRESH_WHILE_SENDING_MS = 3_000;

function pageHref(page: number): string {
    return page > 1 ? `${ROUTES.adminMessages}?page=${page}` : ROUTES.adminMessages;
}

export function AdminAnnouncements() {
    const now = useNow();
    const queryClient = useQueryClient();
    const page = Math.max(1, Number(useSearchParams().get("page")) || 1);
    const [isSending, setIsSending] = useState(false);
    const history = useQuery({
        queryKey: [...ANNOUNCEMENTS_KEY, page],
        queryFn: ({ signal }) => announcementApi.list(page, signal),
        placeholderData: keepPreviousData,
        refetchInterval: (query) =>
            query.state.data?.items.some((item) => !item.isDelivered)
                ? REFRESH_WHILE_SENDING_MS
                : false,
    });
    const send = useMutation({
        mutationFn: announcementApi.send,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ANNOUNCEMENTS_KEY }),
    });
    const sendButton = (
        <Button type="button" size="sm" onClick={() => setIsSending(true)}>
            <Megaphone aria-hidden="true" />
            Gửi thông báo
        </Button>
    );

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[
                    { label: "Tổng quan", href: ROUTES.admin },
                    { label: "Thông báo hệ thống" },
                ]}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-[26px] font-extrabold">Thông báo hệ thống</h1>
                {sendButton}
            </div>
            <section
                aria-label="Thông báo đã gửi"
                className="overflow-hidden rounded-lg border bg-card"
            >
                {history.isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải thông báo" rows={5} />
                    </div>
                ) : null}
                {!history.data && history.error ? (
                    <ErrorState
                        title="Chưa tải được lịch sử"
                        message={history.error.message}
                        traceId={
                            history.error instanceof ApiRequestError
                                ? history.error.traceId
                                : undefined
                        }
                        onRetry={() => void history.refetch()}
                        className="border-0"
                    />
                ) : null}
                {history.data && history.data.items.length === 0 ? (
                    <EmptyState
                        title="Chưa gửi thông báo nào"
                        icon={<Megaphone />}
                        action={sendButton}
                        className="border-0"
                    />
                ) : null}
                {history.data && history.data.items.length > 0 ? (
                    <>
                        <AnnouncementTable announcements={history.data.items} now={now} />
                        <Pagination result={history.data} hrefOf={pageHref} unit="thông báo" />
                    </>
                ) : null}
            </section>
            <SendAnnouncementDialog
                open={isSending}
                isPending={send.isPending}
                onOpenChange={setIsSending}
                onSend={send.mutateAsync}
            />
        </main>
    );
}
