import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ToastProvider } from "@/components/shared/ToastProvider";
import { server } from "@/mocks/server";
import { ADMIN_SESSION_USER, SETTER_SESSION_USER, writeMockSession } from "@/mocks/session";
import { renderWithProviders } from "@/test/render";

import { ProblemStudio } from "./ProblemStudio";

const DRAFT_ID = "0192f3d0-0000-7000-8000-000000000001";
const PENDING_ID = "0192f3d0-0000-7000-8000-000000000004";
const PUBLISHED_ID = "0192f3d0-0000-7000-8000-000000000005";
const PUBLISHED_MESSAGE = "Bài đã xuất bản, sửa đề bài là có hiệu lực ngay.";
const EDITING_MESSAGE = "Đang soạn bản sửa, bài vẫn chạy dữ liệu và đáp án cũ đến khi được duyệt.";

function renderStudio(problemId = DRAFT_ID) {
    renderWithProviders(
        <ToastProvider>
            <ProblemStudio problemId={problemId} />
        </ToastProvider>,
    );
}

function recordPatches(): unknown[] {
    const bodies: unknown[] = [];
    server.events.on("request:start", async ({ request }) => {
        if (request.method === "PATCH") {
            bodies.push(await request.clone().json());
        }
    });
    return bodies;
}

function expectStudioBreadcrumb(trail: { label: string; href?: string }[]) {
    const breadcrumb = within(screen.getByRole("navigation", { name: "Đường dẫn" }));
    expect(breadcrumb.getByRole("link", { name: "Trang chủ" })).toHaveAttribute("href", "/");
    trail.forEach(({ label, href }) => {
        if (href) {
            expect(breadcrumb.getByRole("link", { name: label })).toHaveAttribute("href", href);
        } else {
            expect(breadcrumb.getByText(label)).toHaveAttribute("aria-current", "page");
        }
    });
}

