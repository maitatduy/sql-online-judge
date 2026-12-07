import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";
import { visit } from "@/test/url-search-params";

import { AdminCourses } from "./AdminCourses";

vi.mock("next/navigation", async () => ({
    useSearchParams: (await import("@/test/url-search-params")).useUrlSearchParams,
}));

const PUBLISHED_TITLE = "CTE và truy vấn đệ quy";
const PUBLISHED_ID = "0192f3f1-0000-7000-8000-000000000003";

function renderCourses(search = "") {
    visit(search ? `/admin/courses?${search}` : "/admin/courses");
    writeMockSession(ADMIN_SESSION_USER);
    renderWithProviders(
        <ToastProvider>
            <AdminCourses />
        </ToastProvider>,
    );
}

async function findTable() {
    return within(await screen.findByRole("table", { name: "Khoá học" }));
}

function rowOf(table: ReturnType<typeof within>, title: string) {
    return within(table.getByRole("row", { name: new RegExp(title) }));
}

describe("quản lý khoá học", () => {
    beforeEach(() => {
        sessionStorage.clear();
    });

    it("liệt kê mọi khoá kèm trạng thái, số bài giảng và hành động", async () => {
        renderCourses();

        const breadcrumb = within(await screen.findByRole("navigation", { name: "Đường dẫn" }));
        expect(breadcrumb.getByRole("link", { name: "Tổng quan" })).toHaveAttribute(
            "href",
            "/admin",
        );
        expect(breadcrumb.getByText("Khoá học")).toHaveAttribute("aria-current", "page");
        const table = await findTable();
        const published = rowOf(table, PUBLISHED_TITLE);
        expect(published.getByText("Đã xuất bản")).toBeInTheDocument();
        expect(
            published.getByRole("link", { name: `Xem trang học khoá ${PUBLISHED_TITLE}` }),
        ).toHaveAttribute("href", "/learn/cte-thuc-chien");
        expect(
            published.getByRole("link", { name: `Sửa khoá ${PUBLISHED_TITLE}` }),
        ).toHaveAttribute("href", `/studio/courses/${PUBLISHED_ID}`);
        const draft = rowOf(table, "JOIN trong thực tế");
        expect(draft.getByText("Chờ duyệt")).toBeInTheDocument();
        expect(draft.queryByRole("link", { name: /Xem trang học/ })).toBeNull();
        expect(draft.queryByRole("button", { name: /Ẩn khoá/ })).toBeNull();
    });

    it("tìm khoá theo tên", async () => {
        renderCourses();
        await findTable();

        fireEvent.change(screen.getByRole("searchbox", { name: "Tìm khoá học" }), {
            target: { value: "cte" },
        });

        const table = await findTable();
        await waitFor(() => expect(table.queryByText("JOIN trong thực tế")).toBeNull());
        expect(table.getByText(PUBLISHED_TITLE)).toBeInTheDocument();
        expect(window.location.search).toBe("?q=cte");
    });

    it("lọc theo trạng thái từ địa chỉ trang", async () => {
        renderCourses("status=PUBLISHED");

        const table = await findTable();
        await waitFor(() => expect(table.queryByText("Window function từ đầu")).toBeNull());
        expect(table.getByText(PUBLISHED_TITLE)).toBeInTheDocument();
        expect(screen.getByRole("combobox", { name: "Lọc theo trạng thái" })).toHaveValue(
            "PUBLISHED",
        );
    });

    it("không có khoá khớp bộ lọc thì cho xoá lọc", async () => {
        renderCourses("q=khong-co-khoa-nao");

        expect(await screen.findByText("Không có khoá khớp bộ lọc")).toBeInTheDocument();
        const [, emptyStateClear] = screen.getAllByRole("button", { name: "Xoá lọc" });
        fireEvent.click(emptyStateClear);

        expect(await screen.findByRole("table", { name: "Khoá học" })).toBeInTheDocument();
    });

    it("ẩn khoá sau khi xác nhận rồi hiện lại", async () => {
        renderCourses();
        const table = await findTable();

        fireEvent.click(
            rowOf(table, PUBLISHED_TITLE).getByRole("button", {
                name: `Ẩn khoá ${PUBLISHED_TITLE}`,
            }),
        );
        fireEvent.click(
            within(await screen.findByRole("alertdialog")).getByRole("button", {
                name: "Ẩn khoá",
            }),
        );

        expect(await screen.findByText(`Đã ẩn khoá ${PUBLISHED_TITLE}.`)).toBeInTheDocument();
        expect(await rowOf(table, PUBLISHED_TITLE).findByText("Đã ẩn")).toBeInTheDocument();

        fireEvent.click(
            rowOf(table, PUBLISHED_TITLE).getByRole("button", {
                name: `Hiện lại khoá ${PUBLISHED_TITLE}`,
            }),
        );
        expect(await screen.findByText(`Đã hiện lại khoá ${PUBLISHED_TITLE}.`)).toBeInTheDocument();
        expect(await rowOf(table, PUBLISHED_TITLE).findByText("Đã xuất bản")).toBeInTheDocument();
    });

    it("xoá khoá nháp sau khi xác nhận, khoá đang xuất bản không có nút xoá", async () => {
        renderCourses();
        const table = await findTable();
        expect(
            rowOf(table, PUBLISHED_TITLE).queryByRole("button", { name: /^Xoá khoá/ }),
        ).toBeNull();

        fireEvent.click(
            rowOf(table, "Window function từ đầu").getByRole("button", {
                name: "Xoá khoá Window function từ đầu",
            }),
        );
        fireEvent.click(
            within(await screen.findByRole("alertdialog")).getByRole("button", {
                name: "Xoá khoá",
            }),
        );

        expect(await screen.findByText("Đã xoá khoá Window function từ đầu.")).toBeInTheDocument();
        await waitFor(() => expect(table.queryByText("Window function từ đầu")).toBeNull());
    });
});
