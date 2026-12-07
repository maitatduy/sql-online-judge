import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { resetAdminContests } from "@/mocks/admin-contests";
import { ADMIN_SESSION_USER, writeMockSession } from "@/mocks/session";
import { readStudioProblems, writeStudioProblems } from "@/mocks/studio-problems";
import { renderWithProviders } from "@/test/render";

import { AdminContestDetail } from "./AdminContestDetail";

const pushRoute = vi.fn();

vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: pushRoute }),
}));

const UPCOMING_ID = "0193a000-0000-7000-8000-000000000002";
const FINISHED_ID = "0193a000-0000-7000-8000-000000000001";
const BOOKING_GAPS = "Khoảng trống trong lịch đặt phòng";
const BEST_SELLERS = "Sản phẩm bán chạy theo quý";

function renderDetail(contestId: string) {
    renderWithProviders(
        <ToastProvider>
            <AdminContestDetail contestId={contestId} />
        </ToastProvider>,
    );
}

async function addProblem(title: string) {
    const library = within(await screen.findByRole("region", { name: "Thêm từ kho bài" }));
    fireEvent.click(await library.findByRole("button", { name: `Thêm ${title}` }));
}

function selectedTitles(): string[] {
    const list = within(screen.getByRole("list", { name: "Bài trong contest" }));
    return list.getAllByRole("listitem").map((item) => item.textContent ?? "");
}

