import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";

import { AdminCourseReview } from "./AdminCourseReview";

const pushRoute = vi.fn();

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: pushRoute }),
}));

const PENDING_ID = "0192f3f1-0000-7000-8000-000000000002";
const PENDING_TITLE = "JOIN trong thực tế";

function openPendingCourse() {
    renderWithProviders(
        <ToastProvider>
            <AdminCourseReview courseId={PENDING_ID} />
        </ToastProvider>,
    );
    return within(screen.getByRole("region", { name: "Chi tiết khoá" }));
}

describe("trang duyệt một khoá học", () => {
    beforeEach(() => {
        sessionStorage.clear();
        pushRoute.mockClear();
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("hiện breadcrumb và đề cương của khoá", async () => {
        const detail = openPendingCourse();

        const breadcrumb = screen.getByRole("navigation", { name: "Đường dẫn" });
        expect(within(breadcrumb).getByRole("link", { name: "Duyệt khoá học" })).toHaveAttribute(
            "href",
            "/admin/course-reviews",
        );
        expect(
            await detail.findByRole("heading", { level: 1, name: PENDING_TITLE }),
        ).toBeInTheDocument();
        expect(await detail.findByText("1. Ghép hai bảng")).toBeInTheDocument();
        expect(detail.getByRole("link", { name: "INNER JOIN" })).toHaveAttribute(
            "href",
            `/studio/courses/${PENDING_ID}/lessons/0192f3f3-0000-7000-8000-000000000005`,
        );
    });

    it("duyệt và xuất bản thì quay về hàng chờ", async () => {
        const detail = openPendingCourse();

        fireEvent.click(await detail.findByRole("button", { name: "Duyệt và xuất bản" }));

        expect(await screen.findByText(`Đã xuất bản khoá ${PENDING_TITLE}.`)).toBeInTheDocument();
        await waitFor(() => expect(pushRoute).toHaveBeenCalledWith("/admin/course-reviews"));
    });

    it("yêu cầu sửa bắt buộc có lý do", async () => {
        const detail = openPendingCourse();

        fireEvent.click(await detail.findByRole("button", { name: "Yêu cầu sửa" }));
        expect(await detail.findByText("Cần ghi lý do")).toBeInTheDocument();

        fireEvent.change(detail.getByRole("textbox", { name: "Lý do gửi người soạn" }), {
            target: { value: "Bổ sung bài về FULL JOIN." },
        });
        fireEvent.click(detail.getByRole("button", { name: "Yêu cầu sửa" }));

        expect(
            await screen.findByText(`Đã trả khoá ${PENDING_TITLE} về cho người soạn.`),
        ).toBeInTheDocument();
        await waitFor(() => expect(pushRoute).toHaveBeenCalledWith("/admin/course-reviews"));
    });
});
