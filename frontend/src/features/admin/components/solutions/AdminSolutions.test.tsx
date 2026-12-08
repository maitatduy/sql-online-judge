import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AdminSolutions } from "./AdminSolutions";

vi.mock("next/navigation", async () => ({
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
}));

const PROBLEM_TITLE = "Đơn hàng giao trễ theo vùng";

async function renderSolutions(search = "") {
    visit(`/admin/solutions${search}`);
    renderWithProviders(
        <ToastProvider>
            <AdminSolutions />
        </ToastProvider>,
    );
    return within(await screen.findByRole("table", { name: "Lời giải chính thức" }));
}

async function rowOf(title: string) {
    const table = within(screen.getByRole("table", { name: "Lời giải chính thức" }));
    return within((await table.findByText(new RegExp(title))).closest("tr") as HTMLElement);
}

describe("trang lời giải chính thức", () => {
    beforeEach(() => {
        sessionStorage.clear();
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("liệt kê bài đã xuất bản kèm trạng thái lời giải", async () => {
        await renderSolutions();

        const row = await rowOf(PROBLEM_TITLE);
        expect(row.getByText("Chưa có")).toBeVisible();
        expect(
            row.getByRole("button", { name: `Sửa lời giải bài ${PROBLEM_TITLE}` }),
        ).toBeVisible();
    });

    it("viết lời giải trong dialog, lưu xong bài chuyển sang Đã có", async () => {
        await renderSolutions();

        fireEvent.click(
            (await rowOf(PROBLEM_TITLE)).getByRole("button", {
                name: `Sửa lời giải bài ${PROBLEM_TITLE}`,
            }),
        );
        const dialog = within(await screen.findByRole("dialog"));
        fireEvent.change(await dialog.findByRole("textbox", { name: "Nội dung lời giải" }), {
            target: { value: "## Ý tưởng\nGom nhóm theo vùng." },
        });
        fireEvent.click(dialog.getByRole("button", { name: "Lưu lời giải" }));

        expect(await screen.findByText("Đã lưu lời giải.")).toBeVisible();
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        await waitFor(async () =>
            expect((await rowOf(PROBLEM_TITLE)).getByText("Đã có")).toBeVisible(),
        );
    });

    it("lọc Đã có lời giải mà chưa bài nào có thì hiện trống kèm Xoá lọc", async () => {
        visit("/admin/solutions?editorial=present");
        renderWithProviders(
            <ToastProvider>
                <AdminSolutions />
            </ToastProvider>,
        );

        expect(await screen.findByText("Không có bài khớp bộ lọc")).toBeVisible();
        expect(screen.getAllByRole("button", { name: "Xoá lọc" }).length).toBeGreaterThan(0);
    });
});
