import { ADMIN_ROUTES } from "@/lib/admin-navigation";
import { CONTEST_PHASE_LABELS, type ContestPhase } from "@/lib/contest";

const QUERY_PARAM = "q";
const PHASE_PARAM = "phase";
const PAGE_PARAM = "page";
const FIRST_PAGE = 1;
export const CONTEST_PHASES = Object.keys(CONTEST_PHASE_LABELS) as ContestPhase[];

export interface AdminContestFilters {
    q: string;
    phase: ContestPhase | null;
    page: number;
}

export const NO_CONTEST_FILTERS: AdminContestFilters = { q: "", phase: null, page: FIRST_PAGE };

function readPage(value: string | null): number {
    const page = Number(value);
    return Number.isInteger(page) && page >= FIRST_PAGE ? page : FIRST_PAGE;
}

export function readContestFilters(
    searchParams: Pick<URLSearchParams, "get">,
): AdminContestFilters {
    return {
        q: searchParams.get(QUERY_PARAM)?.trim() ?? "",
        phase: CONTEST_PHASES.find((phase) => phase === searchParams.get(PHASE_PARAM)) ?? null,
        page: readPage(searchParams.get(PAGE_PARAM)),
    };
}

export function contestListHref({ q, phase, page }: AdminContestFilters): string {
    const query = new URLSearchParams();
    if (q) {
        query.set(QUERY_PARAM, q);
    }
    if (phase) {
        query.set(PHASE_PARAM, phase);
    }
    if (page > FIRST_PAGE) {
        query.set(PAGE_PARAM, String(page));
    }
    const queryString = query.toString();
    return `${ADMIN_ROUTES.contests}${queryString ? `?${queryString}` : ""}`;
}

export function hasActiveContestFilter({ q, phase }: AdminContestFilters): boolean {
    return Boolean(q || phase);
}
