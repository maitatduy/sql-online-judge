package com.sqljudge.ai.dto.response;

import java.util.List;

public record AdminConversationDetailResponse(
        ConversationSummaryResponse conversation, List<AdminMessageResponse> messages) {

    public AdminConversationDetailResponse {
        messages = List.copyOf(messages);
    }
}
