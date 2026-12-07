import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "@/mocks/server";
import { ADMIN_SESSION_USER, DEMO_SESSION_USER, writeMockSession } from "@/mocks/session";

import { useAdminNavigationCounts } from "./useAdminNavigationCounts";

function renderNavigationCounts() {
    const queryClient = new QueryClient();
    return renderHook(() => useAdminNavigationCounts(), {
        wrapper: ({ children }: { children: React.ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        ),
    });
}

function notFound() {
    return HttpResponse.json({ status: 404, code: "NOT_FOUND" }, { status: 404 });
}

describe("useAdminNavigationCounts", () => {
    it("lấy số đếm từ API của từng service", async () => {
        writeMockSession(ADMIN_SESSION_USER);

        const { result } = renderNavigationCounts();

        await waitFor(() => expect(result.current.data).toBeDefined());
        expect(result.current.data).toEqual({
            abuseReports: 2,
            problemReviews: 1,
            courseReviews: 1,
            hasLiveContest: true,
            hasJudgeIncident: true,
        });
    });

    it("hỏi số contest đang diễn ra", async () => {
        writeMockSession(ADMIN_SESSION_USER);
        let phase: string | null = null;
        server.use(
            http.get("*/api/contests", ({ request }) => {
                phase = new URL(request.url).searchParams.get("phase");
                return HttpResponse.json({
                    items: [],
                    page: 1,
                    size: 1,
                    totalItems: 0,
                    totalPages: 0,
                });
            }),
        );

        const { result } = renderNavigationCounts();

        await waitFor(() => expect(result.current.data).toBeDefined());
        expect(phase).toBe("RUNNING");
        expect(result.current.data?.hasLiveContest).toBe(false);
    });

    it("một service lỗi thì chỉ số đếm của service đó về rỗng", async () => {
        writeMockSession(ADMIN_SESSION_USER);
        server.use(
            http.get("*/api/admin/reports", notFound),
            http.get("*/api/admin/judge/workers", notFound),
        );

        const { result } = renderNavigationCounts();

        await waitFor(() => expect(result.current.data).toBeDefined());
        expect(result.current.data).toEqual({
            abuseReports: 0,
            problemReviews: 1,
            courseReviews: 1,
            hasLiveContest: true,
            hasJudgeIncident: false,
        });
    });

    it("không hiện số nào khi không phải quản trị viên", async () => {
        writeMockSession(DEMO_SESSION_USER);

        const { result } = renderNavigationCounts();

        await waitFor(() => expect(result.current.data).toBeDefined());
        expect(result.current.data).toMatchObject({
            abuseReports: 0,
            problemReviews: 0,
            courseReviews: 0,
            hasJudgeIncident: false,
        });
    });
});
