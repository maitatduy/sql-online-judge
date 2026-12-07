import { apiClient } from "@/lib/api-client";

import type { AdminCourseFilters } from "./search-params";
import type { AdminCourseAction, AdminCoursePage } from "./types";

export const ADMIN_COURSES_PAGE_SIZE = 20;

export const adminCourseApi = {
    getCatalog: ({ q, status, page }: AdminCourseFilters, signal?: AbortSignal) =>
        apiClient.get<AdminCoursePage>("/api/admin/courses/catalog", {
            params: {
                q: q || undefined,
                status: status ?? undefined,
                page,
                size: ADMIN_COURSES_PAGE_SIZE,
            },
            signal,
        }),
    deleteCourse: (courseId: string) =>
        apiClient.delete<void>(`/api/admin/courses/${encodeURIComponent(courseId)}`),
    changeVisibility: (courseId: string, action: AdminCourseAction) =>
        apiClient.post<unknown>(`/api/admin/courses/${encodeURIComponent(courseId)}/${action}`),
};
