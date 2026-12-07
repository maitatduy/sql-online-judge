import { describe, expect, it } from "vitest";

import { queueSummaryOf, verdictSharesOf } from "./overview-metrics";

describe("queueSummaryOf", () => {
    const queue = {
        waiting: 120,
        judging: 26,
        stuck: 0,
        systemErrorsLastDay: 0,
        judgedLastHour: 900,
        stuckAfterMinutes: 2,
        averageWaitMs: 3800,
    };

    it("gộp bài chờ và đang chấm, cảnh báo khi có bài bị kẹt", () => {
        expect(queueSummaryOf(queue)).toEqual({
            size: 146,
            averageWaitMs: 3800,
            isDegraded: false,
        });
        expect(queueSummaryOf({ ...queue, stuck: 3 }).isDegraded).toBe(true);
    });
});

describe("verdictSharesOf", () => {
    it("tính phần trăm của từng verdict trên tổng", () => {
        expect(
            verdictSharesOf([
                { verdict: "AC", count: 3 },
                { verdict: "WA", count: 1 },
            ]),
        ).toEqual([
            { verdict: "AC", count: 3, percent: 75 },
            { verdict: "WA", count: 1, percent: 25 },
        ]);
    });

    it("chưa có bài thì danh sách rỗng", () => {
        expect(verdictSharesOf([])).toEqual([]);
    });
});
