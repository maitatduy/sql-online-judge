"use client";

import { ClipboardCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";

import { useCourseReviewQueue } from "../../hooks/useCourseReviews";
import { BlockLoading } from "../users/BlockStates";
import { CourseReviewTable } from "./CourseReviewTable";

function pageHref(page: number): string {
    return page > 1 ? `${ADMIN_ROUTES.courseReviews}?page=${page}` : ADMIN_ROUTES.courseReviews;
}

export function AdminCourseReviews() {
    const [now] = useState(() => new Date());
    const page = Math.max(1, Number(useSearchParams().get("page")) || 1);
    const { data, error, isPending, refetch } = useCourseReviewQueue(page);

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[{ label: "Tổng quan", href: ROUTES.admin }, { label: "Duyệt khoá học" }]}
            />
            <h1 className="text-[26px] font-extrabold">Duyệt khoá học</h1>
            <section
                aria-label="Hàng chờ duyệt khoá"
                className="overflow-hidden rounded-lg border bg-card"
            >
                {isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải hàng chờ" rows={5} />
                    </div>
                ) : null}
                {!data && error ? (
                    <ErrorState
                        title="Chưa tải được hàng chờ"
                        message={error.message}
                        traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                        onRetry={() => void refetch()}
                        className="border-0"
                    />
                ) : null}
                {data && data.items.length === 0 ? (
                    <EmptyState
                        title="Không có khoá nào chờ duyệt"
                        icon={<ClipboardCheck />}
                        className="border-0"
                    />
                ) : null}
                {data && data.items.length > 0 ? (
                    <>
                        <CourseReviewTable courses={data.items} now={now} />
                        <Pagination result={data} hrefOf={pageHref} unit="khoá" />
                    </>
                ) : null}
            </section>
        </main>
    );
}
