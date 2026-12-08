"use client";

import { Flag, Search } from "lucide-react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { useNow } from "@/lib/useNow";

import { useReportFilters } from "../../hooks/useReportFilters";
import { useReportCases } from "../../hooks/useReports";
import { hasActiveReportFilter, reportsHref } from "../../reports/search-params";
import { StaleDataNotice } from "../StaleDataNotice";
import { BlockLoading } from "../users/BlockStates";
import { ReportCaseTable } from "./ReportCaseTable";
import { ReportFiltersBar } from "./ReportFiltersBar";

export function AdminReports() {
    const now = useNow();
    const { filters, changeFilters, clearFilters } = useReportFilters();
    const { data, dataUpdatedAt, error, isPending, isRefetchError, refetch } =
        useReportCases(filters);
    const hasCases = data ? data.items.length > 0 : false;

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[{ label: "Tổng quan", href: ROUTES.admin }, { label: "Báo cáo vi phạm" }]}
            />
            <h1 className="text-[26px] font-extrabold">Báo cáo vi phạm</h1>
            {isRefetchError ? <StaleDataNotice updatedAtMs={dataUpdatedAt} /> : null}
            <section
                aria-label="Danh sách báo cáo"
                className="overflow-hidden rounded-lg border bg-card"
            >
                <ReportFiltersBar
                    filters={filters}
                    onChange={changeFilters}
                    onClear={clearFilters}
                />
                {isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải báo cáo" rows={6} />
                    </div>
                ) : null}
                {!data && error ? (
                    <ErrorState
                        title="Chưa tải được báo cáo"
                        message={error.message}
                        traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                        onRetry={() => void refetch()}
                        className="border-0"
                    />
                ) : null}
                {data && hasCases ? (
                    <>
                        <ReportCaseTable cases={data.items} now={now} />
                        <Pagination
                            result={data}
                            hrefOf={(page) => reportsHref({ ...filters, page })}
                            unit="báo cáo"
                        />
                    </>
                ) : null}
                {data && !hasCases && hasActiveReportFilter(filters) ? (
                    <EmptyState
                        title="Không có báo cáo khớp bộ lọc"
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
                {data && !hasCases && !hasActiveReportFilter(filters) ? (
                    <EmptyState
                        title="Không có báo cáo nào chờ xử lý"
                        icon={<Flag />}
                        className="border-0"
                    />
                ) : null}
            </section>
        </main>
    );
}
