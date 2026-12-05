package com.sqljudge.judge.unit.job;

import static org.assertj.core.api.Assertions.assertThat;

import com.sqljudge.judge.job.WorkerActivity;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class WorkerActivityTest {

    private static final Instant START = Instant.parse("2026-12-03T08:00:00Z");

    private final SteppingClock clock = new SteppingClock(START);
    private final WorkerActivity activity = new WorkerActivity(clock);

    @Test
    @DisplayName("Đếm job đang chấm: bắt đầu thì tăng, xong thì giảm")
    void activeJobs_followStartAndFinish() {
        activity.started();
        activity.started();
        activity.finished();

        assertThat(activity.activeJobs()).isEqualTo(1);
    }

    @Test
    @DisplayName("Số bài chấm trong giờ qua chỉ tính bài xong trong 60 phút gần nhất")
    void judgedLastHour_countsOnlyRecentCompletions() {
        activity.started();
        activity.finished();
        clock.advance(Duration.ofMinutes(90));
        activity.started();
        activity.finished();
        activity.started();
        activity.finished();

        assertThat(activity.judgedLastHour()).isEqualTo(2);
    }

    private static final class SteppingClock extends Clock {

        private Instant now;

        SteppingClock(Instant now) {
            this.now = now;
        }

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }
}
