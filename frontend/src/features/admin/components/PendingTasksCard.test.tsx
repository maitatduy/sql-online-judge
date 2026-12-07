import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { server } from "@/mocks/server";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";

import { PendingTasksCard } from "./PendingTasksCard";

interface PendingCounts {
    problems: number;
    courses: number;
    reports: number;
    blockedAiQuestions: number;
}

function pageOf(totalItems: number) {
    return { items: [], page: 1, size: 1, totalItems, totalPages: totalItems };
}

function respondWith({ problems, courses, reports, blockedAiQuestions }: PendingCounts) {
    server.use(
        http.get("*/api/admin/problems", () => HttpResponse.json(pageOf(problems))),
        http.get("*/api/admin/courses", () => HttpResponse.json(pageOf(courses))),
        http.get("*/api/admin/reports", () => HttpResponse.json(pageOf(reports))),
        http.get("*/api/admin/ai/summary", () =>
            HttpResponse.json({
                questionsToday: 0,
                questionsYesterday: 0,
                blockedToday: blockedAiQuestions,
                activeUsersToday: 0,
                dailyMessageLimit: 30,
                model: "gemini",
            }),
        ),
    );
}

function failReports() {
    server.use(
        http.get("*/api/admin/reports", () =>
            HttpResponse.json(
                { status: 500, code: "INTERNAL_ERROR", message: "Đã có lỗi xảy ra" },
                { status: 500 },
            ),
        ),
    );
}

function renderCard() {
    return renderWithProviders(<PendingTasksCard />);
}

describe("PendingTasksCard", () => {
    beforeEach(() => {
        writeMockSession(ADMIN_SESSION_USER);
        respondWith({ problems: 5, courses: 2, reports: 12, blockedAiQuestions: 3 });
    });

    it.each([
        ["Bài chờ duyệt", "/admin/problem-reviews", "5"],
        ["Khoá học chờ duyệt", "/admin/course-reviews", "2"],
        ["Báo cáo vi phạm chờ xử lý", "/admin/reports", "12"],
        ["Câu hỏi AI bị chặn hôm nay", "/admin/ai", "3"],
    ])("dòng %s dẫn tới %s kèm số lượng", async (label, href, count) => {
        renderCard();

        const link = await screen.findByRole("link", { name: new RegExp(`^${label}`) });

        expect(link).toHaveAttribute("href", href);
        expect(within(link).getByText(count)).toBeInTheDocument();
    });

    it("có tiêu đề khối ngay cả khi đang tải", () => {
        renderCard();

        expect(screen.getByRole("heading", { level: 2, name: "Cần xử lý" })).toBeInTheDocument();
        expect(screen.getByRole("status", { name: "Đang tải việc cần xử lý" })).toBeVisible();
    });

    it("bỏ qua nhóm không còn việc nào", async () => {
        respondWith({ problems: 0, courses: 0, reports: 2, blockedAiQuestions: 0 });
        renderCard();

        expect(
            await screen.findByRole("link", { name: /^Báo cáo vi phạm chờ xử lý/ }),
        ).toBeInTheDocument();
        expect(screen.getAllByRole("link")).toHaveLength(1);
    });

    it("báo trống khi không còn việc nào cần xử lý", async () => {
        respondWith({ problems: 0, courses: 0, reports: 0, blockedAiQuestions: 0 });
        renderCard();

        expect(await screen.findByText("Không còn việc nào cần xử lý")).toBeInTheDocument();
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it("hiện số lượng lớn theo định dạng Việt Nam", async () => {
        respondWith({ problems: 0, courses: 0, reports: 1250, blockedAiQuestions: 0 });
        renderCard();

        const link = await screen.findByRole("link", { name: /^Báo cáo vi phạm chờ xử lý/ });

        expect(within(link).getByText("1.250")).toBeInTheDocument();
    });

    it("vẫn hiện các nhóm khác khi một service lỗi", async () => {
        failReports();
        renderCard();

        const failed = await screen.findByRole("link", { name: /^Báo cáo vi phạm chờ xử lý/ });

        expect(within(failed).getByText("Chưa tải được số liệu")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /^Bài chờ duyệt/ })).toBeInTheDocument();
    });

    it("không báo trống khi có nhóm chưa tải được", async () => {
        respondWith({ problems: 0, courses: 0, reports: 0, blockedAiQuestions: 0 });
        failReports();
        renderCard();

        expect(await screen.findByText("Chưa tải được số liệu")).toBeInTheDocument();
        expect(screen.queryByText("Không còn việc nào cần xử lý")).not.toBeInTheDocument();
    });
});
