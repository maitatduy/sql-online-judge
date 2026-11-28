import { Heart, MessageSquare, Pin } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/shared/Avatar";
import { formatNumber, formatRelativeTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

import type { PostSummary } from "../types";
import { CategoryPill } from "./CategoryPill";

interface PostRowProps {
    post: PostSummary;
    now: Date;
}

export function PostRow({ post, now }: PostRowProps) {
    const author = post.authorUsername ?? "Người dùng";

    return (
        <li>
            <Link
                href={ROUTES.communityPost(post.id)}
                className={cn(
                    "group flex flex-col gap-3 rounded-lg border bg-card p-5 transition-[border-color,box-shadow] hover:border-brand/40 hover:shadow-md",
                    post.isPinned && "border-brand/30",
                )}
            >
                <div className="flex items-center gap-3">
                    <Avatar name={author} className="size-9 text-xs" />
                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-semibold">{author}</span>
                        <span className="text-[13px] text-muted-foreground">
                            {formatRelativeTime(post.publishedAt, now)}
                        </span>
                    </div>
                    {post.isPinned ? (
                        <span className="inline-flex h-6 items-center gap-1 rounded-full bg-brand/12 px-2.5 text-xs font-semibold text-brand">
                            <Pin aria-hidden="true" className="size-3" />
                            Đã ghim
                        </span>
                    ) : null}
                    <CategoryPill category={post.category} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <strong className="line-clamp-2 text-[18px] leading-snug font-bold group-hover:text-brand">
                        {post.title}
                    </strong>
                    {post.excerpt ? (
                        <p className="line-clamp-2 text-[15px] text-muted-foreground">
                            {post.excerpt}
                        </p>
                    ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    {post.tags.length > 0 ? (
                        <span className="flex flex-wrap gap-1.5">
                            {post.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
                                >
                                    {`#${tag}`}
                                </span>
                            ))}
                        </span>
                    ) : null}
                    <span className="ml-auto flex items-center gap-4 text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                            <Heart aria-hidden="true" className="size-4 text-like" />
                            <span>{`${formatNumber(post.voteScore)} tim`}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <MessageSquare aria-hidden="true" className="size-4" />
                            <span>{`${formatNumber(post.commentCount)} bình luận`}</span>
                        </span>
                    </span>
                </div>
            </Link>
        </li>
    );
}
