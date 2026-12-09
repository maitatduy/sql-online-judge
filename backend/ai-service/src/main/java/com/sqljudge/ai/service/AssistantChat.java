package com.sqljudge.ai.service;

import com.sqljudge.ai.client.ProblemContext;
import com.sqljudge.ai.client.ProblemServiceClient;
import com.sqljudge.ai.dto.request.SendMessageRequest;
import com.sqljudge.ai.dto.response.ConversationSummaryResponse;
import com.sqljudge.ai.dto.response.MessageExchangeResponse;
import com.sqljudge.ai.entity.AiConversation.ProblemRef;
import com.sqljudge.ai.entity.AssistantAnswer;
import com.sqljudge.ai.entity.BlockReason;
import com.sqljudge.ai.entity.MessageRole;
import com.sqljudge.ai.service.ConversationStore.ConversationSnapshot;
import com.sqljudge.ai.service.ConversationStore.Exchange;
import com.sqljudge.common.security.SecurityUtils;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AssistantChat {

    private static final String REFUSED_REPLY =
            "Mình không thể hỗ trợ yêu cầu này. Bạn thử hỏi về SQL theo cách khác nhé.";

    private static final String OFF_TOPIC_REPLY =
            "Mình chỉ hỗ trợ lý thuyết SQL và các bài tập trên SQL Judge. Bạn hãy hỏi về một khái"
                    + " niệm SQL hoặc một bài tập cụ thể nhé.";

    private final ConversationStore conversationStore;
    private final AiQuotaService quotaService;
    private final AssistantModel assistantModel;
    private final ProblemServiceClient problemServiceClient;
    private final ChatScopeResolver chatScopeResolver;
    private final ContestLock contestLock;

    public ConversationSummaryResponse start(UUID problemId) {
        UUID userId = SecurityUtils.requireCurrentUser().id();
        contestLock.ensureNotInRatedContest(userId);
        ProblemRef problem = null;
        if (problemId != null) {
            ProblemContext context = problemServiceClient.assistantContext(problemId, userId);
            problem = new ProblemRef(context.problemId(), context.slug(), context.title());
        }
        return conversationStore.start(userId, problem);
    }

    public MessageExchangeResponse send(UUID conversationId, SendMessageRequest request) {
        UUID userId = SecurityUtils.requireCurrentUser().id();
        contestLock.ensureNotInRatedContest(userId);
        ConversationSnapshot snapshot = conversationStore.snapshot(conversationId, userId);
        String question = AssistantPrompts.userTurn(request.content(), request.code());
        ChatScope scope = chatScopeResolver.resolve(snapshot, userId, question);
        quotaService.consume(userId);
        AssistantReply reply = askModel(userId, snapshot, scope, question);
        BlockReason blockReason = blockReasonOf(reply, scope);
        Exchange exchange =
                conversationStore.append(
                        conversationId, userId, question, answerOf(reply, blockReason));
        log.info(
                "ai_message_answered conversationId={} blockReason={}",
                conversationId,
                blockReason);
        return new MessageExchangeResponse(
                exchange.question(), exchange.answer(), quotaService.usage(userId));
    }

    private static BlockReason blockReasonOf(AssistantReply reply, ChatScope scope) {
        if (reply.isRefused()) {
            return BlockReason.MODEL_REFUSAL;
        }
        return scope.isSolutionRevealedBy(reply.text()) ? BlockReason.SOLUTION_REVEAL : null;
    }

    private static AssistantAnswer answerOf(AssistantReply reply, BlockReason blockReason) {
        if (blockReason == BlockReason.MODEL_REFUSAL) {
            return AssistantAnswer.blocked(REFUSED_REPLY, blockReason, reply.text());
        }
        if (blockReason == BlockReason.SOLUTION_REVEAL) {
            return AssistantAnswer.blocked(SolutionGuard.BLOCKED_REPLY, blockReason, reply.text());
        }
        return AssistantAnswer.shown(
                reply.text().contains(AssistantPrompts.OFF_TOPIC_MARKER)
                        ? OFF_TOPIC_REPLY
                        : ReplyFormatter.format(reply.text()));
    }

    private AssistantReply askModel(
            UUID userId, ConversationSnapshot snapshot, ChatScope scope, String question) {
        List<ChatTurn> turns = new ArrayList<>(snapshot.history());
        turns.add(new ChatTurn(MessageRole.USER, question));
        try {
            return assistantModel.reply(scope.systemPrompt(), turns);
        } catch (RuntimeException error) {
            quotaService.refund(userId);
            throw error;
        }
    }
}
