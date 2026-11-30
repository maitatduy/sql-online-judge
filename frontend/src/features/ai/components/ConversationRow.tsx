"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

import { DeleteConfirmDialog } from "@/components/shared/DeleteConfirmDialog";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import { useDeleteConversation } from "../hooks/useAssistant";
import type { ConversationSummary } from "../types";

interface ConversationRowProps {
    conversation: ConversationSummary;
    isSelected: boolean;
    now: Date;
    onSelect: (conversationId: string | null) => void;
}

export function ConversationRow({ conversation, isSelected, now, onSelect }: ConversationRowProps) {
    const showToast = useToast();
    const remove = useDeleteConversation(() => {
        showToast("Đã xoá hội thoại.");
        if (isSelected) {
            onSelect(null);
        }
    });
    const [isConfirming, setIsConfirming] = useState(false);

    const confirmDelete = () =>
        remove.mutate(conversation.id, {
            onError: (error) => showToast(error.message, "error"),
        });

    return (
        <li
            className={cn(
                "flex items-center rounded-md pr-1 hover:bg-surface-2",
                isSelected && "bg-brand-soft",
            )}
        >
            <button
                type="button"
                aria-current={isSelected ? "true" : undefined}
                onClick={() => onSelect(conversation.id)}
                className="flex min-w-0 flex-1 flex-col rounded-md px-3 py-2 text-left"
            >
                <span className="line-clamp-1 text-[15px] font-semibold">{conversation.title}</span>
                <span className="text-[13px] text-muted-foreground">
                    {formatRelativeTime(conversation.lastMessageAt, now)}
                </span>
            </button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Xoá hội thoại: ${conversation.title}`}
                onClick={() => setIsConfirming(true)}
                className="shrink-0 text-muted-foreground hover:text-destructive"
            >
                <Trash2 aria-hidden="true" />
            </Button>
            <DeleteConfirmDialog
                open={isConfirming}
                onOpenChange={setIsConfirming}
                title="Xoá hội thoại?"
                description="Bạn sẽ không xem lại hay hỏi tiếp được hội thoại này."
                confirmLabel="Xoá hội thoại"
                isPending={remove.isPending}
                onConfirm={confirmDelete}
            />
        </li>
    );
}
