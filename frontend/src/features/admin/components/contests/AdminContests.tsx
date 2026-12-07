"use client";

import { Plus, Search } from "lucide-react";
import { useCallback, useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";

import type { AdminContestSummary } from "../../contests/types";
import { contestListHref, hasActiveContestFilter } from "../../contests/search-params";
import { useAdminContestFilters } from "../../hooks/useAdminContestFilters";
import { useAdminContests } from "../../hooks/useAdminContests";
import { StaleDataNotice } from "../StaleDataNotice";
import { BlockLoading } from "../users/BlockStates";
import { AdminContestTable } from "./AdminContestTable";
import { ContestFiltersBar } from "./ContestFiltersBar";
import { ContestFormDialog } from "./ContestFormDialog";
import type { ContestRowAction } from "./ContestRowActions";
import { DeleteContestDialog } from "./DeleteContestDialog";
import { EditContestDialog } from "./EditContestDialog";

export function AdminContests() {
    const { filters, changeFilters, clearFilters } = useAdminContestFilters();
    const { data, dataUpdatedAt, error, isPending, isRefetchError, refetch } =
        useAdminContests(filters);
    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleting, setDeleting] = useState<AdminContestSummary | null>(null);
    const closeEditor = useCallback(() => setEditingId(null), []);
    const hasContests = data ? data.items.length > 0 : false;
    const isFiltered = hasActiveContestFilter(filters);
    function handleRowAction(action: ContestRowAction, contest: AdminContestSummary) {
        if (action === "edit") {
            setEditingId(contest.id);
        } else {
            setDeleting(contest);
        }
    }
    const createButton = (
        <Button type="button" size="sm" onClick={() => setIsCreating(true)}>
            <Plus aria-hidden="true" />
            Tạo contest
        </Button>
    );

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[{ label: "Tổng quan", href: ROUTES.admin }, { label: "Contest" }]}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-[26px] font-extrabold">Contest</h1>
                {createButton}
            </div>
            {isRefetchError ? <StaleDataNotice updatedAtMs={dataUpdatedAt} /> : null}
            <section
                aria-label="Danh sách contest"
                className="overflow-hidden rounded-lg border bg-card"
            >
                <ContestFiltersBar
                    filters={filters}
                    onChange={changeFilters}
                    onClear={clearFilters}
                />
                {isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải contest" rows={6} />
                    </div>
                ) : null}
                {!data && error ? (
                    <ErrorState
                        title="Chưa tải được contest"
                        message={error.message}
                        traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                        onRetry={() => void refetch()}
                        className="border-0"
                    />
                ) : null}
                {data && hasContests ? (
                    <>
                        <AdminContestTable contests={data.items} onAction={handleRowAction} />
                        <Pagination
                            result={data}
                            hrefOf={(page) => contestListHref({ ...filters, page })}
                            unit="contest"
                        />
                    </>
                ) : null}
                {data && !hasContests && isFiltered ? (
                    <EmptyState
                        title="Không có contest khớp bộ lọc"
                        icon={<Search />}
                        action={
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={clearFilters}
                            >
                                Xoá lọc
                            </Button>
                        }
                        className="border-0"
                    />
                ) : null}
                {data && !hasContests && !isFiltered ? (
                    <EmptyState
                        title="Chưa có contest nào"
                        action={createButton}
                        className="border-0"
                    />
                ) : null}
            </section>
            <ContestFormDialog open={isCreating} onOpenChange={setIsCreating} />
            {editingId ? <EditContestDialog contestId={editingId} onClose={closeEditor} /> : null}
            <DeleteContestDialog contest={deleting} onCancel={() => setDeleting(null)} />
        </main>
    );
}
