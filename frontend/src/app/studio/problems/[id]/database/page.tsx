import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
    title: "Dữ liệu và đáp án",
};

export default async function ProblemDatabasePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    redirect(`/studio/problems/${encodeURIComponent(id)}/answer`);
}
