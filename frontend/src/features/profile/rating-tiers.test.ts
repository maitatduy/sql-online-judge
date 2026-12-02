import { describe, expect, it } from "vitest";

import {
    dateTickIndices,
    peakRating,
    ratingAxisDomain,
    ratingAxisTicks,
    ratingChange,
    tierRangeLabel,
    tiersWithin,
} from "./rating-tiers";

describe("peakRating", () => {
    it("trả rating cao nhất trong lịch sử", () => {
        expect(peakRating([{ rating: 1320 }, { rating: 1487 }, { rating: 1404 }])).toBe(1487);
    });
});

describe("ratingAxisDomain", () => {
    it("ôm sát dữ liệu, chừa một khoảng nhỏ trên và dưới, làm tròn theo 50", () => {
        expect(ratingAxisDomain([{ rating: 1320 }, { rating: 1487 }])).toEqual([1250, 1550]);
        expect(ratingAxisDomain([{ rating: 1610 }, { rating: 1702 }])).toEqual([1550, 1800]);
    });

    it("vươn tới mốc hạng kế tiếp khi rating đã ở gần mốc đó", () => {
        expect(ratingAxisDomain([{ rating: 1500 }, { rating: 1516 }])).toEqual([1450, 1650]);
    });

    it("một contest vẫn có khoảng trục đủ rộng", () => {
        expect(ratingAxisDomain([{ rating: 1500 }])).toEqual([1450, 1550]);
    });
});

describe("ratingAxisTicks", () => {
    it("chia vạch tròn số, tối đa 6 vạch", () => {
        expect(ratingAxisTicks([1450, 1650])).toEqual([1450, 1500, 1550, 1600, 1650]);
        expect(ratingAxisTicks([1250, 1550])).toEqual([1300, 1400, 1500]);
        expect(ratingAxisTicks([800, 2400])).toEqual([1000, 1500, 2000]);
    });
});

describe("tiersWithin", () => {
    it("chỉ giữ mốc hạng nằm hẳn bên trong khoảng trục", () => {
        expect(tiersWithin([1450, 1650]).map((tier) => tier.minRating)).toEqual([1600]);
        expect(tiersWithin([1250, 1550]).map((tier) => tier.minRating)).toEqual([1400]);
        expect(tiersWithin([1400, 1500])).toEqual([]);
    });
});

describe("dateTickIndices", () => {
    it("ghi ngày cho mọi contest khi ít, rải đều và giữ hai đầu khi nhiều", () => {
        expect(dateTickIndices(1)).toEqual([0]);
        expect(dateTickIndices(3)).toEqual([0, 1, 2]);
        expect(dateTickIndices(12)).toEqual([0, 3, 6, 8, 11]);
    });
});

describe("tierRangeLabel", () => {
    it("ghi khoảng rating bằng gạch nối", () => {
        expect(tierRangeLabel({ title: "Chuyên viên", minRating: 1400, maxRating: 1599 })).toBe(
            "Chuyên viên 1.400-1.599",
        );
    });

    it("ghi ngưỡng dưới khi hạng không có trần", () => {
        expect(tierRangeLabel({ title: "Chuyên gia", minRating: 1600 })).toBe("Chuyên gia ≥ 1.600");
    });
});

describe("ratingChange", () => {
    const points = [{ rating: 1320 }, { rating: 1352 }, { rating: 1338 }];

    it("tính mức tăng so với contest liền trước", () => {
        expect(ratingChange(points, 1)).toBe(32);
    });

    it("tính mức giảm thành số âm", () => {
        expect(ratingChange(points, 2)).toBe(-14);
    });

    it("contest đầu tiên không có mức thay đổi", () => {
        expect(ratingChange(points, 0)).toBeNull();
    });
});
