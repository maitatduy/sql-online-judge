"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";

import { courseCatalogHref, hasActiveCourseFilter } from "../../courses/search-params";
import type { AdminCourseItem } from "../../courses/types";
import { useAdminCourseFilters } from "../../hooks/useAdminCourseFilters";
import { useAdminCourses, useCourseVisibility, useDeleteCourse } from "../../hooks/useAdminCourses";
import { StaleDataNotice } from "../StaleDataNotice";
import { BlockLoading } from "../users/BlockStates";
import { AdminCourseTable } from "./AdminCourseTable";
import { type ConfirmedCourseAction, CourseConfirmDialog } from "./CourseConfirmDialog";
import { CourseFiltersBar } from "./CourseFiltersBar";
import type { CourseRowAction } from "./CourseRowActions";

const DONE_LABELS: Record<CourseRowAction, string> = {
    archive: "Đã ẩn",
    restore: "Đã hiện lại",
    delete: "Đã xoá",
};

export function AdminCourses() {
    const { filters, changeFilters, clearFilters } = useAdminCourseFilters();
    const { data, dataUpdatedAt, error, isPending, isRefetchError, refetch } =
        useAdminCourses(filters);
    const visibility = useCourseVisibility();
    const deletion = useDeleteCourse();
    const showToast = useToast();
    const [now] = useState(() => new Date());
    const [confirming, setConfirming] = useState<{
        action: ConfirmedCourseAction;
        course: AdminCourseItem;
    } | null>(null);
    const isChanging = visibility.isPending || deletion.isPending;
    const hasCourses = data ? data.items.length > 0 : false;
    const isFiltered = hasActiveCourseFilter(filters);

    function run(action: CourseRowAction, course: AdminCourseItem) {
        const request =
            action === "delete"
                ? deletion.mutateAsync(course.courseId)
                : visibility.mutateAsync({ courseId: course.courseId, action });
        void request
            .then(() => showToast(`${DONE_LABELS[action]} khoá ${course.title}.`))
            .catch((mutationError: Error) => showToast(mutationError.message, "error"))
            .finally(() => setConfirming(null));
    }

    function handleAction(action: CourseRowAction, course: AdminCourseItem) {
        if (action === "restore") {
            run(action, course);
            return;
        }
        setConfirming({ action, course });
    }

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[{ label: "Tổng quan", href: ROUTES.admin }, { label: "Khoá học" }]}
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-[26px] font-extrabold">Khoá học</h1>
                <Button asChild size="sm">
                    <Link href={ROUTES.studioCourses}>
                        <Plus aria-hidden="true" />
                        Tạo khoá
                    </Link>
                </Button>
            </div>
            {isRefetchError ? <StaleDataNotice updatedAtMs={dataUpdatedAt} /> : null}
            <section
                aria-label="Danh sách khoá học"
                className="overflow-hidden rounded-lg border bg-card"
            >
                <CourseFiltersBar
                    filters={filters}
                    onChange={changeFilters}
                    onClear={clearFilters}
                />
                {isPending ? (
                    <div className="p-4">
                        <BlockLoading label="Đang tải khoá học" rows={6} />
                    </div>
                ) : null}
                {!data && error ? (
                    <ErrorState
                        title="Chưa tải được khoá học"
                        message={error.message}
                        traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                        onRetry={() => void refetch()}
                        className="border-0"
                    />
                ) : null}
                {data && hasCourses ? (
                    <>
                        <AdminCourseTable
                            courses={data.items}
                            now={now}
                            isChanging={isChanging}
                            onAction={handleAction}
                        />
                        <Pagination
                            result={data}
                            hrefOf={(page) => courseCatalogHref({ ...filters, page })}
                            unit="khoá"
                        />
                    </>
                ) : null}
                {data && !hasCourses && isFiltered ? (
                    <EmptyState
                        title="Không có khoá khớp bộ lọc"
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
                {data && !hasCourses && !isFiltered ? (
                    <EmptyState
                        title="Chưa có khoá học nào"
                        action={
                            <Button asChild size="sm" variant="outline">
                                <Link href={ROUTES.studioCourses}>Tạo khoá</Link>
                            </Button>
                        }
                        className="border-0"
                    />
                ) : null}
            </section>
            <CourseConfirmDialog
                confirming={confirming}
                isPending={isChanging}
                onCancel={() => setConfirming(null)}
                onConfirm={run}
            />
        </main>
    );
}
