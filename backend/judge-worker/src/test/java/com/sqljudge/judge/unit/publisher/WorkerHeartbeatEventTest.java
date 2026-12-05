package com.sqljudge.judge.unit.publisher;

import static org.assertj.core.api.Assertions.assertThat;

import com.sqljudge.judge.job.WorkerActivity;
import com.sqljudge.judge.publisher.WorkerHeartbeatEvent;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.OptionalDouble;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class WorkerHeartbeatEventTest {

    private static final Instant NOW = Instant.parse("2026-12-03T08:00:00Z");

    @Test
    @DisplayName("Heartbeat mang tên worker, số job đang chấm, số bài chấm trong giờ và CPU")
    void of_capturesWorkerActivity() {
        WorkerActivity activity = new WorkerActivity(Clock.fixed(NOW, ZoneOffset.UTC));
        activity.started();
        activity.started();
        activity.finished();

        WorkerHeartbeatEvent event =
                WorkerHeartbeatEvent.of("judge-worker-1", activity, OptionalDouble.of(0.375), NOW);

        assertThat(event.eventId()).isNotNull();
        assertThat(event.occurredAt()).isEqualTo(NOW);
        assertThat(event.version()).isEqualTo(1);
        assertThat(event.workerName()).isEqualTo("judge-worker-1");
        assertThat(event.activeJobs()).isEqualTo(1);
        assertThat(event.judgedLastHour()).isEqualTo(1);
        assertThat(event.cpuPercent()).isEqualTo(37.5);
    }

    @Test
    @DisplayName("Không đo được CPU thì để trống")
    void of_unknownCpu_leavesItEmpty() {
        WorkerActivity activity = new WorkerActivity(Clock.fixed(NOW, ZoneOffset.UTC));

        WorkerHeartbeatEvent event =
                WorkerHeartbeatEvent.of("judge-worker-1", activity, OptionalDouble.empty(), NOW);

        assertThat(event.cpuPercent()).isNull();
    }
}
