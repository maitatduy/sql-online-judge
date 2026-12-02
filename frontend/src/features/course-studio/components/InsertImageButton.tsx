"use client";

import { ImagePlus } from "lucide-react";
import { useRef } from "react";

import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";

import { useUploadLessonImage } from "../hooks/useUploadLessonImage";

const ACCEPTED_TYPES = "image/png,image/jpeg,image/webp,image/gif";

interface InsertImageButtonProps {
    lessonId: string;
    onUploaded: (markdown: string) => void;
}

function altOf(fileName: string): string {
    return fileName.replace(/\.[^.]+$/, "").replace(/[[\]]/g, "");
}

export function InsertImageButton({ lessonId, onUploaded }: InsertImageButtonProps) {
    const showToast = useToast();
    const inputRef = useRef<HTMLInputElement>(null);
    const upload = useUploadLessonImage(lessonId);

    function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) {
            return;
        }
        upload.mutate(file, {
            onSuccess: ({ url }) => onUploaded(`![${altOf(file.name)}](${url})`),
            onError: (error) => showToast(`Chưa tải được ảnh. ${error.message}`, "error"),
        });
    }

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                aria-label="Chọn ảnh để chèn"
                className="sr-only"
                tabIndex={-1}
                onChange={handleFileChange}
            />
            <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={upload.isPending}
                onClick={() => inputRef.current?.click()}
            >
                <ImagePlus aria-hidden className="size-4" />
                {upload.isPending ? "Đang tải ảnh" : "Chèn ảnh"}
            </Button>
        </>
    );
}
