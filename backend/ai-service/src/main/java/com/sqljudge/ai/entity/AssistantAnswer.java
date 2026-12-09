package com.sqljudge.ai.entity;

public record AssistantAnswer(String content, BlockReason blockReason, String blockedContent) {

    public static AssistantAnswer shown(String content) {
        return new AssistantAnswer(content, null, null);
    }

    public static AssistantAnswer blocked(
            String replacement, BlockReason blockReason, String originalReply) {
        return new AssistantAnswer(
                replacement, blockReason, originalReply.isBlank() ? null : originalReply);
    }
}
