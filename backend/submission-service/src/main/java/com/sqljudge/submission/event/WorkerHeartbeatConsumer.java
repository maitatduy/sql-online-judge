package com.sqljudge.submission.event;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sqljudge.submission.service.JudgeWorkerRegistry;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class WorkerHeartbeatConsumer {

    private final ObjectMapper objectMapper;
    private final JudgeWorkerRegistry registry;

    @KafkaListener(topics = SubmissionTopics.HEARTBEAT_SENT)
    void onHeartbeat(String payload) throws JsonProcessingException {
        registry.record(objectMapper.readValue(payload, WorkerHeartbeatEvent.class));
    }
}
