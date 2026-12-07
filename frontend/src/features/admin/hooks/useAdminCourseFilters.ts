import { useSearchParams } from "next/navigation";

import {
    type AdminCourseFilters,
    courseCatalogHref,
    NO_COURSE_FILTERS,
    readCourseFilters,
} from "../courses/search-params";

export type CourseFilterChange = Partial<Omit<AdminCourseFilters, "page">>;

function currentFilters(): AdminCourseFilters {
    return readCourseFilters(new URLSearchParams(window.location.search));
}

function changeFilters(change: CourseFilterChange): void {
    window.history.replaceState(
        null,
        "",
        courseCatalogHref({ ...currentFilters(), ...change, page: NO_COURSE_FILTERS.page }),
    );
}

function clearFilters(): void {
    window.history.replaceState(null, "", courseCatalogHref(NO_COURSE_FILTERS));
}

export function useAdminCourseFilters() {
    const filters = readCourseFilters(useSearchParams());

    return { filters, changeFilters, clearFilters };
}
