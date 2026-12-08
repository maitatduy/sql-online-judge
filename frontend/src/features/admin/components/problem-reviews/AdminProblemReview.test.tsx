import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { server } from "@/mocks/server";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { readStudioProblems, writeStudioProblems } from "@/mocks/studio-problems";
import { renderWithProviders } from "@/test/render";

import { AdminProblemReview } from "./AdminProblemReview";

const PENDING_ID = "0192f3d0-0000-7000-8000-000000000004";
const PENDING_TITLE = "Tỉ lệ giữ chân theo cohort tháng";
const PUBLISHED_ID = "0192f3d0-0000-7000-8000-000000000005";

function useLatestCheck(isCurrent: boolean) {
    server.use(
        http.get("*/api/studio/problems/:problemId/answer-checks/latest", () =>
            HttpResponse.json({
                id: "0192f3f0-0000-7000-8000-000000000009",
                status: "PASSED",
                testcaseCount: 2,
                checkedCount: 2,
                isCurrent,
                createdAt: "2026-11-10T08:00:00Z",
                completedAt: "2026-11-10T08:00:05Z",
                testcases: [
                    { testcaseId: "a", position: 1, isPublic: true, isPassed: true },
                    { testcaseId: "b", position: 2, isPublic: false, isPassed: true },
                ],
            }),
        ),
    );
}

function recordReviewBodies(): unknown[] {
    const bodies: unknown[] = [];
    server.events.on("request:start", async ({ request }) => {
        if (request.method === "POST" && request.url.includes("/api/admin/problems/")) {
            const text = await request.clone().text();
            bodies.push(text ? JSON.parse(text) : null);
        }
    });
    return bodies;
}

function openProblem(problemId = PENDING_ID) {
    renderWithProviders(
        <ToastProvider>
            <AdminProblemReview problemId={problemId} />
        </ToastProvider>,
    );
    return within(screen.getByRole("region", { name: "Chi tiết bài" }));
}

describe("trang duyệt một bài", () => {
    beforeEach(() => {
        writeMockSession(ADMIN_SESSION_USER);
        server.events.removeAllListeners();
        writeStudioProblems(
            readStudioProblems().map((problem) =>
                problem.id === PENDING_ID
                    ? { ...problem, statementMarkdown: "Tính **tỉ lệ giữ chân** theo tháng." }
                    : problem,
            ),
        );
    });

    it("hiện breadcrumb, đề bài và kết quả kiểm tra đáp án", async () => {
        useLatestCheck(true);
        const detail = openProblem();
        const breadcrumb = screen.getByRole("navigation", { name: "Đường dẫn" });
        expect(within(breadcrumb).getByRole("link", { name: "Duyệt bài tập" })).toHaveAttribute(
            "href",
            "/admin/problem-reviews",
        );

        expect(
            await detail.findByRole("heading", { level: 1, name: PENDING_TITLE }),
        ).toBeInTheDocument();
        expect(
            await detail.findByText("Đạt: 2/2 testcase khớp trên mọi dialect."),
        ).toBeInTheDocument();
        expect(detail.getByText("tỉ lệ giữ chân")).toBeInTheDocument();
        expect(detail.getByRole("link", { name: "Mở trong Studio" })).toHaveAttribute(
            "href",
            `/studio/problems/${PENDING_ID}/publish`,
        );
    });

    it("duyệt và xuất bản thì bài chuyển sang Đã xuất bản", async () => {
        useLatestCheck(true);
        const detail = openProblem();

        const approve = await detail.findByRole("button", { name: "Duyệt và xuất bản" });
        await waitFor(() => expect(approve).toBeEnabled());
        fireEvent.click(approve);

        expect(await screen.findByText(`Đã xuất bản bài ${PENDING_TITLE}.`)).toBeInTheDocument();
        expect(detail.queryByRole("button", { name: "Duyệt và xuất bản" })).not.toBeInTheDocument();
    });

    it("duyệt cho contest thì bài được chốt nhưng chưa công khai", async () => {
        useLatestCheck(true);
        const detail = openProblem();

        const approve = await detail.findByRole("button", { name: "Duyệt cho contest" });
        await waitFor(() => expect(approve).toBeEnabled());
        fireEvent.click(approve);

        expect(
            await screen.findByText(`Đã duyệt bài ${PENDING_TITLE} cho contest.`),
        ).toBeInTheDocument();
        expect(detail.queryByRole("button", { name: "Duyệt và xuất bản" })).not.toBeInTheDocument();
    });

    it("yêu cầu sửa và từ chối cần ghi lý do", async () => {
        useLatestCheck(true);
        const bodies = recordReviewBodies();
        const detail = openProblem();

        fireEvent.click(await detail.findByRole("button", { name: "Yêu cầu sửa" }));
        expect(await detail.findByText("Cần ghi lý do")).toBeInTheDocument();
        expect(bodies).toEqual([]);

        fireEvent.change(detail.getByRole("textbox", { name: "Lý do gửi người ra đề" }), {
            target: { value: "Thêm testcase có NULL." },
        });
        fireEvent.click(detail.getByRole("button", { name: "Yêu cầu sửa" }));

        expect(
            await screen.findByText(`Đã trả bài ${PENDING_TITLE} về cho người ra đề.`),
        ).toBeInTheDocument();
        expect(bodies).toEqual([{ reason: "Thêm testcase có NULL." }]);
    });

    it("đáp án đã sửa sau lần kiểm tra gần nhất thì chưa duyệt được", async () => {
        useLatestCheck(false);
        const detail = openProblem();

        expect(
            await detail.findByText("Đáp án đã sửa sau lần kiểm tra gần nhất."),
        ).toBeInTheDocument();
        expect(detail.getByRole("button", { name: "Duyệt và xuất bản" })).toBeDisabled();
        expect(
            detail.getByText("Chỉ duyệt được khi lần kiểm tra đáp án gần nhất đạt."),
        ).toBeInTheDocument();
    });

    it("bài đã xuất bản thì chỉ xem, không có nút quyết định", async () => {
        const detail = openProblem(PUBLISHED_ID);

        expect(
            await detail.findByRole("heading", { level: 1, name: "Đơn hàng giao trễ theo vùng" }),
        ).toBeInTheDocument();
        expect(detail.queryByRole("button", { name: "Duyệt và xuất bản" })).not.toBeInTheDocument();
    });
});
