import Link from "next/link";

import { DifficultyLabel } from "@/components/shared/DifficultyLabel";
import { formatNumber, formatRelativeTime } from "@/lib/format";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

import {
    ADMIN_COURSE_STATUS_LABELS,
    type AdminCourseAction,
    type AdminCourseItem,
} from "../../courses/types";
import { BODY_CELL_CLASS, HEADER_CELL_CLASS } from "../users/table-cells";
import { CourseRowActions } from "./CourseRowActions";

const TABLE_HEADER_CLASS = cn(HEADER_CELL_CLASS, "text-sm");
const TEXT_COLUMNS = ["Khoá học", "Trạng thái", "Độ khó"];

function statusLabelOf(course: AdminCourseItem): string {
    if (course.status !== "ARCHIVED" && course.revisionStatus === "IN_REVIEW") {
        return "Chờ duyệt";
    }
    return ADMIN_COURSE_STATUS_LABELS[course.status];
}

interface AdminCourseTableProps {
    courses: AdminCourseItem[];
    now: Date;
    isChanging: boolean;
    onAction: (action: AdminCourseAction, course: AdminCourseItem) => void;
}

export function AdminCourseTable({ courses, now, isChanging, onAction }: AdminCourseTableProps) {
    return (
        <div role="region" aria-label="Bảng khoá học" tabIndex={0} className="overflow-x-auto">
            <table
                aria-label="Khoá học"
                className="w-full min-w-[820px] border-collapse text-[13px]"
            >
                <thead>
                    <tr>
                        {TEXT_COLUMNS.map((column) => (
                            <th key={column} scope="col" className={TABLE_HEADER_CLASS}>
                                {column}
                            </th>
                        ))}
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Bài giảng
                        </th>
                        <th scope="col" className={TABLE_HEADER_CLASS}>
                            Cập nhật
                        </th>
                        <th scope="col" className={`${TABLE_HEADER_CLASS} text-right`}>
                            Hành động
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {courses.map((course) => (
                        <tr key={course.courseId} className="hover:bg-surface/60">
                            <td className={BODY_CELL_CLASS}>
                                {course.status === "PUBLISHED" ? (
                                    <Link
                                        href={ROUTES.course(course.slug)}
                                        className="font-semibold hover:text-brand"
                                    >
                                        {course.title}
                                    </Link>
                                ) : (
                                    <span className="font-semibold">{course.title}</span>
                                )}
                                <p className="text-muted-foreground">{course.slug}</p>
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <span className="inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 font-semibold whitespace-nowrap text-muted-foreground">
                                    {statusLabelOf(course)}
                                </span>
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <DifficultyLabel difficulty={course.difficulty} />
                            </td>
                            <td className={`${BODY_CELL_CLASS} text-right`}>
                                {formatNumber(course.lessonCount)}
                            </td>
                            <td className={`${BODY_CELL_CLASS} text-muted-foreground`}>
                                <time dateTime={course.updatedAt}>
                                    {formatRelativeTime(course.updatedAt, now)}
                                </time>
                            </td>
                            <td className={BODY_CELL_CLASS}>
                                <CourseRowActions
                                    course={course}
                                    isChanging={isChanging}
                                    onAction={onAction}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
