import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { resetAnnouncements } from "@/mocks/admin-announcements";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AdminAnnouncements } from "./AdminAnnouncements";

vi.mock("next/navigation", async () => ({
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
}));

function renderPage() {
    renderWithProviders(
        <ToastProvider>
            <AdminAnnouncements />
        </ToastProvider>,
    );
}

describe("màn thông báo hệ thống", () => {
    beforeEach(() => {
        visit("/admin/messages");
        resetAnnouncements();
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("hiện lịch sử trong bảng có cột Hành động", async () => {
        renderPage();

        const table = await screen.findByRole("table", { name: "Đã gửi" });
        const rows = await within(table).findAllByRole("row");
        expect(rows[1]).toHaveTextContent("Contest SQL Cup tháng 12 mở đăng ký");
        expect(rows[1]).toHaveTextContent("2.431");
        expect(within(table).getByRole("columnheader", { name: "Hành động" })).toBeVisible();
        expect(
            within(rows[1]).getByRole("link", { name: "Mở đường dẫn /contests" }),
        ).toHaveAttribute("href", "/contests");
    });

    it("gửi thông báo mới qua dialog và thấy nó đứng đầu bảng", async () => {
        renderPage();
        await screen.findByRole("table", { name: "Đã gửi" });

        fireEvent.click(screen.getByRole("button", { name: "Gửi thông báo" }));
        const dialog = await screen.findByRole("dialog", { name: "Gửi thông báo" });
        fireEvent.change(within(dialog).getByLabelText("Nội dung"), {
            target: { value: "Máy chấm bảo trì lúc 22 giờ" },
        });
        fireEvent.change(within(dialog).getByLabelText("Đường dẫn (không bắt buộc)"), {
            target: { value: "/contests" },
        });
        fireEvent.click(within(dialog).getByRole("button", { name: "Gửi tới mọi người dùng" }));

        expect(
            await screen.findByText("Đã bắt đầu gửi thông báo tới mọi người dùng."),
        ).toBeVisible();
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        const table = screen.getByRole("table", { name: "Đã gửi" });
        await within(table).findByText("Máy chấm bảo trì lúc 22 giờ");
        expect(within(table).getAllByRole("row")[1]).toHaveTextContent(
            "Máy chấm bảo trì lúc 22 giờ",
        );
    });

    it("đường dẫn sai thì báo lỗi và giữ dialog", async () => {
        renderPage();
        await screen.findByRole("table", { name: "Đã gửi" });

        fireEvent.click(screen.getByRole("button", { name: "Gửi thông báo" }));
        const dialog = await screen.findByRole("dialog", { name: "Gửi thông báo" });
        fireEvent.change(within(dialog).getByLabelText("Nội dung"), {
            target: { value: "Thông báo thử" },
        });
        fireEvent.change(within(dialog).getByLabelText("Đường dẫn (không bắt buộc)"), {
            target: { value: "contests" },
        });
        fireEvent.click(within(dialog).getByRole("button", { name: "Gửi tới mọi người dùng" }));

        expect(await screen.findByText("Dữ liệu gửi lên không hợp lệ")).toBeVisible();
        expect(screen.getByRole("dialog", { name: "Gửi thông báo" })).toBeVisible();
    });
});
