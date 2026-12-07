import { describe, expect, it } from "vitest";

import { countActiveWorkers, cpuLevel } from "./worker-status";

describe("cpuLevel", () => {
    it.each([
        [0, "normal"],
        [59, "normal"],
        [60, "high"],
        [84, "high"],
        [85, "critical"],
        [100, "critical"],
    ] as const)("CPU %i%% ở mức %s", (cpuPercent, level) => {
        expect(cpuLevel(cpuPercent)).toBe(level);
    });
});

describe("countActiveWorkers", () => {
    it("tính worker online và đang bận là đang hoạt động", () => {
        expect(countActiveWorkers(["ONLINE", "BUSY", "DISCONNECTED"])).toBe(2);
    });
});
