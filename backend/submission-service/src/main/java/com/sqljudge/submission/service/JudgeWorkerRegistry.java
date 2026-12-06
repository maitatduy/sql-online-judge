package com.sqljudge.submission.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sqljudge.submission.dto.response.JudgeWorkerStatus;
import com.sqljudge.submission.dto.response.JudgeWorkersResponse;
import com.sqljudge.submission.dto.response.JudgeWorkersResponse.Worker;
import com.sqljudge.submission.event.WorkerHeartbeatEvent;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.Cursor;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class JudgeWorkerRegistry {

    private static final String KEY_PREFIX = "sqljudge:submission:judge-worker:";
    private static final Duration KEEP_FOR = Duration.ofMinutes(10);
    private static final Duration ONLINE_WITHIN = Duration.ofSeconds(30);
    private static final long SCAN_BATCH = 100;

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    public void record(WorkerHeartbeatEvent heartbeat) {
        WorkerSnapshot snapshot =
                new WorkerSnapshot(
                        heartbeat.workerName(),
                        heartbeat.activeJobs(),
                        heartbeat.judgedLastHour(),
                        heartbeat.cpuPercent(),
                        clock.instant());
        try {
            redisTemplate
                    .opsForValue()
                    .set(
                            KEY_PREFIX + heartbeat.workerName(),
                            objectMapper.writeValueAsString(snapshot),
                            KEEP_FOR);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Cannot store worker heartbeat", exception);
        }
    }

    public JudgeWorkersResponse workers() {
        List<String> keys = workerKeys();
        if (keys.isEmpty()) {
            return new JudgeWorkersResponse(List.of());
        }
        Instant onlineSince = clock.instant().minus(ONLINE_WITHIN);
        return new JudgeWorkersResponse(
                redisTemplate.opsForValue().multiGet(keys).stream()
                        .filter(Objects::nonNull)
                        .map(this::snapshotOf)
                        .filter(Objects::nonNull)
                        .map(snapshot -> workerOf(snapshot, onlineSince))
                        .sorted(Comparator.comparing(Worker::name))
                        .toList());
    }

    private List<String> workerKeys() {
        ScanOptions options =
                ScanOptions.scanOptions().match(KEY_PREFIX + "*").count(SCAN_BATCH).build();
        try (Cursor<String> cursor = redisTemplate.scan(options)) {
            return cursor.stream().toList();
        }
    }

    private WorkerSnapshot snapshotOf(String json) {
        try {
            return objectMapper.readValue(json, WorkerSnapshot.class);
        } catch (JsonProcessingException exception) {
            log.warn("worker_heartbeat_unreadable", exception);
            return null;
        }
    }

    private static Worker workerOf(WorkerSnapshot snapshot, Instant onlineSince) {
        return new Worker(
                snapshot.name(),
                statusOf(snapshot, onlineSince),
                snapshot.activeJobs(),
                snapshot.judgedLastHour(),
                snapshot.cpuPercent(),
                snapshot.lastSeenAt());
    }

    private static JudgeWorkerStatus statusOf(WorkerSnapshot snapshot, Instant onlineSince) {
        if (snapshot.lastSeenAt().isBefore(onlineSince)) {
            return JudgeWorkerStatus.DISCONNECTED;
        }
        return snapshot.activeJobs() > 0 ? JudgeWorkerStatus.BUSY : JudgeWorkerStatus.ONLINE;
    }
}
