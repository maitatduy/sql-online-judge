import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminSolutions } from "@/features/admin/components/solutions/AdminSolutions";

export const metadata: Metadata = {
    title: "Lời giải chính thức",
};

export default function AdminSolutionsPage() {
    return (
        <Suspense>
            <AdminSolutions />
        </Suspense>
    );
}
