package com.sqljudge.judge.job;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Deque;
import java.util.concurrent.ConcurrentLinkedDeque;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

@Component
public class WorkerActivity {

    private static final Duration WINDOW = Duration.ofHours(1);

    private final Clock clock;
    private final AtomicInteger activeJobs = new AtomicInteger();
    private final Deque<Instant> completions = new ConcurrentLinkedDeque<>();

    public WorkerActivity(Clock clock) {
        this.clock = clock;
    }

    public void started() {
        activeJobs.incrementAndGet();
    }

    public void finished() {
        activeJobs.decrementAndGet();
        completions.addLast(clock.instant());
        dropOlderThanWindow();
    }

    public int activeJobs() {
        return activeJobs.get();
    }

    public int judgedLastHour() {
        dropOlderThanWindow();
        return completions.size();
    }

    private void dropOlderThanWindow() {
        Instant windowStart = clock.instant().minus(WINDOW);
        while (true) {
            Instant oldest = completions.peekFirst();
            if (oldest == null || !oldest.isBefore(windowStart)) {
                return;
            }
            completions.pollFirst();
        }
    }
}
