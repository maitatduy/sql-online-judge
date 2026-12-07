"use client";

import { Check, Plus, Search } from "lucide-react";
import { useState } from "react";

import { DifficultyLabel } from "@/components/shared/DifficultyLabel";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api-client";
import { pageRangeLabel } from "@/lib/pagination";
import { cn } from "@/lib/utils";

import {
    type ContestLibraryFilters as Filters,
    hasActiveLibraryFilter,
    NO_CONTEST_LIBRARY_FILTERS,
} from "../../contests/library-filters";
import { useContestReadyProblems } from "../../hooks/useAdminContests";
import type { ReviewProblemSummary } from "../../problem-reviews/types";
import { VisibilityLabel } from "../problem-bank/VisibilityLabel";
import { BlockLoading } from "../users/BlockStates";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";
import { ContestLibraryFilters } from "./ContestLibraryFilters";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");

interface ContestProblemLibraryProps {
    selectedIds: ReadonlySet<string>;
    isFull: boolean;
    onAdd: (problem: ReviewProblemSummary) => void;
}

export function ContestProblemLibrary({ selectedIds, isFull, onAdd }: ContestProblemLibraryProps) {
    const [filters, setFilters] = useState<Filters>(NO_CONTEST_LIBRARY_FILTERS);
    const { data, error, isPending, refetch } = useContestReadyProblems(filters);
    const isFiltered = hasActiveLibraryFilter(filters);
    const clearFilters = () => setFilters(NO_CONTEST_LIBRARY_FILTERS);

    return (
        <section aria-label="Thêm từ kho bài" className="overflow-hidden rounded-lg border bg-card">
            <div className="px-5 pt-4 pb-1">
                <h2 className="text-base font-bold">Thêm từ kho bài</h2>
                <p className="text-sm text-muted-foreground">
                    Bài đang ẩn hoặc dành riêng cho contest. Công khai khi contest kết thúc.
                </p>
            </div>
            <ContestLibraryFilters
                filters={filters}
                onChange={(change) => setFilters({ ...filters, ...change, page: 1 })}
                onClear={clearFilters}
            />
            {isPending ? (
                <div className="p-4">
                    <BlockLoading label="Đang tải kho bài" rows={4} />
                </div>
            ) : null}
            {!data && error ? (
                <ErrorState
                    title="Chưa tải được kho bài"
                    message={error.message}
                    traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                    onRetry={() => void refetch()}
                    className="border-0"
                />
            ) : null}
            {data && data.items.length > 0 ? (
                <>
                    <div
                        role="region"
                        aria-label="Bảng kho bài"
                        tabIndex={0}
                        className="overflow-x-auto"
                    >
                        <table
                            aria-label="Kho bài"
                            className="w-full min-w-[720px] border-collapse text-[13px]"
                        >
                            <thead>
                                <tr>
                                    {["Bài", "Độ khó", "Phạm vi"].map((column) => (
                                        <th key={column} scope="col" className={TABLE_HEADER_CLASS}>
                                            {column}
                                        </th>
                                    ))}
                                    <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                                        Hành động
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.items.map((problem) => (
                                    <LibraryRow
                                        key={problem.id}
                                        problem={problem}
                                        isAdded={selectedIds.has(problem.id)}
                                        isFull={isFull}
                                        onAdd={onAdd}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[13px]">
                        <span aria-live="polite" className="text-muted-foreground">
                            {pageRangeLabel(data, "bài")}
                        </span>
                        {data.totalPages > 1 ? (
                            <nav aria-label="Phân trang kho bài" className="flex gap-1">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={data.page <= 1}
                                    onClick={() => setFilters({ ...filters, page: data.page - 1 })}
                                >
                                    Trước
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={data.page >= data.totalPages}
                                    onClick={() => setFilters({ ...filters, page: data.page + 1 })}
                                >
                                    Sau
                                </Button>
                            </nav>
                        ) : null}
                    </div>
                </>
            ) : null}
            {data && data.items.length === 0 ? (
                <EmptyState
                    title={
                        isFiltered
                            ? "Không có bài khớp bộ lọc"
                            : "Kho chưa có bài đang ẩn hoặc dành riêng cho contest"
                    }
                    icon={<Search />}
                    action={
                        isFiltered ? (
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={clearFilters}
                            >
                                Xoá lọc
                            </Button>
                        ) : undefined
                    }
                    className="border-0"
                />
            ) : null}
        </section>
    );
}

interface LibraryRowProps {
    problem: ReviewProblemSummary;
    isAdded: boolean;
    isFull: boolean;
    onAdd: (problem: ReviewProblemSummary) => void;
}

function LibraryRow({ problem, isAdded, isFull, onAdd }: LibraryRowProps) {
    return (
        <tr className="hover:bg-surface/60">
            <td className={BODY_CELL_CLASS}>
                <p className="font-semibold">{problem.title}</p>
                <p className="text-muted-foreground">{problem.slug}</p>
            </td>
            <td className={BODY_CELL_CLASS}>
                <DifficultyLabel difficulty={problem.difficulty} />
            </td>
            <td className={BODY_CELL_CLASS}>
                {problem.visibility ? <VisibilityLabel visibility={problem.visibility} /> : null}
            </td>
            <td className={`${BODY_CELL_CLASS} text-right`}>
                {isAdded ? (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Check aria-hidden="true" className="size-4" />
                        Đã thêm
                    </span>
                ) : (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Thêm ${problem.title}`}
                        disabled={isFull}
                        onClick={() => onAdd(problem)}
                    >
                        <Plus aria-hidden="true" />
                        Thêm
                    </Button>
                )}
            </td>
        </tr>
    );
}
