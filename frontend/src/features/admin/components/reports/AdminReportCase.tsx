"use client";

import { useRouter } from "next/navigation";

import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { MAIN_CONTENT_ID } from "@/components/shared/SkipLink";
import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { ROUTES } from "@/lib/routes";

import { REPORT_TARGET_LABELS } from "../../reports/labels";
import type { ReportCaseKey } from "../../reports/types";
import { ReportCaseDetailView } from "./ReportCaseDetailView";

interface AdminReportCaseProps {
    caseKey: ReportCaseKey;
}

export function AdminReportCase({ caseKey }: AdminReportCaseProps) {
    const router = useRouter();
    const title = `${REPORT_TARGET_LABELS[caseKey.targetType]} bị báo cáo`;

    return (
        <main id={MAIN_CONTENT_ID} className="flex flex-col gap-4 px-4 pt-6 pb-10 md:px-7">
            <Breadcrumb
                items={[
                    { label: "Tổng quan", href: ROUTES.admin },
                    { label: "Báo cáo vi phạm", href: ADMIN_ROUTES.reports },
                    { label: title },
                ]}
            />
            <h1 className="text-[26px] font-extrabold">{title}</h1>
            <ReportCaseDetailView
                caseKey={caseKey}
                onResolved={() => router.push(ADMIN_ROUTES.reports)}
            />
        </main>
    );
}
