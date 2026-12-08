"use client";

import { Lightbulb, Search } from "lucide-react";
import { useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";

import { useSolutionFilters } from "../../hooks/useSolutionFilters";
import { useSolutionProblems } from "../../hooks/useSolutions";
import type { BankProblem } from "../../problem-bank/types";
import { hasActiveSolutionFilter, solutionsHref } from "../../solutions/search-params";
import { StaleDataNotice } from "../StaleDataNotice";
import { BlockLoading } from "../users/BlockStates";
import { EditorialDialog } from "./EditorialDialog";
import { SolutionFiltersBar } from "./SolutionFiltersBar";
import { SolutionTable } from "./SolutionTable";

export function AdminSolutions() {
    const [now] = useState(() => new Date());
    const [editing, setEditing] = useState<BankProblem | null>(null);
    const { filters, changeFilters, clearFilters } = useSolutionFilters();
    const { data, dataUpdatedAt, error, isPending, isRefetchError, refetch } =
        useSolutionProblems(filters);
    const hasProblems = data ? data.items.length > 0 : false;
    const isFiltered = hasActiveSolutionFilter(filters);

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[
                    { label: "Tổng quan", href: ROUTES.admin },
                    { label: "Lời giải chính thức" },
                ]}
            />
            <h1 className="text-[26px] font-extrabold">Lời giải chính thức</h1>
            {isRefetchError ? <StaleDataNotice updatedAtMs={dataUpdatedAt} /> : null}
            <section
                aria-label="Bài đã xuất bản"
                className="overflow-hidden rounded-lg border bg-card"
            >
                <SolutionFiltersBar
                    filters={filters}
                    onChange={changeFilters}
                    onClear={clearFilters}
                />
                {isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải danh sách bài" rows={6} />
                    </div>
                ) : null}
                {!data && error ? (
                    <ErrorState
                        title="Chưa tải được danh sách bài"
                        message={error.message}
                        traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                        onRetry={() => void refetch()}
                        className="border-0"
                    />
                ) : null}
                {data && hasProblems ? (
                    <>
                        <SolutionTable problems={data.items} now={now} onEdit={setEditing} />
                        <Pagination
                            result={data}
                            hrefOf={(page) => solutionsHref({ ...filters, page })}
                            unit="bài"
                        />
                    </>
                ) : null}
                {data && !hasProblems && isFiltered ? (
                    <EmptyState
                        title="Không có bài khớp bộ lọc"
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
                {data && !hasProblems && !isFiltered ? (
                    <EmptyState
                        title="Chưa có bài nào được xuất bản"
                        icon={<Lightbulb />}
                        className="border-0"
                    />
                ) : null}
            </section>
            <EditorialDialog problem={editing} onClose={() => setEditing(null)} />
        </main>
    );
}
