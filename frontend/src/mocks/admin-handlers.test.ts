import { describe, expect, it } from "vitest";

import type { JudgeWorkersResponse } from "@/features/admin/types";
import type { AdminServiceCounts } from "@/lib/admin-navigation";
import { apiClient } from "@/lib/api-client";
import type { CurrentUser } from "@/lib/current-user";

import { ADMIN_SESSION_USER, DEMO_SESSION_USER, writeMockSession } from "./session";

describe("API quản trị giả", () => {
    it("đăng nhập bằng tài khoản quản trị trả về vai trò ADMIN", async () => {
        await apiClient.post("/api/auth/login", {
            email: "admin@sqljudge.dev",
            password: "mock-password",
            rememberMe: false,
        });

        const currentUser = await apiClient.get<CurrentUser>("/api/auth/me");

        expect(currentUser).toMatchObject({ username: "admin.huy", role: "ADMIN" });
    });

    it("trả 401 cho mọi đường dẫn quản trị khi chưa đăng nhập", async () => {
        await expect(apiClient.get("/api/admin/submissions/stats")).rejects.toMatchObject({
            status: 401,
            code: "UNAUTHENTICATED",
        });
    });

    it("trả 403 cho mọi đường dẫn quản trị khi không phải quản trị viên", async () => {
        writeMockSession(DEMO_SESSION_USER);

        await expect(apiClient.get("/api/admin/judge/workers")).rejects.toMatchObject({
            status: 403,
            code: "ACCESS_DENIED",
        });
    });
});

describe("worker và sidebar", () => {
    it("sidebar báo sự cố khi còn worker mất kết nối", async () => {
        writeMockSession(ADMIN_SESSION_USER);

        const counts = await apiClient.get<AdminServiceCounts>("/api/admin/navigation-counts");
        const { items } = await apiClient.get<JudgeWorkersResponse>("/api/admin/judge/workers");

        expect(counts.hasJudgeIncident).toBe(true);
        expect(items.find((worker) => worker.name === "judge-my-02")?.status).toBe("DISCONNECTED");
    });
});
