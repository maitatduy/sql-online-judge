"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";

import { courseCatalogHref, hasActiveCourseFilter } from "../../courses/search-params";
import type { AdminCourseAction, AdminCourseItem } from "../../courses/types";
import { useAdminCourseFilters } from "../../hooks/useAdminCourseFilters";
import { useAdminCourses, useCourseVisibility } from "../../hooks/useAdminCourses";
import { StaleDataNotice } from "../StaleDataNotice";
import { BlockLoading } from "../users/BlockStates";
import { AdminCourseTable } from "./AdminCourseTable";
import { CourseFiltersBar } from "./CourseFiltersBar";

export function AdminCourses() {
    const { filters, changeFilters, clearFilters } = useAdminCourseFilters();
    const { data, dataUpdatedAt, error, isPending, isRefetchError, refetch } =
        useAdminCourses(filters);
    const visibility = useCourseVisibility();
    const showToast = useToast();
    const [now] = useState(() => new Date());
    const [archiving, setArchiving] = useState<AdminCourseItem | null>(null);
    const hasCourses = data ? data.items.length > 0 : false;
    const isFiltered = hasActiveCourseFilter(filters);

    function change(action: AdminCourseAction, course: AdminCourseItem) {
        void visibility
            .mutateAsync({ courseId: course.courseId, action })
            .then(() =>
                showToast(
                    action === "archive"
                        ? `Đã ẩn khoá ${course.title}.`
                        : `Đã hiện lại khoá ${course.title}.`,
                ),
            )
            .catch((mutationError: Error) => showToast(mutationError.message, "error"))
            .finally(() => setArchiving(null));
    }

    function handleAction(action: AdminCourseAction, course: AdminCourseItem) {
        if (action === "archive") {
            setArchiving(course);
            return;
        }
        change(action, course);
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
                            isChanging={visibility.isPending}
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
            <DeleteConfirmDialog
                open={archiving !== null}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setArchiving(null);
                    }
                }}
                title={`Ẩn khoá ${archiving?.title ?? ""}?`}
                description="Khoá biến khỏi trang học. Tiến độ của học viên vẫn được giữ, có thể hiện lại sau."
                confirmLabel="Ẩn khoá"
                isPending={visibility.isPending}
                onConfirm={() => {
                    if (archiving) {
                        change("archive", archiving);
                    }
                }}
            />
        </main>
    );
}
