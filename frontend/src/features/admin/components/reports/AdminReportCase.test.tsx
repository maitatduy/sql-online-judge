import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { resetAdminReports } from "@/mocks/admin-reports";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";

import type { ReportCaseKey } from "../../reports/types";
import { AdminReportCase } from "./AdminReportCase";

const pushRoute = vi.fn();

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: pushRoute }),
}));

const COMMENT: ReportCaseKey = {
    targetType: "COMMENT",
    targetId: "0192f3a0-0000-7000-a000-000000000001",
};
const POST: ReportCaseKey = {
    targetType: "POST",
    targetId: "0192f3a0-0000-7000-a000-000000000002",
};

function renderCase(caseKey: ReportCaseKey) {
    renderWithProviders(
        <ToastProvider>
            <AdminReportCase caseKey={caseKey} />
        </ToastProvider>,
    );
}

describe("trang chi tiết báo cáo", () => {
    beforeEach(() => {
        resetAdminReports();
        pushRoute.mockClear();
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("hiện breadcrumb, nội dung, người báo cáo và số vi phạm trước", async () => {
        renderCase(COMMENT);

        const breadcrumb = screen.getByRole("navigation", { name: "Đường dẫn" });
        expect(within(breadcrumb).getByRole("link", { name: "Báo cáo vi phạm" })).toHaveAttribute(
            "href",
            "/admin/reports",
        );
        expect(
            screen.getByRole("heading", { level: 1, name: "Bình luận bị báo cáo" }),
        ).toBeVisible();
        expect(await screen.findByText("Báo cáo: 3")).toBeVisible();
        const detail = screen.getByRole("region", { name: "Chi tiết báo cáo" });
        expect(within(detail).getByText(/Vi phạm trước/)).toBeVisible();
        expect(within(detail).getByText("Đăng lời giải bài B khi contest đang chạy")).toBeVisible();
        expect(await within(detail).findByRole("button", { name: "Khoá tác giả" })).toBeVisible();
    });

    it("gỡ nội dung thì báo đã xử lý và quay về danh sách", async () => {
        renderCase(POST);

        fireEvent.click(await screen.findByRole("button", { name: "Gỡ nội dung" }));

        expect(await screen.findByText("Đã xử lý vi phạm.")).toBeVisible();
        await waitFor(() => expect(pushRoute).toHaveBeenCalledWith("/admin/reports"));
    });
});
