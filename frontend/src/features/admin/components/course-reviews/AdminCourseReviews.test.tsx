import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AdminCourseReviews } from "./AdminCourseReviews";

vi.mock("next/navigation", async () => ({
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
}));

const PENDING_ID = "0192f3f1-0000-7000-8000-000000000002";
const PENDING_TITLE = "JOIN trong thực tế";

describe("hàng chờ duyệt khoá học", () => {
    beforeEach(() => {
        sessionStorage.clear();
        visit("/admin/course-reviews");
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("liệt kê khoá chờ duyệt trong bảng, mỗi dòng dẫn tới trang duyệt", async () => {
        renderWithProviders(<AdminCourseReviews />);

        const table = within(await screen.findByRole("table", { name: "Khoá chờ duyệt" }));
        const row = (await table.findByRole("link", { name: PENDING_TITLE })).closest("tr");
        expect(row).not.toBeNull();
        expect(table.getByRole("columnheader", { name: "Hành động" })).toBeVisible();
        expect(
            within(row as HTMLElement).getByRole("link", {
                name: `Xem và duyệt khoá ${PENDING_TITLE}`,
            }),
        ).toHaveAttribute("href", `/admin/course-reviews/${PENDING_ID}`);
    });
});
