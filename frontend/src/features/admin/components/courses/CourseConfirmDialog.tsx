import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";

import type { AdminCourseItem } from "../../courses/types";

export type ConfirmedCourseAction = "archive" | "delete";

const COPY: Record<
    ConfirmedCourseAction,
    { title: (course: AdminCourseItem) => string; description: string; confirmLabel: string }
> = {
    archive: {
        title: (course) => `Ẩn khoá ${course.title}?`,
        description:
            "Khoá biến khỏi trang học. Tiến độ của học viên vẫn được giữ, có thể hiện lại sau.",
        confirmLabel: "Ẩn khoá",
    },
    delete: {
        title: (course) => `Xoá khoá ${course.title}?`,
        description: "Khoá biến khỏi Studio và danh mục khoá học. Không hoàn tác được.",
        confirmLabel: "Xoá khoá",
    },
};

interface CourseConfirmDialogProps {
    confirming: { action: ConfirmedCourseAction; course: AdminCourseItem } | null;
    isPending: boolean;
    onCancel: () => void;
    onConfirm: (action: ConfirmedCourseAction, course: AdminCourseItem) => void;
}

export function CourseConfirmDialog({
    confirming,
    isPending,
    onCancel,
    onConfirm,
}: CourseConfirmDialogProps) {
    const copy = COPY[confirming?.action ?? "archive"];

    return (
        <DeleteConfirmDialog
            open={confirming !== null}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onCancel();
                }
            }}
            title={confirming ? copy.title(confirming.course) : ""}
            description={copy.description}
            confirmLabel={copy.confirmLabel}
            isPending={isPending}
            onConfirm={() => {
                if (confirming) {
                    onConfirm(confirming.action, confirming.course);
                }
            }}
        />
    );
}
