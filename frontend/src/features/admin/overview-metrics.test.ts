import { describe, expect, it } from "vitest";

import { metricOf, queueSummaryOf, verdictSharesOf } from "./overview-metrics";

describe("metricOf", () => {
    it("tính phần trăm thay đổi so với kỳ trước, làm tròn", () => {
        expect(metricOf(1200, 1000, "so với hôm qua")).toEqual({
            value: 1200,
            changePercent: 20,
            changeNote: "so với hôm qua",
        });
        expect(metricOf(2, 3, "so với hôm qua").changePercent).toBe(-33);
    });

    it("giá trị hiển thị có thể khác số dùng để so sánh", () => {
        expect(metricOf(6, 5, "người mới so với tuần trước", 48260).value).toBe(48260);
    });

    it("kỳ trước bằng 0 thì tăng 100%, cả hai bằng 0 thì không đổi", () => {
        expect(metricOf(5, 0, "so với hôm qua").changePercent).toBe(100);
        expect(metricOf(0, 0, "so với hôm qua").changePercent).toBe(0);
    });
});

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
