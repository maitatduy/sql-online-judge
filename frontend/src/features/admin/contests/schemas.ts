import { z } from "zod";

import type { AdminContest, CreateContestRequest, UpdateContestRequest } from "./types";

const REQUIRED_MESSAGE = "Không được để trống";
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const VIETNAM_OFFSET = "+07:00";
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DATETIME_LOCAL_LENGTH = 16;

const minutes = (min: number, max: number, message: string) =>
    z.number({ message: REQUIRED_MESSAGE }).int(message).min(min, message).max(max, message);

export const contestFormSchema = z
    .object({
        slug: z
            .string()
            .trim()
            .min(1, REQUIRED_MESSAGE)
            .max(160, "Tối đa 160 ký tự")
            .regex(SLUG_PATTERN, "Chỉ gồm chữ thường không dấu, số và dấu gạch nối"),
        title: z.string().trim().min(1, REQUIRED_MESSAGE).max(200, "Tối đa 200 ký tự"),
        description: z.string().max(20000, "Tối đa 20.000 ký tự"),
        startAt: z.string().min(1, REQUIRED_MESSAGE),
        durationMinutes: minutes(30, 600, "Từ 30 đến 600 phút"),
        freezeMinutes: minutes(0, 600, "Không được âm"),
        penaltyMinutes: minutes(0, 60, "Từ 0 đến 60 phút"),
        isRated: z.boolean(),
    })
    .refine((values) => values.freezeMinutes < values.durationMinutes, {
        path: ["freezeMinutes"],
        message: "Thời gian đóng băng phải ngắn hơn thời lượng contest",
    });

export type ContestFormValues = z.infer<typeof contestFormSchema>;

export const NEW_CONTEST_VALUES: ContestFormValues = {
    slug: "",
    title: "",
    description: "",
    startAt: "",
    durationMinutes: 90,
    freezeMinutes: 30,
    penaltyMinutes: 20,
    isRated: true,
};

function toInstant(vietnamLocal: string): string {
    return new Date(`${vietnamLocal}:00${VIETNAM_OFFSET}`).toISOString();
}

function toVietnamLocal(instant: string): string {
    return new Date(new Date(instant).getTime() + VIETNAM_OFFSET_MS)
        .toISOString()
        .slice(0, DATETIME_LOCAL_LENGTH);
}

export function toCreateContestRequest(values: ContestFormValues): CreateContestRequest {
    return { ...values, startAt: toInstant(values.startAt) };
}

export function toUpdateContestRequest(values: ContestFormValues): UpdateContestRequest {
    return {
        title: values.title,
        description: values.description,
        startAt: toInstant(values.startAt),
        durationMinutes: values.durationMinutes,
        freezeMinutes: values.freezeMinutes,
        penaltyMinutes: values.penaltyMinutes,
        isRated: values.isRated,
    };
}

export function contestFormValuesOf(contest: AdminContest): ContestFormValues {
    return {
        slug: contest.slug,
        title: contest.title,
        description: contest.description,
        startAt: toVietnamLocal(contest.startAt),
        durationMinutes: contest.durationMinutes,
        freezeMinutes: contest.freezeMinutes,
        penaltyMinutes: contest.penaltyMinutes,
        isRated: contest.isRated,
    };
}