describe("ProblemStudio - bước Thông tin", () => {
    beforeEach(() => {
        writeMockSession(SETTER_SESSION_USER);
        server.events.removeAllListeners();
    });

    it("mở bài nháp với thông tin hiện tại và khung 3 bước", async () => {
        renderStudio();

        expect(await screen.findByRole("textbox", { name: "Tên bài" })).toHaveValue(
            "Phễu chuyển đổi 4 bước",
        );
        expect(screen.getByRole("textbox", { name: "Slug" })).toHaveValue(
            "phieu-chuyen-doi-4-buoc",
        );
        const steps = within(screen.getByRole("navigation", { name: "Các bước soạn bài" }));
        expect(steps.getAllByRole("link").map((link) => link.textContent)).toEqual([
            "1Đề bài",
            "2Dữ liệu và đáp án",
            "3Gửi duyệt",
        ]);
        expect(steps.getByRole("link", { name: /Đề bài/ })).toHaveAttribute("aria-current", "step");
        expect(steps.getByRole("link", { name: /Dữ liệu và đáp án/ })).toHaveAttribute(
            "href",
            `/studio/problems/${DRAFT_ID}/answer`,
        );
        expect(screen.getByRole("textbox", { name: "Đề bài" })).toBeInTheDocument();
        expect(screen.getAllByRole("button", { name: "Lưu" })).toHaveLength(1);
        expect(screen.queryByText("Nháp")).not.toBeInTheDocument();
        expect(screen.queryByText("Problem Studio")).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /Quay lại/ })).not.toBeInTheDocument();
        expectStudioBreadcrumb([
            { label: "Bài của tôi", href: "/studio/problems" },
            { label: "Phễu chuyển đổi 4 bước" },
        ]);
    });

    it("chưa bấm Lưu thì chưa gửi gì, báo có thay đổi chưa lưu", async () => {
        const patches = recordPatches();
        renderStudio();

        fireEvent.change(await screen.findByRole("textbox", { name: "Tên bài" }), {
            target: { value: "Phễu chuyển đổi 5 bước" },
        });

        expect(await screen.findByText("Có thay đổi chưa lưu")).toBeInTheDocument();
        await new Promise((resolve) => setTimeout(resolve, 1200));
        expect(patches).toEqual([]);
    });

    it("bấm Lưu thì chỉ gửi ô vừa sửa rồi báo đã lưu", async () => {
        const patches = recordPatches();
        renderStudio();

        expect(await screen.findByRole("button", { name: "Lưu" })).toBeDisabled();
        fireEvent.change(screen.getByRole("textbox", { name: "Tên bài" }), {
            target: { value: "Phễu chuyển đổi 5 bước" },
        });
        fireEvent.click(await screen.findByRole("button", { name: "Lưu" }));

        expect(await screen.findByText(/^Đã lưu \d{2}:\d{2}$/)).toBeInTheDocument();
        expect(patches).toEqual([{ title: "Phễu chuyển đổi 5 bước" }]);
    });

    it("gộp mọi thay đổi vào một lần lưu", async () => {
        const patches = recordPatches();
        renderStudio();

        fireEvent.change(await screen.findByRole("combobox", { name: "Độ khó" }), {
            target: { value: "HARD" },
        });
        fireEvent.click(await screen.findByRole("checkbox", { name: "JOIN" }));
        fireEvent.click(screen.getByRole("checkbox", { name: "CTE" }));
        fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

        await screen.findByText(/^Đã lưu/);
        expect(patches).toEqual([{ difficulty: "HARD", tagSlugs: ["join", "cte"] }]);
    });

    it("báo lỗi slug sai định dạng ngay, không gửi lên máy chủ", async () => {
        const patches = recordPatches();
        renderStudio();

        fireEvent.change(await screen.findByRole("textbox", { name: "Slug" }), {
            target: { value: "Phễu chuyển đổi" },
        });

        expect(
            await screen.findByText("Chỉ gồm chữ thường không dấu, số và dấu gạch nối"),
        ).toBeInTheDocument();
        await new Promise((resolve) => setTimeout(resolve, 1200));
        expect(patches).toEqual([]);
    });

    it("hiện lỗi dưới ô slug khi slug đã có bài khác dùng", async () => {
        renderStudio();

        fireEvent.change(await screen.findByRole("textbox", { name: "Slug" }), {
            target: { value: "classmate-pairs" },
        });
        fireEvent.click(await screen.findByRole("button", { name: "Lưu" }));

        expect(await screen.findByText("Slug đã được bài khác dùng")).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Slug" })).toHaveAttribute(
            "aria-invalid",
            "true",
        );
    });

    it("khoá các ô khi bài đang chờ duyệt", async () => {
        renderStudio(PENDING_ID);

        expect(
            await screen.findByText("Bài đang chờ duyệt nên chưa sửa được."),
        ).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Tên bài" })).toBeDisabled();
    });

    it("bài đã xuất bản sửa được đề bài ngay nhưng giữ nguyên slug", async () => {
        const patches = recordPatches();
        renderStudio(PUBLISHED_ID);

        expect(await screen.findByText(PUBLISHED_MESSAGE)).toBeInTheDocument();
        expect(screen.getByRole("textbox", { name: "Slug" })).toHaveAttribute("readonly");
        fireEvent.change(screen.getByRole("textbox", { name: "Tên bài" }), {
            target: { value: "Đơn hàng giao trễ" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Lưu" }));

        expect(await screen.findByText(/^Đã lưu/)).toBeInTheDocument();
        expect(patches).toEqual([{ title: "Đơn hàng giao trễ" }]);
    });

    it("mở bản sửa dữ liệu và đáp án rồi bỏ bản sửa", async () => {
        renderStudio(PUBLISHED_ID);

        fireEvent.click(await screen.findByRole("button", { name: "Sửa dữ liệu và đáp án" }));

        expect(await screen.findByText(EDITING_MESSAGE)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Bỏ bản sửa" }));
        fireEvent.click(
            within(await screen.findByRole("alertdialog")).getByRole("button", {
                name: "Bỏ bản sửa",
            }),
        );

        expect(await screen.findByText(PUBLISHED_MESSAGE)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Sửa dữ liệu và đáp án" })).toBeInTheDocument();
    });

    it("cho admin mở bài của setter khác", async () => {
        writeMockSession(ADMIN_SESSION_USER);
        renderStudio();

        expect(await screen.findByRole("textbox", { name: "Tên bài" })).toHaveValue(
            "Phễu chuyển đổi 4 bước",
        );
    });

    it("báo không tìm thấy khi bài không tồn tại hoặc không phải của mình", async () => {
        renderStudio("0192f3d0-0000-7000-8000-ffffffffffff");

        await waitFor(() =>
            expect(screen.getByText("Không tìm thấy bài này.")).toBeInTheDocument(),
        );
    });
});
