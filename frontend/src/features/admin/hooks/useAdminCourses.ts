import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminCourseApi } from "../courses/api";
import type { AdminCourseFilters } from "../courses/search-params";
import type { AdminCourseAction } from "../courses/types";

const ADMIN_COURSES_KEY = "admin-courses";

export function useAdminCourses(filters: AdminCourseFilters) {
    return useQuery({
        queryKey: [ADMIN_COURSES_KEY, filters],
        queryFn: ({ signal }) => adminCourseApi.getCatalog(filters, signal),
        placeholderData: keepPreviousData,
    });
}

export function useCourseVisibility() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ courseId, action }: { courseId: string; action: AdminCourseAction }) =>
            adminCourseApi.changeVisibility(courseId, action),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY] }),
    });
}

export function useDeleteCourse() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (courseId: string) => adminCourseApi.deleteCourse(courseId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY] }),
    });
}
