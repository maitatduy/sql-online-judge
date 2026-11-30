package com.sqljudge.problem.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.sqljudge.problem.entity.Difficulty;
import java.util.List;
import java.util.UUID;

public record InternalCatalogProblemResponse(
        UUID problemId,
        int number,
        String slug,
        String title,
        Difficulty difficulty,
        List<String> topics,
        @JsonProperty("isSolved") boolean isSolved) {

    public InternalCatalogProblemResponse {
        topics = List.copyOf(topics);
    }
}
