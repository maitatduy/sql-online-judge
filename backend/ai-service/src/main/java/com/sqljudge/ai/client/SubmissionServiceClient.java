package com.sqljudge.ai.client;

import java.util.Optional;
import java.util.UUID;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(
        name = "submission-service",
        url = "${sqljudge.submission-service-url}",
        configuration = InternalTokenClientConfig.class,
        fallbackFactory = SubmissionServiceFallbackFactory.class)
public interface SubmissionServiceClient {

    @GetMapping("/internal/submissions/accepted-code")
    Optional<AcceptedCode> acceptedCode(
            @RequestParam("problemId") UUID problemId, @RequestParam("userId") UUID userId);
}