describe("chi tiết contest cho admin", () => {
    beforeEach(() => {
        resetAdminContests();
        sessionStorage.clear();
        pushRoute.mockClear();
        writeMockSession(ADMIN_SESSION_USER);
    });

    it("contest đã kết thúc chỉ hiện thông tin và các bài theo chữ cái", async () => {
        renderDetail(FINISHED_ID);

        expect(await screen.findByRole("heading", { name: "SQL Cup 1" })).toBeInTheDocument();
        const breadcrumb = within(screen.getByRole("navigation", { name: "Đường dẫn" }));
        expect(breadcrumb.getByRole("link", { name: "Contest" })).toHaveAttribute(
            "href",
            "/admin/contests",
        );
        expect(breadcrumb.getByText("SQL Cup 1")).toBeInTheDocument();
        expect(screen.getByText("Đã kết thúc")).toBeInTheDocument();
        expect(screen.getByText("Thi SQL 90 phút, chấm theo luật ICPC.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Sửa" })).toBeNull();
        expect(screen.queryByRole("button", { name: "Xoá" })).toBeNull();
        expect(screen.getByText("20 phút")).toBeInTheDocument();
        expect(selectedTitles()).toEqual([
            expect.stringContaining("Ghép phòng ban"),
            expect.stringContaining("Xếp hạng lương"),
        ]);
        expect(screen.queryByRole("button", { name: "Lưu danh sách bài" })).toBeNull();
    });

    it("contest sắp diễn ra chưa có bài thì báo chưa gắn bài", async () => {
        renderDetail(UPCOMING_ID);

        expect(await screen.findByText("Chưa gắn bài nào.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Lưu danh sách bài" })).toBeDisabled();
    });

    it("thêm bài đã duyệt cho contest, đổi thứ tự rồi lưu", async () => {
        renderDetail(UPCOMING_ID);

        await addProblem(BOOKING_GAPS);
        await addProblem(BEST_SELLERS);
        expect(selectedTitles()).toEqual([
            expect.stringMatching(new RegExp(`^A${BOOKING_GAPS}`)),
            expect.stringMatching(new RegExp(`^B${BEST_SELLERS}`)),
        ]);

        fireEvent.click(screen.getByRole("button", { name: `Đưa ${BEST_SELLERS} lên` }));
        expect(selectedTitles()[0]).toMatch(new RegExp(`^A${BEST_SELLERS}`));
        fireEvent.click(screen.getByRole("button", { name: "Lưu danh sách bài" }));

        expect(await screen.findByText("Đã lưu danh sách bài.")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Lưu danh sách bài" })).toBeDisabled();
    });

    it("bỏ bài khỏi danh sách", async () => {
        renderDetail(UPCOMING_ID);

        await addProblem(BOOKING_GAPS);
        fireEvent.click(screen.getByRole("button", { name: `Bỏ ${BOOKING_GAPS}` }));

        expect(screen.getByText("Chưa gắn bài nào.")).toBeInTheDocument();
    });

    it("thư viện có cả bài đang ẩn, không có bài công khai", async () => {
        writeStudioProblems(
            readStudioProblems().map((problem) =>
                problem.slug === "classmate-pairs" ? { ...problem, visibility: "HIDDEN" } : problem,
            ),
        );
        renderDetail(UPCOMING_ID);

        const library = within(await screen.findByRole("region", { name: "Thêm từ kho bài" }));
        const hidden = (await library.findByText("Cặp sinh viên cùng lớp")).closest("tr");
        expect(hidden).toHaveTextContent("Đang ẩn");
        expect(library.getByText(BOOKING_GAPS).closest("tr")).toHaveTextContent(
            "Chỉ trong contest",
        );
        expect(library.queryByText("Đơn hàng giao trễ theo vùng")).toBeNull();

        fireEvent.click(library.getByRole("button", { name: "Thêm Cặp sinh viên cùng lớp" }));
        fireEvent.click(screen.getByRole("button", { name: "Lưu danh sách bài" }));

        expect(await screen.findByText("Đã lưu danh sách bài.")).toBeInTheDocument();
        expect(selectedTitles()).toEqual([expect.stringContaining("Cặp sinh viên cùng lớp")]);
    });

    it("sửa thông tin contest sắp diễn ra", async () => {
        renderDetail(UPCOMING_ID);

        fireEvent.click(await screen.findByRole("button", { name: "Sửa" }));
        const dialog = within(await screen.findByRole("dialog", { name: "Sửa contest" }));
        fireEvent.change(dialog.getByLabelText("Thời lượng (phút)"), { target: { value: "120" } });
        fireEvent.click(dialog.getByRole("button", { name: "Lưu thay đổi" }));

        expect(await screen.findByText("Đã lưu contest SQL Cup 2.")).toBeInTheDocument();
        expect(await screen.findByText("120 phút")).toBeInTheDocument();
        expect(screen.queryByRole("dialog", { name: "Sửa contest" })).toBeNull();
    });

    it("xoá contest sắp diễn ra rồi quay về danh sách", async () => {
        renderDetail(UPCOMING_ID);

        fireEvent.click(await screen.findByRole("button", { name: "Xoá" }));
        const dialog = within(await screen.findByRole("alertdialog"));
        fireEvent.click(dialog.getByRole("button", { name: "Xoá contest" }));

        expect(await screen.findByText("Đã xoá contest SQL Cup 2.")).toBeInTheDocument();
        expect(pushRoute).toHaveBeenCalledWith("/admin/contests");
    });

    it("tìm và lọc bài trong kho, bài đã thêm hiện Đã thêm", async () => {
        renderDetail(UPCOMING_ID);

        const library = within(await screen.findByRole("region", { name: "Thêm từ kho bài" }));
        await library.findByText(BEST_SELLERS);
        fireEvent.change(library.getByRole("combobox", { name: "Lọc theo độ khó" }), {
            target: { value: "HARD" },
        });
        await waitFor(() => expect(library.queryByText(BEST_SELLERS)).toBeNull());
        fireEvent.click(library.getByRole("button", { name: `Thêm ${BOOKING_GAPS}` }));
        expect(library.getByText(BOOKING_GAPS).closest("tr")).toHaveTextContent("Đã thêm");

        fireEvent.change(library.getByRole("searchbox", { name: "Tìm bài trong kho" }), {
            target: { value: "không có bài này" },
        });
        expect(await library.findByText("Không có bài khớp bộ lọc")).toBeInTheDocument();
        fireEvent.click(library.getAllByRole("button", { name: "Xoá lọc" })[1]);
        expect(await library.findByText(BEST_SELLERS)).toBeInTheDocument();
    });

    it("hiện lỗi khi không có contest", async () => {
        renderDetail("0193a000-0000-7000-8000-0000000000ff");

        expect(await screen.findByRole("alert")).toHaveTextContent("Không tìm thấy contest");
    });
});
