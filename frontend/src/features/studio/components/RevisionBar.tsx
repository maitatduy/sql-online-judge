"use client";

import { useState } from "react";

import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";

import { useDiscardRevision, useStartRevision } from "../hooks/useRevision";
import type { RevisionStatus, StudioProblem } from "../types";

const REVISION_MESSAGES: Record<RevisionStatus, string> = {
    EDITING: "Đang soạn bản sửa, bài vẫn chạy dữ liệu và đáp án cũ đến khi được duyệt.",
    CHANGES_REQUESTED: "Admin yêu cầu sửa bản sửa, bài vẫn chạy dữ liệu và đáp án cũ.",
    PENDING_REVIEW: "Bản sửa đang chờ duyệt, bài vẫn chạy dữ liệu và đáp án cũ.",
};

interface RevisionBarProps {
    problem: StudioProblem;
}

export function RevisionBar({ problem }: RevisionBarProps) {
    const showToast = useToast();
    const [isDiscardOpen, setIsDiscardOpen] = useState(false);
    const start = useStartRevision(problem.id);
    const discard = useDiscardRevision(problem.id);
    const status = problem.revisionStatus;
    const canDiscard = status === "EDITING" || status === "CHANGES_REQUESTED";

    function confirmDiscard() {
        discard.mutate(undefined, {
            onSuccess: () => setIsDiscardOpen(false),
            onError: (error) => showToast(`Chưa bỏ được bản sửa. ${error.message}`, "error"),
        });
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-2 px-3 py-2 text-[13px]">
            <p>
                {status
                    ? REVISION_MESSAGES[status]
                    : "Bài đã xuất bản, sửa đề bài là có hiệu lực ngay."}
            </p>
            {status === null ? (
                <Button
                    type="button"
                    size="sm"
                    disabled={start.isPending}
                    onClick={() =>
                        start.mutate(undefined, {
                            onError: (error) =>
                                showToast(`Chưa mở được bản sửa. ${error.message}`, "error"),
                        })
                    }
                >
                    Sửa dữ liệu và đáp án
                </Button>
            ) : null}
            {canDiscard ? (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setIsDiscardOpen(true)}
                >
                    Bỏ bản sửa
                </Button>
            ) : null}
            <DeleteConfirmDialog
                open={isDiscardOpen}
                onOpenChange={setIsDiscardOpen}
                title="Bỏ bản sửa?"
                description="Dữ liệu và đáp án quay về bản đang chạy, các thay đổi trong bản sửa sẽ mất."
                confirmLabel="Bỏ bản sửa"
                isPending={discard.isPending}
                onConfirm={confirmDiscard}
            />
        </div>
    );
}
