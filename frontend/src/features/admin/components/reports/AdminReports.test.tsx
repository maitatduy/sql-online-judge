import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetAdminReports } from "@/mocks/admin-reports";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AdminReports } from "./AdminReports";

vi.mock("next/navigation", async () => ({
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
}));

const COMMENT_ID = "0192f3a0-0000-7000-a000-000000000001";

describe("trang báo cáo vi phạm", () => {
    beforeEach(() => {
        resetAdminReports();
        visit("/admin/reports");
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("hiện báo cáo chờ xử lý trong bảng, mỗi dòng dẫn tới trang chi tiết", async () => {
        renderWithProviders(<AdminReports />);

        const table = await screen.findByRole("table", { name: "Báo cáo vi phạm" });
        const rows = await within(table).findAllByRole("row");
        expect(rows).toHaveLength(3);
        expect(rows[1]).toHaveTextContent("Bình luận");
        expect(rows[1]).toHaveTextContent("Spam");
        expect(within(table).getByRole("columnheader", { name: "Hành động" })).toBeVisible();
        expect(
            within(rows[1]).getByRole("link", { name: /^Xem chi tiết báo cáo: Đáp án bài B/ }),
        ).toHaveAttribute("href", `/admin/reports/COMMENT/${COMMENT_ID}`);
    });

    it("lọc theo loại nội dung rồi xoá lọc", async () => {
        renderWithProviders(<AdminReports />);
        const table = await screen.findByRole("table", { name: "Báo cáo vi phạm" });
        await within(table).findByText(/Đáp án bài B/);

        fireEvent.change(screen.getByRole("combobox", { name: "Lọc theo loại nội dung" }), {
            target: { value: "POST" },
        });

        expect(await within(table).findByText("Mua khoá học SQL giá rẻ")).toBeVisible();
        await waitFor(() => expect(within(table).getAllByRole("row")).toHaveLength(2));

        fireEvent.click(screen.getByRole("button", { name: "Xoá lọc" }));
        expect(await within(table).findByText(/Đáp án bài B/)).toBeVisible();
    });

    it("trạng thái không có báo cáo thì hiện trống kèm Xoá lọc", async () => {
        renderWithProviders(<AdminReports />);
        await screen.findByRole("table", { name: "Báo cáo vi phạm" });

        fireEvent.change(screen.getByRole("combobox", { name: "Lọc theo trạng thái" }), {
            target: { value: "DISMISSED" },
        });

        expect(await screen.findByText("Không có báo cáo khớp bộ lọc")).toBeVisible();
    });
});
