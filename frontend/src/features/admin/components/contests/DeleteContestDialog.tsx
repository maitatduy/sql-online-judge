"use client";

import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { useToast } from "@/components/shared/ToastProvider";

import type { AdminContestSummary } from "../../contests/types";
import { useDeleteContest } from "../../hooks/useAdminContests";

interface DeleteContestDialogProps {
    contest: AdminContestSummary | null;
    onCancel: () => void;
    onDeleted?: () => void;
}

export function DeleteContestDialog({ contest, onCancel, onDeleted }: DeleteContestDialogProps) {
    const showToast = useToast();
    const deleteContest = useDeleteContest();

    function confirmDelete(target: AdminContestSummary) {
        deleteContest.mutate(target.id, {
            onSuccess: () => {
                showToast(`Đã xoá contest ${target.title}.`);
                onCancel();
                onDeleted?.();
            },
            onError: (error) => showToast(`Chưa xoá được contest. ${error.message}`, "error"),
        });
    }

    return (
        <DeleteConfirmDialog
            open={contest !== null}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onCancel();
                }
            }}
            title={contest ? `Xoá contest ${contest.title}?` : ""}
            description="Contest, danh sách bài và lượt đăng ký bị xoá. Không hoàn tác được."
            confirmLabel="Xoá contest"
            isPending={deleteContest.isPending}
            onConfirm={() => {
                if (contest) {
                    confirmDelete(contest);
                }
            }}
        />
    );
}
