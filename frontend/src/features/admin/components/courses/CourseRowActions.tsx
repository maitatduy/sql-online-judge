import { Eye, EyeOff, Pencil, SquareArrowOutUpRight, Trash2 } from "lucide-react";

import { IconAction } from "@/components/shared/IconAction";
import { ROUTES } from "@/lib/routes";

import type { AdminCourseAction, AdminCourseItem } from "../../courses/types";

export type CourseRowAction = AdminCourseAction | "delete";

interface CourseRowActionsProps {
    course: AdminCourseItem;
    isChanging: boolean;
    onAction: (action: CourseRowAction, course: AdminCourseItem) => void;
}

export function CourseRowActions({ course, isChanging, onAction }: CourseRowActionsProps) {
    const name = `khoá ${course.title}`;
    const isPublished = course.status === "PUBLISHED";

    return (
        <div className="flex justify-end gap-1">
            {isPublished ? (
                <IconAction
                    label={`Xem trang học ${name}`}
                    tooltip="Xem trang học"
                    icon={SquareArrowOutUpRight}
                    href={ROUTES.course(course.slug)}
                />
            ) : null}
            <IconAction
                label={`Sửa ${name}`}
                tooltip="Sửa trong Studio"
                icon={Pencil}
                href={ROUTES.studioCourse(course.courseId)}
            />
            {isPublished ? (
                <IconAction
                    label={`Ẩn ${name}`}
                    tooltip="Ẩn"
                    icon={EyeOff}
                    disabled={isChanging}
                    onClick={() => onAction("archive", course)}
                />
            ) : null}
            {course.status === "ARCHIVED" ? (
                <IconAction
                    label={`Hiện lại ${name}`}
                    tooltip="Hiện lại"
                    icon={Eye}
                    disabled={isChanging}
                    onClick={() => onAction("restore", course)}
                />
            ) : null}
            {isPublished ? null : (
                <IconAction
                    label={`Xoá ${name}`}
                    tooltip="Xoá"
                    icon={Trash2}
                    disabled={isChanging}
                    onClick={() => onAction("delete", course)}
                    className="hover:bg-destructive/10 hover:text-destructive"
                />
            )}
        </div>
    );
}
