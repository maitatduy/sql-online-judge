import type { Difficulty } from "@/lib/difficulty";
import type { Page } from "@/lib/pagination";

export const ADMIN_COURSE_STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"] as const;

export type AdminCourseStatus = (typeof ADMIN_COURSE_STATUSES)[number];

export const ADMIN_COURSE_STATUS_LABELS: Record<AdminCourseStatus, string> = {
    PUBLISHED: "Đã xuất bản",
    DRAFT: "Bản nháp",
    ARCHIVED: "Đã ẩn",
};

export type AdminRevisionStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "SUPERSEDED";

export interface AdminCourseItem {
    courseId: string;
    slug: string;
    title: string;
    difficulty: Difficulty;
    status: AdminCourseStatus;
    revisionStatus: AdminRevisionStatus;
    lessonCount: number;
    authorId: string;
    updatedAt: string;
    publishedAt: string | null;
}

export type AdminCoursePage = Page<AdminCourseItem>;

export type AdminCourseAction = "archive" | "restore";
