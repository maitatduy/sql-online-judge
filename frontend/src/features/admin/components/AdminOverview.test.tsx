import { fireEvent, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { buildSubmissionStats } from "@/mocks/admin-fixtures";
import { server } from "@/mocks/server";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";

import { AdminOverview } from "./AdminOverview";

const QUEUE = {
    waiting: 120,
    judging: 26,
    stuck: 0,
    systemErrorsLastDay: 0,
    judgedLastHour: 900,
    stuckAfterMinutes: 2,
    averageWaitMs: 3800,
};

function renderOverview() {
    writeMockSession(ADMIN_SESSION_USER);
    return renderWithProviders(
        <ToastProvider>
            <AdminOverview />
        </ToastProvider>,
    );
}

async function findTile(name: string) {
    return within(await screen.findByRole("group", { name }));
}

function respondWithQueue(queue: typeof QUEUE) {
    server.use(http.get("*/api/admin/judge/queue", () => HttpResponse.json(queue)));
}

describe("AdminOverview", () => {
    it("mỗi ô số liệu so với kỳ trước bằng chữ Tăng, Giảm", async () => {
        renderOverview();

        const submissions = await findTile("Bài nộp 7 ngày");
        expect(await submissions.findByText("44.307")).toBeInTheDocument();
        expect(submissions.getByText("Tăng 4% so với 7 ngày trước")).toBeInTheDocument();
        const ai = await findTile("Câu hỏi AI hôm nay");
        expect(await ai.findByText("128")).toBeInTheDocument();
        expect(ai.getByText("Tăng 14% so với hôm qua")).toBeInTheDocument();
        const users = await findTile("Tổng người dùng");
        expect(await users.findByText("Tăng 20% người mới so với tuần trước")).toBeInTheDocument();
    });

    it("không có bộ lọc khoảng thời gian và dòng thời điểm cập nhật dưới tiêu đề", async () => {
        renderOverview();
        await findTile("Tổng người dùng");

        expect(screen.queryByRole("group", { name: "Khoảng thời gian" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "24 giờ" })).not.toBeInTheDocument();
        expect(screen.queryByText(/Cập nhật lúc \d{2}:\d{2}, /)).not.toBeInTheDocument();
    });

    it("hiện tổng số bài nộp kèm biểu đồ tròn phân bố kết quả chấm", async () => {
        renderOverview();

        expect(
            await screen.findByRole("heading", { level: 2, name: "Tổng số bài nộp" }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("img", { name: /^Tổng 1\.284\.530 bài nộp: AC 43%/ }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("heading", { level: 3, name: /^Bài nộp theo tháng năm \d{4}$/ }),
        ).toBeInTheDocument();
        expect(
            within(screen.getByRole("group", { name: "Hôm nay" })).getByText("9.807"),
        ).toBeInTheDocument();
    });

    it("hiện danh sách việc cần xử lý", async () => {
        renderOverview();

        expect(screen.getByRole("heading", { level: 2, name: "Cần xử lý" })).toBeInTheDocument();
        expect(await screen.findByRole("link", { name: /^Bài chờ duyệt/ })).toHaveAttribute(
            "href",
            "/admin/problem-reviews",
        );
    });

    it("hiện tình trạng máy chấm", async () => {
        renderOverview();

        expect(screen.getByRole("heading", { level: 2, name: /^Máy chấm/ })).toBeInTheDocument();
        expect(await screen.findByText("5/6 hoạt động")).toBeInTheDocument();
    });

    it("hàng đợi gộp bài chờ và đang chấm, cảnh báo bằng chữ khi có bài bị kẹt", async () => {
        respondWithQueue({ ...QUEUE, stuck: 3 });
        renderOverview();

        const queue = await findTile("Hàng đợi chấm");

        expect(await queue.findByText("146")).toBeInTheDocument();
        expect(queue.getByText("Chờ trung bình 3,8 giây")).toBeInTheDocument();
        expect(queue.getByText("Cao hơn bình thường")).toBeInTheDocument();
    });

    it("không cảnh báo khi không có bài bị kẹt", async () => {
        respondWithQueue(QUEUE);
        renderOverview();

        const queue = await findTile("Hàng đợi chấm");

        expect(await queue.findByText("146")).toBeInTheDocument();
        expect(queue.queryByText("Cao hơn bình thường")).not.toBeInTheDocument();
    });

    it("hiện chữ Không đổi khi chỉ số không thay đổi", async () => {
        server.use(
            http.get("*/api/admin/submissions/stats", () =>
                HttpResponse.json({ ...buildSubmissionStats(), previous7Days: 44307 }),
            ),
        );
        renderOverview();

        const submissions = await findTile("Bài nộp 7 ngày");
        expect(await submissions.findByText("Không đổi so với 7 ngày trước")).toBeInTheDocument();
    });

    it("báo đang tải riêng từng ô trước khi có số liệu", () => {
        renderOverview();

        expect(screen.getByRole("status", { name: "Đang tải bài nộp 7 ngày" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 1, name: "Tổng quan" })).toBeInTheDocument();
    });

    it("một nguồn lỗi chỉ làm ô của nó báo lỗi, các ô khác vẫn hiện và tải lại được", async () => {
        server.use(
            http.get(
                "*/api/admin/submissions/stats",
                () =>
                    HttpResponse.json(
                        {
                            status: 500,
                            code: "INTERNAL_ERROR",
                            message: "Đã có lỗi xảy ra",
                            traceId: "4bf92f3577b34da6",
                        },
                        { status: 500 },
                    ),
                { once: true },
            ),
        );
        renderOverview();

        const submissions = await findTile("Bài nộp 7 ngày");
        expect(await submissions.findByText("Chưa tải được")).toBeInTheDocument();
        expect(await (await findTile("Câu hỏi AI hôm nay")).findByText("128")).toBeInTheDocument();
        expect(await screen.findByText(/4bf92f3577b34da6/)).toBeInTheDocument();

        fireEvent.click(submissions.getByRole("button", { name: "Thử lại" }));

        expect(await submissions.findByText("44.307")).toBeInTheDocument();
    });
});
