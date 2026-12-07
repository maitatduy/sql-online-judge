"use client";

import { useEffect } from "react";

import { useToast } from "@/components/shared/ToastProvider";

import { useAdminContest } from "../../hooks/useAdminContests";
import { ContestFormDialog } from "./ContestFormDialog";

interface EditContestDialogProps {
    contestId: string;
    onClose: () => void;
}

export function EditContestDialog({ contestId, onClose }: EditContestDialogProps) {
    const showToast = useToast();
    const { data: contest, error } = useAdminContest(contestId);

    useEffect(() => {
        if (error) {
            showToast(`Chưa tải được contest. ${error.message}`, "error");
            onClose();
        }
    }, [error, showToast, onClose]);

    if (!contest) {
        return null;
    }
    return (
        <ContestFormDialog
            open
            contest={contest}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        />
    );
}
