import { ClipboardCheck, Pencil } from "lucide-react";
import Link from "next/link";

import { DifficultyLabel } from "@/components/shared/DifficultyLabel";
import { IconAction } from "@/components/shared/IconAction";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { formatNumber, formatRelativeTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

import type { CourseReviewQueueItem } from "../../course-reviews/types";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");

export function courseReviewHref(courseId: string): string {
    return `${ADMIN_ROUTES.courseReviews}/${encodeURIComponent(courseId)}`;
}

interface CourseReviewTableProps {
    courses: CourseReviewQueueItem[];
    now: Date;
}

export function CourseReviewTable({ courses, now }: CourseReviewTableProps) {
    return (
        <div
            role="region"
            aria-label="Bảng khoá chờ duyệt"
            tabIndex={0}
            className="overflow-x-auto"
        >
            <table
                aria-label="Khoá chờ duyệt"
                className="w-full min-w-[760px] border-collapse text-[13px]"
            >
                <thead>
                    <tr>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Khoá học
                        </th>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Độ khó
                        </th>
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Bài giảng
                        </th>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Gửi lúc
                        </th>
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Hành động
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {courses.map((course) => {
                        const href = courseReviewHref(course.courseId);
                        return (
                            <tr key={course.courseId} className="hover:bg-surface/60">
                                <td className={BODY_CELL_CLASS}>
                                    <Link href={href} className="font-semibold hover:text-brand">
                                        {course.title}
                                    </Link>
                                    <p className="text-muted-foreground">{course.slug}</p>
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <DifficultyLabel difficulty={course.difficulty} />
                                </td>
                                <td className={`${BODY_CELL_CLASS} text-right`}>
                                    {formatNumber(course.lessonCount)}
                                </td>
                                <td
                                    className={cn(
                                        BODY_CELL_CLASS,
                                        "whitespace-nowrap text-muted-foreground",
                                    )}
                                >
                                    <time dateTime={course.submittedAt}>
                                        {formatRelativeTime(course.submittedAt, now)}
                                    </time>
                                </td>
                                <td className={BODY_CELL_CLASS}>
                                    <div className="flex justify-end gap-1">
                                        <IconAction
                                            label={`Xem và duyệt khoá ${course.title}`}
                                            tooltip="Xem và duyệt"
                                            icon={ClipboardCheck}
                                            href={href}
                                        />
                                        <IconAction
                                            label={`Mở khoá ${course.title} trong Studio`}
                                            tooltip="Mở trong Studio"
                                            icon={Pencil}
                                            href={ROUTES.studioCourse(course.courseId)}
                                        />
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
