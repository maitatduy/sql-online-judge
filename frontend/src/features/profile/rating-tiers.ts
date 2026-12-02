import { formatNumber } from "@/lib/format";

const AXIS_STEP = 50;
const AXIS_PADDING = 50;
const NEAR_NEXT_TIER = 100;
const TICK_STEPS = [50, 100, 200, 500, 1000];
const MAX_TICKS = 6;
const MAX_DATE_TICKS = 5;

export interface RatingTier {
    title: string;
    minRating: number;
    maxRating?: number;
}

export const RATING_TIERS: readonly RatingTier[] = [
    { title: "Chuyên viên", minRating: 1400, maxRating: 1599 },
    { title: "Chuyên gia", minRating: 1600 },
];

interface RatedPoint {
    rating: number;
}

export function peakRating(points: readonly RatedPoint[]): number {
    return Math.max(...points.map((point) => point.rating));
}

export function ratingAxisDomain(points: readonly RatedPoint[]): [number, number] {
    const lowest = Math.min(...points.map((point) => point.rating));
    const peak = peakRating(points);
    const nextTier = RATING_TIERS.find(
        (tier) => tier.minRating > peak && tier.minRating - peak < NEAR_NEXT_TIER,
    );
    const top = Math.max(peak, nextTier?.minRating ?? peak);
    return [roundDown(lowest - AXIS_PADDING), roundUp(top + AXIS_PADDING)];
}

export function ratingAxisTicks([min, max]: readonly [number, number]): number[] {
    const step =
        TICK_STEPS.find((candidate) => tickCount(min, max, candidate) <= MAX_TICKS) ??
        TICK_STEPS[TICK_STEPS.length - 1];
    const first = Math.ceil(min / step);
    return Array.from({ length: tickCount(min, max, step) }, (_, index) => (first + index) * step);
}

export function tiersWithin([min, max]: readonly [number, number]): RatingTier[] {
    return RATING_TIERS.filter((tier) => tier.minRating > min && tier.minRating < max);
}

export function dateTickIndices(count: number): number[] {
    if (count <= MAX_DATE_TICKS + 1) {
        return Array.from({ length: count }, (_, index) => index);
    }
    const lastIndex = count - 1;
    return Array.from({ length: MAX_DATE_TICKS }, (_, slot) =>
        Math.round((slot * lastIndex) / (MAX_DATE_TICKS - 1)),
    );
}

function tickCount(min: number, max: number, step: number): number {
    return Math.floor(max / step) - Math.ceil(min / step) + 1;
}

function roundDown(rating: number): number {
    return Math.floor(rating / AXIS_STEP) * AXIS_STEP;
}

function roundUp(rating: number): number {
    return Math.ceil(rating / AXIS_STEP) * AXIS_STEP;
}

export function tierRangeLabel(tier: RatingTier): string {
    return tier.maxRating === undefined
        ? `${tier.title} ≥ ${formatNumber(tier.minRating)}`
        : `${tier.title} ${formatNumber(tier.minRating)}-${formatNumber(tier.maxRating)}`;
}

export function ratingChange(points: readonly RatedPoint[], index: number): number | null {
    return index === 0 ? null : points[index].rating - points[index - 1].rating;
}
