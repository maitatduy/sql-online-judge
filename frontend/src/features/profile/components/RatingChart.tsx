"use client";

import { Area, AreaChart, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";

import { formatDateKey, vietnamDateKey } from "@/lib/activity-calendar";
import { formatNumber } from "@/lib/format";

import {
    dateTickIndices,
    ratingAxisDomain,
    ratingAxisTicks,
    ratingChange,
    tierRangeLabel,
    tiersWithin,
} from "../rating-tiers";
import type { RatingPoint } from "../types";
import { RatingTooltip } from "./RatingTooltip";

const RATING_CHART_HEIGHT_PX = 220;

const DAY_MONTH_LENGTH = "dd/MM".length;
const AXIS_FONT_SIZE_PX = 12;
const Y_AXIS_WIDTH_PX = 44;
const X_PADDING_IN_STEPS = 0.4;
const LINE_COLOR = "var(--chart-1)";
const GUIDE_COLOR = "var(--text-muted)";
const GRID_COLOR = "var(--line)";
const SURFACE_COLOR = "var(--card)";
const TEXT_COLOR = "var(--text)";
const POINT_RADIUS = 4;
const LATEST_POINT_RADIUS = 5;
const END_LABEL_OFFSET_PX = 12;

interface RatingChartProps {
    points: RatingPoint[];
    onActivePointChange: (pointIndex: number | null) => void;
}

interface RatingDotProps {
    cx?: number;
    cy?: number;
    index?: number;
}

interface RatingTooltipContentProps {
    active?: boolean;
    payload?: ReadonlyArray<{ payload?: { index?: number } }>;
}

function dayMonthOf(point: RatingPoint): string {
    return formatDateKey(vietnamDateKey(new Date(point.finishedAt))).slice(0, DAY_MONTH_LENGTH);
}

export function RatingChart({ points, onActivePointChange }: RatingChartProps) {
    const lastIndex = points.length - 1;
    const domain = ratingAxisDomain(points);

    function renderDot({ cx = 0, cy = 0, index = 0 }: RatingDotProps) {
        const isLatest = index === lastIndex;
        return (
            <g key={index}>
                <circle
                    cx={cx}
                    cy={cy}
                    r={isLatest ? LATEST_POINT_RADIUS : POINT_RADIUS}
                    fill={LINE_COLOR}
                    stroke={SURFACE_COLOR}
                    strokeWidth={2}
                />
                {isLatest ? (
                    <text
                        x={cx}
                        y={cy - END_LABEL_OFFSET_PX}
                        textAnchor="middle"
                        fontSize={AXIS_FONT_SIZE_PX}
                        fontWeight={700}
                        fill={TEXT_COLOR}
                    >
                        {formatNumber(points[index].rating)}
                    </text>
                ) : null}
            </g>
        );
    }

    function renderTooltip({ active, payload }: RatingTooltipContentProps) {
        const index = payload?.[0]?.payload?.index;
        if (!active || index === undefined) {
            return null;
        }
        return <RatingTooltip point={points[index]} change={ratingChange(points, index)} />;
    }

    return (
        <AreaChart
            responsive
            accessibilityLayer={false}
            data={points.map((point, index) => ({ ...point, index }))}
            margin={{ top: 24, right: 24, bottom: 0, left: 0 }}
            style={{ width: "100%", height: RATING_CHART_HEIGHT_PX }}
            onMouseMove={({ activeTooltipIndex }) =>
                onActivePointChange(
                    activeTooltipIndex === null || activeTooltipIndex === undefined
                        ? null
                        : Number(activeTooltipIndex),
                )
            }
            onMouseLeave={() => onActivePointChange(null)}
        >
            <CartesianGrid vertical={false} stroke={GRID_COLOR} />
            <XAxis
                dataKey="index"
                type="number"
                domain={[-X_PADDING_IN_STEPS, lastIndex + X_PADDING_IN_STEPS]}
                height={28}
                axisLine={false}
                tickLine={false}
                ticks={dateTickIndices(points.length)}
                interval={0}
                tickFormatter={(pointIndex: number) => dayMonthOf(points[pointIndex])}
                tick={{ fontSize: AXIS_FONT_SIZE_PX, fill: GUIDE_COLOR }}
            />
            <YAxis
                domain={domain}
                ticks={ratingAxisTicks(domain)}
                width={Y_AXIS_WIDTH_PX}
                axisLine={false}
                tickLine={false}
                tickFormatter={(rating: number) => formatNumber(rating)}
                tick={{ fontSize: AXIS_FONT_SIZE_PX, fill: GUIDE_COLOR }}
            />
            {tiersWithin(domain).map((tier) => (
                <ReferenceLine
                    key={tier.title}
                    y={tier.minRating}
                    stroke={GUIDE_COLOR}
                    strokeOpacity={0.6}
                    label={{
                        value: tierRangeLabel(tier),
                        position: "insideBottomLeft",
                        fontSize: AXIS_FONT_SIZE_PX,
                        fill: GUIDE_COLOR,
                    }}
                />
            ))}
            <Tooltip
                content={renderTooltip}
                cursor={{ stroke: GUIDE_COLOR, strokeOpacity: 0.5 }}
                isAnimationActive={false}
            />
            <Area
                type="linear"
                dataKey="rating"
                baseValue={domain[0]}
                stroke={LINE_COLOR}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                fill={LINE_COLOR}
                fillOpacity={0.1}
                isAnimationActive={false}
                dot={renderDot}
                activeDot={{
                    r: LATEST_POINT_RADIUS + 1,
                    fill: LINE_COLOR,
                    stroke: SURFACE_COLOR,
                    strokeWidth: 2,
                }}
            />
        </AreaChart>
    );
}
