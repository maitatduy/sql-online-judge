"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/shared/Skeleton";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { Input } from "@/components/ui/input";
import { ApiRequestError } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { useDebouncedSearch } from "@/lib/useDebouncedSearch";
import { useNow } from "@/lib/useNow";
import { cn } from "@/lib/utils";

import { useCommunityPosts } from "../hooks/useCommunity";
import { POST_TAB_LABELS, POST_TABS } from "../labels";
import { communityHref, readPostFilters } from "../search-params";
import { CategoryNav } from "./CategoryNav";
import { PostRow } from "./PostRow";

export function CommunityHome() {
    const filters = readPostFilters(useSearchParams());
    const now = useNow();
    const { data, error, isPending, refetch } = useCommunityPosts(filters);
    const { searchText, changeSearchText } = useDebouncedSearch(filters.q, (q) =>
        window.history.replaceState(null, "", communityHref({ ...filters, q, page: 1 })),
    );

    return (
        <main
            id={MAIN_CONTENT_ID}
            className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-6 pb-16 md:px-6"
        >
            <Breadcrumb
                items={[{ label: "Trang chủ", href: ROUTES.home }, { label: "Cộng đồng" }]}
            />
            <div className="grid gap-7 lg:grid-cols-[200px_minmax(0,1fr)]">
                <CategoryNav active={filters.category} />
                <section className="flex min-w-0 flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-[28px] font-extrabold">Cộng đồng</h1>
                        <div className="relative w-full sm:w-72">
                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                type="search"
                                aria-label="Tìm bài viết"
                                placeholder="Tìm bài viết…"
                                value={searchText}
                                onChange={(event) => changeSearchText(event.target.value)}
                                className="pl-8.5 shadow-none"
                            />
                        </div>
                    </div>
                    <nav
                        aria-label="Sắp xếp bài viết"
                        className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg bg-surface-2 p-1"
                    >
                        {POST_TABS.map((tab) => (
                            <Link
                                key={tab}
                                href={communityHref({ ...filters, tab, page: 1 })}
                                aria-current={filters.tab === tab ? "page" : undefined}
                                className={cn(
                                    "rounded-md px-3.5 py-1.5 text-[15px] font-semibold whitespace-nowrap transition-colors",
                                    filters.tab === tab
                                        ? "bg-card text-brand shadow-sm"
                                        : "text-muted-foreground hover:text-foreground",
                                )}
                            >
                                {POST_TAB_LABELS[tab]}
                            </Link>
                        ))}
                    </nav>
                    {isPending ? (
                        <div
                            role="status"
                            aria-label="Đang tải bài viết"
                            className="flex flex-col gap-4 py-4"
                        >
                            {Array.from({ length: 5 }, (_, index) => (
                                <Skeleton key={index} className="h-32 rounded-lg" />
                            ))}
                        </div>
                    ) : null}
                    {!data && error ? (
                        <ErrorState
                            title="Chưa tải được bài viết"
                            message={error.message}
                            traceId={error instanceof ApiRequestError ? error.traceId : undefined}
                            onRetry={() => void refetch()}
                        />
                    ) : null}
                    {data && data.items.length > 0 ? (
                        <>
                            <ul aria-label="Bài viết" className="flex flex-col gap-3">
                                {data.items.map((post) => (
                                    <PostRow key={post.id} post={post} now={now} />
                                ))}
                            </ul>
                            <div className="rounded-lg border bg-card">
                                <Pagination
                                    result={data}
                                    hrefOf={(page) => communityHref({ ...filters, page })}
                                    unit="bài viết"
                                />
                            </div>
                        </>
                    ) : null}
                    {data && data.items.length === 0 ? (
                        <EmptyState
                            title={
                                filters.tab === "SAVED"
                                    ? "Bạn chưa lưu bài nào"
                                    : "Chưa có bài viết"
                            }
                            className="border-0"
                        />
                    ) : null}
                </section>
            </div>
        </main>
    );
}
