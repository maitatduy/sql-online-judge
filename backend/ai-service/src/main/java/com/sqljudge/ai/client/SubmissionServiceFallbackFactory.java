package com.sqljudge.ai.client;

import java.util.Optional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
class SubmissionServiceFallbackFactory implements FallbackFactory<SubmissionServiceClient> {

    @Override
    public SubmissionServiceClient create(Throwable cause) {
        return (problemId, userId) -> {
            log.warn("accepted_code_call_failed problemId={}", problemId, cause);
            return Optional.empty();
        };
    }
}
