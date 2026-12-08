import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminAnnouncements } from "@/features/admin/components/announcements/AdminAnnouncements";

export const metadata: Metadata = { title: "Thông báo hệ thống" };

export default function AdminMessagesPage() {
    return (
        <Suspense>
            <AdminAnnouncements />
        </Suspense>
    );
}
