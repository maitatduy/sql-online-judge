import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminReportCase } from "@/features/admin/components/reports/AdminReportCase";
import { readReportTarget } from "@/features/admin/reports/search-params";

export const metadata: Metadata = { title: "Chi tiết báo cáo" };

interface AdminReportCaseRouteProps {
    params: Promise<{ targetType: string; targetId: string }>;
}

export default async function AdminReportCasePage({ params }: AdminReportCaseRouteProps) {
    const { targetType, targetId } = await params;
    const target = readReportTarget(targetType);
    if (!target) {
        notFound();
    }
    return (
        <AdminReportCase caseKey={{ targetType: target, targetId: decodeURIComponent(targetId) }} />
    );
}
