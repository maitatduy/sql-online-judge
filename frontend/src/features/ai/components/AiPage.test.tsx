import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetAi } from "@/mocks/ai";
import { clearMockSession, DEMO_SESSION_USER, writeMockSession } from "@/mocks/session";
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

describe("trang trợ lý AI", () => {
    beforeEach(() => {
        clearMockSession();
        resetAi();
        visit("/ai");
    });

    it("hỏi câu đầu tiên thì tạo hội thoại mới, đặt tên theo câu hỏi và ghi vào URL", async () => {
        writeMockSession(DEMO_SESSION_USER);
        renderWithProviders(<AiPage />);

        fireEvent.click(
            await screen.findByRole("button", { name: "Khi nào dùng window function?" }),
        );

        expect(await screen.findByText(/hãy gom các dòng theo cột cần nhóm/)).toBeVisible();
        const history = screen.getByRole("navigation", { name: "Hội thoại" });
        expect(
            await within(history).findByRole("button", { name: /Khi nào dùng window function\?/ }),
        ).toBeVisible();
        expect(window.location.search).toMatch(/^\?c=/);
    });

    it("có breadcrumb và các nút dùng màu chủ đạo", async () => {
        writeMockSession(DEMO_SESSION_USER);
        renderWithProviders(<AiPage />);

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
        renderWithProviders(<AiPage />);

        expect(await screen.findByText("Đăng nhập để hỏi trợ lý AI")).toBeVisible();
        expectBreadcrumb();
    });
});
