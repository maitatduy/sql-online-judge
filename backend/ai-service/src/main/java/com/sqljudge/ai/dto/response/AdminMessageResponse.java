package com.sqljudge.ai.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.sqljudge.ai.entity.AiMessage;
import com.sqljudge.ai.entity.MessageRole;
import java.time.Instant;
import java.util.UUID;

public record AdminMessageResponse(
        UUID id,
        MessageRole role,
        String content,
        @JsonProperty("isBlocked") boolean isBlocked,
        String blockedContent,
        Instant createdAt) {

    public static AdminMessageResponse from(AiMessage message) {
        return new AdminMessageResponse(
                message.getId(),
                message.getRole(),
                message.getContent(),
                message.isBlocked(),
                message.getBlockedContent(),
                message.getCreatedAt());
    }
}
