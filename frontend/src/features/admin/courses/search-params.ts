import { ROUTES } from "@/lib/routes";

import { ADMIN_COURSE_STATUSES, type AdminCourseStatus } from "./types";

const QUERY_PARAM = "q";
const STATUS_PARAM = "status";
const PAGE_PARAM = "page";
const FIRST_PAGE = 1;

export interface AdminCourseFilters {
    q: string;
    status: AdminCourseStatus | null;
    page: number;
}

export const NO_COURSE_FILTERS: AdminCourseFilters = { q: "", status: null, page: FIRST_PAGE };

function readStatus(value: string | null): AdminCourseStatus | null {
    return ADMIN_COURSE_STATUSES.find((status) => status === value) ?? null;
}

function readPage(value: string | null): number {
    const page = Number(value);
    return Number.isInteger(page) && page >= FIRST_PAGE ? page : FIRST_PAGE;
}

export function readCourseFilters(searchParams: Pick<URLSearchParams, "get">): AdminCourseFilters {
    return {
        q: searchParams.get(QUERY_PARAM)?.trim() ?? "",
        status: readStatus(searchParams.get(STATUS_PARAM)),
        page: readPage(searchParams.get(PAGE_PARAM)),
    };
}

export function courseCatalogHref({ q, status, page }: AdminCourseFilters): string {
    const query = new URLSearchParams();
    if (q) {
        query.set(QUERY_PARAM, q);
    }
    if (status) {
        query.set(STATUS_PARAM, status);
    }
    if (page > FIRST_PAGE) {
        query.set(PAGE_PARAM, String(page));
    }
    const queryString = query.toString();
    return `${ROUTES.adminCourses}${queryString ? `?${queryString}` : ""}`;
}

export function hasActiveCourseFilter({ q, status }: AdminCourseFilters): boolean {
    return Boolean(q || status);
}
