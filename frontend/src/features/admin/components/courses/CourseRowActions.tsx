import { Eye, EyeOff, Pencil, SquareArrowOutUpRight } from "lucide-react";

import { IconAction } from "@/components/shared/IconAction";
import { ROUTES } from "@/lib/routes";

import type { AdminCourseAction, AdminCourseItem } from "../../courses/types";

interface CourseRowActionsProps {
    course: AdminCourseItem;
    isChanging: boolean;
    onAction: (action: AdminCourseAction, course: AdminCourseItem) => void;
}

export function CourseRowActions({ course, isChanging, onAction }: CourseRowActionsProps) {
    const name = `khoá ${course.title}`;

    return (
        <div className="flex justify-end gap-1">
            {course.status === "PUBLISHED" ? (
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
            {course.status === "PUBLISHED" ? (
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
        </div>
    );
}
