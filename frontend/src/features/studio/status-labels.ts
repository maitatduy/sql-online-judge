import type { ProblemStatus } from "./types";

export const LOCKED_MESSAGES: Partial<Record<ProblemStatus, string>> = {
    PENDING_REVIEW: "Bài đang chờ duyệt nên chưa sửa được.",
    REJECTED: "Bài đã bị từ chối nên không sửa được.",
    PUBLISHED: "Bài đã xuất bản: sửa đề bài có hiệu lực ngay, dữ liệu và đáp án chưa sửa được.",
};
