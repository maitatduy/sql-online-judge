package com.sqljudge.submission.event;

import java.time.Instant;
import java.util.UUID;

public record WorkerHeartbeatEvent(
        UUID eventId,
        Instant occurredAt,
        int version,
        String workerName,
        int activeJobs,
        int judgedLastHour,
        Double cpuPercent) {}
