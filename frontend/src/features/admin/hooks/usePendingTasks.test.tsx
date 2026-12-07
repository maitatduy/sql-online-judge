import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "@/mocks/server";
import { ADMIN_SESSION_USER, DEMO_SESSION_USER, writeMockSession } from "@/mocks/session";

import { usePendingTasks } from "./usePendingTasks";

function renderPendingTasks() {
    const queryClient = new QueryClient();
    return renderHook(() => usePendingTasks(), {
        wrapper: ({ children }: { children: React.ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        ),
    });
}

function pageOf(totalItems: number) {
    return { items: [], page: 1, size: 1, totalItems, totalPages: totalItems };
}

describe("usePendingTasks", () => {
    it("đếm từng nhóm việc từ service sở hữu nó", async () => {
        writeMockSession(ADMIN_SESSION_USER);
        const requested: string[] = [];
        server.use(
            http.get("*/api/admin/problems", ({ request }) => {
                requested.push(new URL(request.url).search);
                return HttpResponse.json(pageOf(4));
            }),
            http.get("*/api/admin/courses", () => HttpResponse.json(pageOf(1))),
            http.get("*/api/admin/reports", ({ request }) => {
                requested.push(new URL(request.url).search);
                return HttpResponse.json(pageOf(7));
            }),
        );

        const { result } = renderPendingTasks();

        await waitFor(() =>
            expect(result.current.every((task) => task.status === "success")).toBe(true),
        );

        expect(result.current.map(({ type, count }) => ({ type, count }))).toEqual([
            { type: "PROBLEM_REVIEW", count: 4 },
            { type: "COURSE_REVIEW", count: 1 },
            { type: "ABUSE_REPORT", count: 7 },
            { type: "AI_BLOCKED", count: expect.any(Number) },
        ]);
        expect(requested).toEqual(
            expect.arrayContaining([
                expect.stringContaining("status=PENDING_REVIEW"),
                expect.stringContaining("status=OPEN"),
            ]),
        );
    });

    it("báo lỗi từng nhóm, không thử lại, khi không phải quản trị viên", async () => {
        writeMockSession(DEMO_SESSION_USER);

        const { result } = renderPendingTasks();

        await waitFor(() =>
            expect(result.current.every((task) => task.status === "error")).toBe(true),
        );
    });
});
