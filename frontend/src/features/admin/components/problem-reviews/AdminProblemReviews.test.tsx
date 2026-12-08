import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AdminProblemReviews } from "./AdminProblemReviews";

vi.mock("next/navigation", async () => ({
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
}));

const PENDING_ID = "0192f3d0-0000-7000-8000-000000000004";
const PENDING_TITLE = "Tỉ lệ giữ chân theo cohort tháng";

async function renderReviews(search = "") {
    visit(`/admin/problem-reviews${search}`);
    renderWithProviders(<AdminProblemReviews />);
    return within(await screen.findByRole("table", { name: "Bài cần duyệt" }));
}

describe("trang duyệt bài tập", () => {
    beforeEach(() => {
        sessionStorage.clear();
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("hiện bài chờ duyệt trong bảng, mỗi dòng dẫn tới trang duyệt", async () => {
        const table = await renderReviews();

        const row = (await table.findByText(PENDING_TITLE)).closest("tr");
        expect(row).not.toBeNull();
        expect(row).toHaveTextContent("Chờ duyệt");
        expect(table.getByRole("columnheader", { name: "Hành động" })).toBeVisible();
        expect(
            within(row as HTMLElement).getByRole("link", {
                name: `Xem và duyệt bài ${PENDING_TITLE}`,
            }),
        ).toHaveAttribute("href", `/admin/problem-reviews/${PENDING_ID}`);
    });

    it("lọc theo trạng thái Đã xuất bản thì thấy bài đã xuất bản", async () => {
        await renderReviews();

        fireEvent.change(screen.getByRole("combobox", { name: "Lọc theo trạng thái" }), {
            target: { value: "PUBLISHED" },
        });

        const table = within(screen.getByRole("table", { name: "Bài cần duyệt" }));
        expect(await table.findByText(/Đơn hàng giao trễ theo vùng/)).toBeVisible();
        expect(table.queryByText(PENDING_TITLE)).not.toBeInTheDocument();
    });

    it("tìm không khớp thì hiện trống kèm Xoá lọc", async () => {
        visit("/admin/problem-reviews?q=khong-co-bai-nay");
        renderWithProviders(<AdminProblemReviews />);

        expect(await screen.findByText("Không có bài khớp bộ lọc")).toBeVisible();
        expect(screen.getAllByRole("button", { name: "Xoá lọc" }).length).toBeGreaterThan(0);
    });
});
