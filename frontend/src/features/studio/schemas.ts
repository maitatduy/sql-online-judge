import { z } from "zod";

const MAX_TITLE_LENGTH = 200;

export const createProblemSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Không được để trống")
        .max(MAX_TITLE_LENGTH, "Tối đa 200 ký tự"),
});

export type CreateProblemValues = z.infer<typeof createProblemSchema>;

const MAX_DATASET_NAME_LENGTH = 120;
const MAX_DATASET_DESCRIPTION_LENGTH = 500;

export const createDatasetSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Không được để trống")
        .max(MAX_DATASET_NAME_LENGTH, "Tối đa 120 ký tự"),
    description: z.string().trim().max(MAX_DATASET_DESCRIPTION_LENGTH, "Tối đa 500 ký tự"),
});

export type CreateDatasetValues = z.infer<typeof createDatasetSchema>;

const MAX_VARIANT_NAME_LENGTH = 100;

export const datasetVariantSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Không được để trống")
        .max(MAX_VARIANT_NAME_LENGTH, "Tối đa 100 ký tự"),
    isPublic: z.boolean(),
});

export type DatasetVariantValues = z.infer<typeof datasetVariantSchema>;

const MAX_SLUG_LENGTH = 160;
export const MAX_TAGS = 5;
export const MAX_STATEMENT_LENGTH = 51_200;

export const problemInfoSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Không được để trống")
        .max(MAX_TITLE_LENGTH, "Tối đa 200 ký tự"),
    slug: z
        .string()
        .max(MAX_SLUG_LENGTH, "Tối đa 160 ký tự")
        .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Chỉ gồm chữ thường không dấu, số và dấu gạch nối"),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
    tagSlugs: z.array(z.string()).max(MAX_TAGS, "Tối đa 5 chủ đề"),
    statementMarkdown: z.string().max(MAX_STATEMENT_LENGTH, "Đề bài tối đa 50 KB"),
    editorialMarkdown: z.string().max(MAX_STATEMENT_LENGTH, "Lời giải tối đa 50 KB"),
});

export type ProblemInfoValues = z.infer<typeof problemInfoSchema>;
