"use client";

import { ClipboardCheck, Search } from "lucide-react";
import { useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";

import { useReviewQueue } from "../../hooks/useProblemReviews";
import { useReviewFilters } from "../../hooks/useReviewFilters";
import { hasActiveReviewFilter, reviewsHref } from "../../problem-reviews/search-params";
import { StaleDataNotice } from "../StaleDataNotice";
import { BlockLoading } from "../users/BlockStates";
import { ReviewFiltersBar } from "./ReviewFiltersBar";
import { ReviewProblemTable } from "./ReviewProblemTable";

export function AdminProblemReviews() {
    const [now] = useState(() => new Date());
    const { filters, changeFilters, clearFilters } = useReviewFilters();
    const { data, dataUpdatedAt, error, isPending, isRefetchError, refetch } =
        useReviewQueue(filters);
    const hasProblems = data ? data.items.length > 0 : false;
    const isFiltered = hasActiveReviewFilter(filters);

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[{ label: "Tổng quan", href: ROUTES.admin }, { label: "Duyệt bài tập" }]}
            />
            <h1 className="text-[26px] font-extrabold">Duyệt bài tập</h1>
            {isRefetchError ? <StaleDataNotice updatedAtMs={dataUpdatedAt} /> : null}
            <section
                aria-label="Hàng đợi duyệt"
                className="overflow-hidden rounded-lg border bg-card"
            >
                <ReviewFiltersBar
                    filters={filters}
                    onChange={changeFilters}
                    onClear={clearFilters}
                />
                {isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải hàng đợi" rows={6} />
                    </div>
                ) : null}
                {!data && error ? (
                    <ErrorState
                        title="Chưa tải được hàng đợi"
                        message={error.message}
                        traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                        onRetry={() => void refetch()}
                        className="border-0"
                    />
                ) : null}
                {data && hasProblems ? (
                    <>
                        <ReviewProblemTable problems={data.items} now={now} />
                        <Pagination
                            result={data}
                            hrefOf={(page) => reviewsHref({ ...filters, page })}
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
                        title="Không có bài nào chờ duyệt"
                        icon={<ClipboardCheck />}
                        className="border-0"
                    />
                ) : null}
            </section>
        </main>
    );
}
