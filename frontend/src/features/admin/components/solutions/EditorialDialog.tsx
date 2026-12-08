"use client";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

import type { BankProblem } from "../../problem-bank/types";
import { EditorialForm } from "./EditorialForm";

interface EditorialDialogProps {
    problem: BankProblem | null;
    onClose: () => void;
}

export function EditorialDialog({ problem, onClose }: EditorialDialogProps) {
    return (
        <Dialog open={problem !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
            <DialogContent className="sm:max-w-3xl">
                <DialogTitle>Lời giải chính thức</DialogTitle>
                <DialogDescription className="text-base">
                    {problem?.number ? `${problem.number}. ` : ""}
                    {problem?.title}. Lưu là áp dụng ngay, để trống là gỡ lời giải.
                </DialogDescription>
                {problem ? (
                    <EditorialForm key={problem.id} problemId={problem.id} onSaved={onClose} />
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
