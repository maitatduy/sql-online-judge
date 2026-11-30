package com.sqljudge.ai.client;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.UUID;

public record CatalogProblem(
        UUID problemId,
        int number,
        String slug,
        String title,
        String difficulty,
        List<String> topics,
        @JsonProperty("isSolved") boolean isSolved) {}
