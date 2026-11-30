import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { resetAi } from "@/mocks/ai";
import { clearMockSession, DEMO_SESSION_USER, writeMockSession } from "@/mocks/session";
import { server } from "@/mocks/server";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AiPage } from "./AiPage";

vi.mock("next/navigation", async () => ({
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
    usePathname: () => "/ai",
}));

function expectBreadcrumb() {
    const breadcrumb = within(screen.getByRole("navigation", { name: "Đường dẫn" }));
    expect(breadcrumb.getByRole("link", { name: "Trang chủ" })).toHaveAttribute("href", "/");
    expect(breadcrumb.getByText("Trợ lý AI")).toHaveAttribute("aria-current", "page");
}

const QUESTION = "Index là gì?";

function renderPage() {
    renderWithProviders(
        <ToastProvider>
            <AiPage />
        </ToastProvider>,
    );
}

async function openDeleteDialog() {
    await askNewQuestion();
    await screen.findByText(/hãy gom các dòng theo cột cần nhóm/);
    fireEvent.click(await screen.findByRole("button", { name: `Xoá hội thoại: ${QUESTION}` }));
    return within(await screen.findByRole("alertdialog"));
}

function holdAnswer() {
    let release = () => {};
    const released = new Promise<void>((resolve) => {
        release = resolve;
    });
    server.use(
        http.post("*/api/ai/conversations/:conversationId/messages", async () => {
            await released;
            return undefined;
        }),
    );
    return release;
}

async function askNewQuestion() {
    const input = await screen.findByRole("textbox", { name: "Câu hỏi cho trợ lý AI" });
    fireEvent.change(input, { target: { value: QUESTION } });
    fireEvent.keyDown(input, { key: "Enter" });
}

function questionInput() {
    return screen.getByRole("textbox", { name: "Câu hỏi cho trợ lý AI" });
}

