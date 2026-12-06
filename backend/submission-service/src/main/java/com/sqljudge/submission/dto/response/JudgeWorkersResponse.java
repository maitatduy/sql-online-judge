package com.sqljudge.submission.dto.response;

import java.time.Instant;
import java.util.List;

public record JudgeWorkersResponse(List<Worker> items) {

    public JudgeWorkersResponse {
        items = List.copyOf(items);
    }

    public record Worker(
            String name,
            JudgeWorkerStatus status,
            int activeJobs,
            int judgedLastHour,
            Double cpuPercent,
            Instant lastSeenAt) {}
}
