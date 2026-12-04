package com.sqljudge.judge.publisher;

import com.sqljudge.judge.config.JudgeTopics;
import com.sqljudge.judge.job.WorkerActivity;
import com.sun.management.OperatingSystemMXBean;
import java.lang.management.ManagementFactory;
import java.time.Clock;
import java.util.OptionalDouble;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class HeartbeatPublisher {

    private static final Logger log = LoggerFactory.getLogger(HeartbeatPublisher.class);

    private final EventSender sender;
    private final WorkerActivity activity;
    private final Clock clock;
    private final String workerName;

    HeartbeatPublisher(
            EventSender sender,
            WorkerActivity activity,
            Clock clock,
            @Value("${sqljudge.judge.worker-name}") String workerName) {
        this.sender = sender;
        this.activity = activity;
        this.clock = clock;
        this.workerName = workerName;
    }

    @Scheduled(
            fixedDelayString = "${sqljudge.judge.heartbeat-interval}",
            initialDelayString = "${sqljudge.judge.heartbeat-interval}")
    public void publish() {
        try {
            sender.send(
                    JudgeTopics.HEARTBEAT_SENT,
                    workerName,
                    WorkerHeartbeatEvent.of(workerName, activity, cpuLoad(), clock.instant()));
        } catch (IllegalStateException exception) {
            log.warn("heartbeat_publish_failed workerName={}", workerName, exception);
        }
    }

    private static OptionalDouble cpuLoad() {
        if (ManagementFactory.getOperatingSystemMXBean() instanceof OperatingSystemMXBean os) {
            double load = os.getProcessCpuLoad();
            return load < 0 ? OptionalDouble.empty() : OptionalDouble.of(load);
        }
        return OptionalDouble.empty();
    }
}
