package com.sqljudge.submission.service;

import java.time.Instant;

public record WorkerSnapshot(
        String name, int activeJobs, int judgedLastHour, Double cpuPercent, Instant lastSeenAt) {}
