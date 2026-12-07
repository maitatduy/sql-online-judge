import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { resetAdminContests } from "@/mocks/admin-contests";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AdminContests } from "./AdminContests";

const pushRoute = vi.fn();

vi.mock("next/navigation", async () => ({
    useRouter: () => ({ push: pushRoute }),
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
}));

function renderContests(search = "") {
    visit(search ? `/admin/contests?${search}` : "/admin/contests");
    renderWithProviders(
        <ToastProvider>
            <AdminContests />
        </ToastProvider>,
    );
}

async function openCreateDialog() {
    fireEvent.click(await screen.findByRole("button", { name: "Tạo contest" }));
    return within(await screen.findByRole("dialog", { name: "Tạo contest" }));
}

function fillContest(dialog: ReturnType<typeof within>, slug: string) {
    fireEvent.change(dialog.getByLabelText("Slug"), { target: { value: slug } });
    fireEvent.change(dialog.getByLabelText("Tên contest"), { target: { value: "SQL Cup 3" } });
    fireEvent.change(dialog.getByLabelText("Bắt đầu lúc"), {
        target: { value: "2099-12-01T19:30" },
    });
}

describe("quản lý contest", () => {
    beforeEach(() => {
        resetAdminContests();
        pushRoute.mockClear();
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("liệt kê contest kèm giai đoạn, giờ bắt đầu và hành động", async () => {
        renderContests();

        const breadcrumb = within(await screen.findByRole("navigation", { name: "Đường dẫn" }));
        expect(breadcrumb.getByRole("link", { name: "Tổng quan" })).toHaveAttribute(
            "href",
            "/admin",
        );
        const table = within(await screen.findByRole("table", { name: "Contest" }));
        const row = within(table.getByRole("row", { name: /SQL Cup 2/ }));
        expect(row.getByRole("link", { name: "SQL Cup 2" })).toHaveAttribute(
            "href",
            "/admin/contests/0193a000-0000-7000-8000-000000000002",
        );
        expect(row.getByText("Sắp diễn ra")).toBeInTheDocument();
        expect(row.getByText("90 phút")).toBeInTheDocument();
        expect(row.getByText("Có")).toBeInTheDocument();
        expect(row.getByRole("link", { name: "Xem trang contest SQL Cup 2" })).toHaveAttribute(
            "href",
            "/contests/sql-cup-2",
        );
        expect(row.getByRole("link", { name: "Sửa đề SQL Cup 2" })).toHaveAttribute(
            "href",
            "/admin/contests/0193a000-0000-7000-8000-000000000002",
        );
        const finished = within(table.getByRole("row", { name: /SQL Cup 1/ }));
        expect(finished.getByText("Đã kết thúc")).toBeInTheDocument();
        expect(finished.getByRole("link", { name: "Xem chi tiết SQL Cup 1" })).toBeInTheDocument();
        expect(finished.queryByRole("link", { name: /Sửa đề/ })).toBeNull();
    });

    it("tìm contest theo tên", async () => {
        renderContests();
        await screen.findByRole("table", { name: "Contest" });

        fireEvent.change(screen.getByRole("searchbox", { name: "Tìm contest" }), {
            target: { value: "đang thi" },
        });

        const table = within(await screen.findByRole("table", { name: "Contest" }));
        await waitFor(() => expect(table.queryByText("SQL Cup 2")).toBeNull());
        expect(table.getByText("SQL Cup đang thi")).toBeInTheDocument();
    });

    it("lọc theo giai đoạn từ địa chỉ trang", async () => {
        renderContests("phase=FINISHED");

        const table = within(await screen.findByRole("table", { name: "Contest" }));
        await waitFor(() => expect(table.queryByText("SQL Cup 2")).toBeNull());
        expect(table.getByText("SQL Cup 1")).toBeInTheDocument();
        expect(screen.getByRole("combobox", { name: "Lọc theo giai đoạn" })).toHaveValue(
            "FINISHED",
        );
    });

    it("tạo contest với mặc định đóng băng 30 phút, phạt 20 phút rồi mở trang chi tiết", async () => {
        renderContests();
        const dialog = await openCreateDialog();

        expect(dialog.getByLabelText("Thời lượng (phút)")).toHaveValue(90);
        expect(dialog.getByLabelText("Đóng băng cuối (phút)")).toHaveValue(30);
        expect(dialog.getByLabelText("Phạt mỗi lần sai (phút)")).toHaveValue(20);
        fillContest(dialog, "sql-cup-3");
        fireEvent.click(dialog.getByRole("button", { name: "Tạo contest" }));

        await waitFor(() =>
            expect(pushRoute).toHaveBeenCalledWith(
                expect.stringMatching(/^\/admin\/contests\/[0-9a-f-]+$/),
            ),
        );
        expect(await screen.findByText("Đã tạo contest SQL Cup 3.")).toBeInTheDocument();
    });

    it("báo lỗi ngay ở ô slug khi slug đã có contest khác dùng", async () => {
        renderContests();
        const dialog = await openCreateDialog();

        fillContest(dialog, "sql-cup-2");
        fireEvent.click(dialog.getByRole("button", { name: "Tạo contest" }));

        expect(await dialog.findByText("Slug đã được contest khác dùng")).toBeInTheDocument();
        expect(pushRoute).not.toHaveBeenCalled();
    });

    it("không cho đóng băng dài hơn thời lượng contest", async () => {
        renderContests();
        const dialog = await openCreateDialog();

        fillContest(dialog, "dong-bang-dai");
        fireEvent.change(dialog.getByLabelText("Đóng băng cuối (phút)"), {
            target: { value: "120" },
        });
        fireEvent.click(dialog.getByRole("button", { name: "Tạo contest" }));

        expect(
            await dialog.findByText("Thời gian đóng băng phải ngắn hơn thời lượng contest"),
        ).toBeInTheDocument();
        expect(pushRoute).not.toHaveBeenCalled();
    });
});
