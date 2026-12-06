import { delay, http, HttpResponse, type RequestHandler } from "msw";

import {
    ADMIN_PENDING_TASKS,
    buildJudgeWorkers,
    buildNavigationCounts,
    buildSubmissionStats,
} from "./admin-fixtures";
import { adminAuditLogHandlers } from "./admin-audit-log";
import { adminRoleInvitationHandlers } from "./admin-role-invitations";
import { adminUserExportHandlers } from "./admin-user-export-handlers";
import { adminUserHandlers } from "./admin-user-handlers";
import { apiError } from "./api-error";
import { readMockSession } from "./session";

function currentWorkers() {
    return buildJudgeWorkers(new Date());
}

export const adminHandlers: RequestHandler[] = [
    http.all("*/api/admin/*", () => {
        const currentUser = readMockSession();
        if (!currentUser) {
            return apiError(401, "UNAUTHENTICATED", "Bạn chưa đăng nhập");
        }
        if (currentUser.role !== "ADMIN") {
            return apiError(403, "ACCESS_DENIED", "Bạn không có quyền thực hiện thao tác này");
        }
        return undefined;
    }),

    http.get("*/api/admin/navigation-counts", async () => {
        await delay();
        return HttpResponse.json(buildNavigationCounts(currentWorkers()));
    }),

    http.get("*/api/admin/submissions/stats", async () => {
        await delay();
        return HttpResponse.json(buildSubmissionStats());
    }),

    http.get("*/api/admin/judge/workers", async () => {
        await delay();
        return HttpResponse.json({ items: currentWorkers() });
    }),

    http.get("*/api/admin/pending-tasks", async () => {
        await delay();
        return HttpResponse.json({ items: ADMIN_PENDING_TASKS });
    }),

    ...adminUserHandlers,
    ...adminUserExportHandlers,
    ...adminAuditLogHandlers,
    ...adminRoleInvitationHandlers,
];
