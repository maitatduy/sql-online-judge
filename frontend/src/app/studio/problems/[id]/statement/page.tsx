import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
    title: "Đề bài",
};

export default async function ProblemStatementPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    redirect(`/studio/problems/${encodeURIComponent(id)}`);
}