describe("trang trợ lý AI", () => {
    beforeEach(() => {
        clearMockSession();
        resetAi();
        visit("/ai");
    });

    it("hỏi câu đầu tiên thì tạo hội thoại mới, đặt tên theo câu hỏi và ghi vào URL", async () => {
        writeMockSession(DEMO_SESSION_USER);
        renderPage();

        fireEvent.click(
            await screen.findByRole("button", { name: "Khi nào dùng window function?" }),
        );

        expect(await screen.findByText(/hãy gom các dòng theo cột cần nhóm/)).toBeVisible();
        const history = screen.getByRole("navigation", { name: "Hội thoại" });
        expect(
            await within(history).findByRole("button", { name: /^Khi nào dùng window function\?/ }),
        ).toBeVisible();
        expect(window.location.search).toMatch(/^\?c=/);
    });

    it("gửi câu đầu thì xoá ô nhập, hiện câu hỏi và hội thoại mới ngay khi AI còn đang trả lời", async () => {
        writeMockSession(DEMO_SESSION_USER);
        const release = holdAnswer();
        renderPage();

        await askNewQuestion();

        await waitFor(() => expect(window.location.search).toMatch(/^\?c=/));
        const history = screen.getByRole("navigation", { name: "Hội thoại" });
        expect(
            await within(history).findByRole("button", {
                name: new RegExp(`^${QUESTION.slice(0, -1)}`),
            }),
        ).toHaveAttribute("aria-current", "true");
        expect(questionInput()).toHaveValue("");
        const messages = within(screen.getByRole("list", { name: "Tin nhắn" }));
        expect(messages.getByText(QUESTION)).toBeVisible();
        expect(messages.getByText("Trợ lý đang trả lời…")).toBeVisible();
        expect(messages.queryByText(/không giải hộ/)).not.toBeInTheDocument();

        release();
        expect(await messages.findByText(/hãy gom các dòng theo cột cần nhóm/)).toBeVisible();
        expect(messages.getAllByText(QUESTION)).toHaveLength(1);
    });

    it("AI báo lỗi ở câu đầu thì hiện lỗi và trả câu hỏi về ô nhập", async () => {
        writeMockSession(DEMO_SESSION_USER);
        server.use(
            http.post("*/api/ai/conversations/:conversationId/messages", () =>
                HttpResponse.json(
                    { status: 503, code: "AI_UNAVAILABLE", message: "Trợ lý AI đang bận" },
                    { status: 503 },
                ),
            ),
        );
        renderPage();

        await askNewQuestion();

        expect(await screen.findByRole("alert")).toHaveTextContent("Trợ lý AI đang bận");
        expect(questionInput()).toHaveValue(QUESTION);
    });

    it("bấm hội thoại mới khi AI còn đang trả lời thì mở khung trống", async () => {
        writeMockSession(DEMO_SESSION_USER);
        const release = holdAnswer();
        renderPage();
        await askNewQuestion();
        await waitFor(() => expect(window.location.search).toMatch(/^\?c=/));

        fireEvent.click(screen.getByRole("button", { name: "Hội thoại mới" }));

        expect(await screen.findByText(/không giải hộ/)).toBeVisible();
        expect(screen.queryByText("Trợ lý đang trả lời…")).not.toBeInTheDocument();
        release();
    });

    it("Enter khi bộ gõ tiếng Việt còn đang ghép chữ thì chưa gửi", async () => {
        writeMockSession(DEMO_SESSION_USER);
        renderPage();
        const input = await screen.findByRole("textbox", { name: "Câu hỏi cho trợ lý AI" });

        fireEvent.change(input, { target: { value: QUESTION } });
        fireEvent.keyDown(input, { key: "Enter", isComposing: true });

        expect(input).toHaveValue(QUESTION);
        expect(screen.queryByText("Trợ lý đang trả lời…")).not.toBeInTheDocument();
    });

    it("xoá hội thoại đang mở sau khi xác nhận thì về khung chat trống", async () => {
        writeMockSession(DEMO_SESSION_USER);
        renderPage();
        const dialog = await openDeleteDialog();

        fireEvent.click(dialog.getByRole("button", { name: "Xoá hội thoại" }));

        await waitFor(() => expect(window.location.search).toBe(""));
        expect(await screen.findByText(/không giải hộ/)).toBeVisible();
        await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
        expect(
            screen.queryByRole("button", { name: `Xoá hội thoại: ${QUESTION}` }),
        ).not.toBeInTheDocument();
    });

    it("huỷ hoặc xoá lỗi thì hội thoại vẫn còn", async () => {
        writeMockSession(DEMO_SESSION_USER);
        server.use(
            http.delete("*/api/ai/conversations/:conversationId", () =>
                HttpResponse.json(
                    { status: 500, code: "INTERNAL_ERROR", message: "Đã có lỗi xảy ra" },
                    { status: 500 },
                ),
            ),
        );
        renderPage();
        const dialog = await openDeleteDialog();

        fireEvent.click(dialog.getByRole("button", { name: "Xoá hội thoại" }));
        expect(await screen.findByText("Đã có lỗi xảy ra")).toBeInTheDocument();

        fireEvent.click(dialog.getByRole("button", { name: "Huỷ" }));
        expect(
            await screen.findByRole("button", { name: `Xoá hội thoại: ${QUESTION}` }),
        ).toBeVisible();
        expect(window.location.search).toMatch(/^\?c=/);
    });

    it("có breadcrumb và các nút dùng màu chủ đạo", async () => {
        writeMockSession(DEMO_SESSION_USER);
        renderPage();

        const suggestion = await screen.findByRole("button", {
            name: "Khi nào dùng window function?",
        });
        expectBreadcrumb();
        expect(suggestion).toHaveClass("text-brand");
        for (const name of ["Hội thoại mới", "Gửi"]) {
            expect(screen.getByRole("button", { name })).toHaveClass("bg-primary");
            expect(screen.getByRole("button", { name })).not.toHaveClass("bg-ai");
        }
    });

    it("khách được mời đăng nhập", async () => {
        renderPage();

        expect(await screen.findByText("Đăng nhập để hỏi trợ lý AI")).toBeVisible();
        expectBreadcrumb();
    });
});
