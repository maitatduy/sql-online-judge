"use client";

import { useRouter } from "next/navigation";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { ROUTES } from "@/lib/routes";

import { useReviewCourse } from "../../hooks/useCourseReviews";
import { CourseReviewDetail } from "./CourseReviewDetail";

interface AdminCourseReviewProps {
    courseId: string;
}

export function AdminCourseReview({ courseId }: AdminCourseReviewProps) {
    const router = useRouter();
    const { data: course } = useReviewCourse(courseId);

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[
                    { label: "Tổng quan", href: ROUTES.admin },
                    { label: "Duyệt khoá học", href: ADMIN_ROUTES.courseReviews },
                    { label: course?.title ?? "Chi tiết khoá" },
                ]}
            />
            <CourseReviewDetail
                courseId={courseId}
                onReviewed={() => router.push(ADMIN_ROUTES.courseReviews)}
            />
        </main>
    );
}
