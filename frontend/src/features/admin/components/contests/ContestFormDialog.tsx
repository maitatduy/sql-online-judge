"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ApiRequestError } from "@/lib/api-client";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";

import {
    contestFormSchema,
    contestFormValuesOf,
    NEW_CONTEST_VALUES,
    toCreateContestRequest,
    toUpdateContestRequest,
    type ContestFormValues,
} from "../../contests/schemas";
import type { AdminContest } from "../../contests/types";
import { useCreateContest, useUpdateContest } from "../../hooks/useAdminContests";
import { TextAreaField } from "../users/TextAreaField";
import { TextInputField } from "../users/TextInputField";

const FIELDS = [
    "slug",
    "title",
    "description",
    "startAt",
    "durationMinutes",
    "freezeMinutes",
    "penaltyMinutes",
] as const;

interface ContestFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    contest?: AdminContest;
}

function serverFieldError(error: unknown, field: string): string | undefined {
    if (!(error instanceof ApiRequestError)) {
        return undefined;
    }
    if (field === "slug" && error.code === "SLUG_TAKEN") {
        return error.message;
    }
    return error.errors.find((fieldError) => fieldError.field === field)?.message;
}

export function ContestFormDialog({ open, onOpenChange, contest }: ContestFormDialogProps) {
    const router = useRouter();
    const showToast = useToast();
    const createContest = useCreateContest();
    const updateContest = useUpdateContest(contest?.id ?? "");
    const isEditing = contest !== undefined;
    const initialValues = contest ? contestFormValuesOf(contest) : NEW_CONTEST_VALUES;
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm<ContestFormValues>({
        resolver: zodResolver(contestFormSchema),
        defaultValues: initialValues,
    });

    function changeOpen(nextOpen: boolean) {
        if (!nextOpen) {
            reset();
        }
        onOpenChange(nextOpen);
    }

    function showServerErrors(error: Error, failurePrefix: string) {
        const fieldErrors = FIELDS.flatMap((field) => {
            const message = serverFieldError(error, field);
            return message ? [{ field, message }] : [];
        });
        fieldErrors.forEach(({ field, message }) => setError(field, { message }));
        if (fieldErrors.length === 0) {
            showToast(`${failurePrefix} ${error.message}`, "error");
        }
    }

    const submitCreate = (values: ContestFormValues) =>
        createContest
            .mutateAsync(toCreateContestRequest(values))
            .then((created) => {
                showToast(`Đã tạo contest ${created.title}.`);
                router.push(ADMIN_ROUTES.contest(created.id));
            })
            .catch((error: Error) => showServerErrors(error, "Chưa tạo được contest."));

    const submitUpdate = (values: ContestFormValues) =>
        updateContest
            .mutateAsync(toUpdateContestRequest(values))
            .then((updated) => {
                showToast(`Đã lưu contest ${updated.title}.`);
                onOpenChange(false);
            })
            .catch((error: Error) => showServerErrors(error, "Chưa lưu được contest."));

    const minutesOptions = { valueAsNumber: true } as const;
    const isPending = createContest.isPending || updateContest.isPending;
    const submitLabel = isEditing ? "Lưu thay đổi" : "Tạo contest";

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogContent className="sm:max-w-2xl">
                <DialogTitle>{isEditing ? "Sửa contest" : "Tạo contest"}</DialogTitle>
                <DialogDescription className="text-base">
                    {isEditing
                        ? "Chỉ sửa được trước giờ bắt đầu. Slug giữ nguyên."
                        : "Chấm theo luật ICPC. Gắn bài sau khi tạo."}
                </DialogDescription>
                <form
                    noValidate
                    onSubmit={handleSubmit(isEditing ? submitUpdate : submitCreate)}
                    className="flex flex-col gap-4"
                >
                    <TextInputField
                        label="Tên contest"
                        registration={register("title")}
                        error={errors.title?.message}
                    />
                    <TextInputField
                        label="Slug"
                        placeholder="sql-cup-1"
                        isReadOnly={isEditing}
                        registration={register("slug")}
                        error={errors.slug?.message}
                    />
                    <TextInputField
                        label="Bắt đầu lúc"
                        type="datetime-local"
                        registration={register("startAt")}
                        error={errors.startAt?.message}
                    />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <TextInputField
                            label="Thời lượng (phút)"
                            type="number"
                            registration={register("durationMinutes", minutesOptions)}
                            error={errors.durationMinutes?.message}
                        />
                        <TextInputField
                            label="Đóng băng cuối (phút)"
                            type="number"
                            registration={register("freezeMinutes", minutesOptions)}
                            error={errors.freezeMinutes?.message}
                        />
                        <TextInputField
                            label="Phạt mỗi lần sai (phút)"
                            type="number"
                            registration={register("penaltyMinutes", minutesOptions)}
                            error={errors.penaltyMinutes?.message}
                        />
                    </div>
                    <TextAreaField
                        label="Mô tả"
                        rows={3}
                        registration={register("description")}
                        error={errors.description?.message}
                    />
                    <label className="flex min-h-11 items-center gap-2">
                        <input type="checkbox" className="size-4" {...register("isRated")} />
                        Tính rating
                    </label>
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => changeOpen(false)}>
                            Huỷ
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {submitLabel}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
