import { ADMIN_ROUTES } from "@/lib/admin-navigation";

export const EDITORIAL_FILTERS = ["missing", "present"] as const;
export type EditorialFilter = (typeof EDITORIAL_FILTERS)[number];

export const EDITORIAL_FILTER_LABELS: Record<EditorialFilter, string> = {
    missing: "Chưa có lời giải",
    present: "Đã có lời giải",
};

export interface SolutionFilters {
    q: string;
    editorial: EditorialFilter | null;
    page: number;
}

export const NO_SOLUTION_FILTERS: SolutionFilters = { q: "", editorial: null, page: 1 };

export function readSolutionFilters(params: Pick<URLSearchParams, "get">): SolutionFilters {
    const editorial = EDITORIAL_FILTERS.find((filter) => filter === params.get("editorial"));
    return {
        q: params.get("q")?.trim() ?? "",
        editorial: editorial ?? null,
        page: Math.max(1, Number(params.get("page")) || 1),
    };
}

export function hasActiveSolutionFilter({ q, editorial }: SolutionFilters): boolean {
    return Boolean(q.trim() || editorial);
}

export function solutionsHref({ q, editorial, page }: SolutionFilters): string {
    const params = new URLSearchParams();
    if (q.trim()) {
        params.set("q", q.trim());
    }
    if (editorial) {
        params.set("editorial", editorial);
    }
    if (page > 1) {
        params.set("page", String(page));
    }
    const query = params.toString();
    return `${ADMIN_ROUTES.solutions}${query ? `?${query}` : ""}`;
}
