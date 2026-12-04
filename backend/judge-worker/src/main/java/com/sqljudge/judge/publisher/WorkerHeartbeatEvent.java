package com.sqljudge.judge.publisher;

import com.sqljudge.judge.job.WorkerActivity;
import java.time.Instant;
import java.util.OptionalDouble;
import java.util.UUID;

public record WorkerHeartbeatEvent(
        UUID eventId,
        Instant occurredAt,
        int version,
        String workerName,
        int activeJobs,
        int judgedLastHour,
        Double cpuPercent) {

    private static final int VERSION = 1;
    private static final double PERCENT = 100.0;

    public static WorkerHeartbeatEvent of(
            String workerName, WorkerActivity activity, OptionalDouble cpuLoad, Instant now) {
        return new WorkerHeartbeatEvent(
                UUID.randomUUID(),
                now,
                VERSION,
                workerName,
                activity.activeJobs(),
                activity.judgedLastHour(),
                cpuLoad.isPresent() ? cpuLoad.getAsDouble() * PERCENT : null);
    }
}
