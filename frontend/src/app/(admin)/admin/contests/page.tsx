import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminContests } from "@/features/admin/components/contests/AdminContests";

export const metadata: Metadata = {
    title: "Contest",
};

export default function AdminContestsPage() {
    return (
        <Suspense>
            <AdminContests />
        </Suspense>
    );
}
