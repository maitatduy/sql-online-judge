"use client";

import { Megaphone } from "lucide-react";
import { useState } from "react";

import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

import type { NewAnnouncement } from "../../announcements/api";

const MAX_TITLE_LENGTH = 300;

interface SendAnnouncementDialogProps {
    open: boolean;
    isPending: boolean;
    onOpenChange: (open: boolean) => void;
    onSend: (announcement: NewAnnouncement) => Promise<unknown>;
}

export function SendAnnouncementDialog({
    open,
    isPending,
    onOpenChange,
    onSend,
}: SendAnnouncementDialogProps) {
    const showToast = useToast();
    const [title, setTitle] = useState("");
    const [link, setLink] = useState("");

    function changeOpen(nextOpen: boolean) {
        if (!nextOpen) {
            setTitle("");
            setLink("");
        }
        onOpenChange(nextOpen);
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void onSend({ title: title.trim(), link: link.trim() || undefined })
            .then(() => {
                showToast("Đã bắt đầu gửi thông báo tới mọi người dùng.");
                changeOpen(false);
            })
            .catch((error: Error) => showToast(error.message, "error"));
    }

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogContent className="sm:max-w-xl">
                <DialogTitle>Gửi thông báo</DialogTitle>
                <DialogDescription className="text-base">
                    Mọi người dùng nhận được trong mục Thông báo.
                </DialogDescription>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <label htmlFor="announcement-title" className="font-semibold">
                        Nội dung
                    </label>
                    <Input
                        id="announcement-title"
                        maxLength={MAX_TITLE_LENGTH}
                        placeholder="Ví dụ: Máy chấm bảo trì từ 22 giờ đến 23 giờ tối nay"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        className="h-11 text-base"
                    />
                    <label htmlFor="announcement-link" className="font-semibold">
                        Đường dẫn (không bắt buộc)
                    </label>
                    <Input
                        id="announcement-link"
                        placeholder="/contests"
                        value={link}
                        onChange={(event) => setLink(event.target.value)}
                    />
                    <div className="mt-2 flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => changeOpen(false)}>
                            Huỷ
                        </Button>
                        <Button type="submit" disabled={!title.trim() || isPending}>
                            <Megaphone aria-hidden="true" />
                            Gửi tới mọi người dùng
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
