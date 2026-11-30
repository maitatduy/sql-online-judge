package com.sqljudge.ai.service;

import com.sqljudge.ai.client.AcceptedCode;
import com.sqljudge.ai.client.CatalogProblem;
import com.sqljudge.ai.client.ProblemContext;
import com.sqljudge.ai.client.ProblemServiceClient;
import com.sqljudge.ai.client.SubmissionServiceClient;
import com.sqljudge.ai.entity.MessageRole;
import com.sqljudge.ai.service.ConversationStore.ConversationSnapshot;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
class ChatScopeResolver {

    private static final int MAX_DETAILED_PROBLEMS = 3;

    private final ProblemServiceClient problemServiceClient;
    private final SubmissionServiceClient submissionServiceClient;

    ChatScope resolve(ConversationSnapshot snapshot, UUID userId, String question) {
        return snapshot.problemId() == null
                ? generalScope(snapshot.history(), userId, question)
                : problemScope(snapshot.problemId(), userId);
    }

    private ChatScope problemScope(UUID problemId, UUID userId) {
        ProblemBrief brief = briefOf(problemId, userId);
        return new ChatScope(
                AssistantPrompts.problemPrompt(brief), !brief.problem().isSolved(), List.of());
    }

    private ProblemBrief briefOf(UUID problemId, UUID userId) {
        ProblemContext problem = problemServiceClient.assistantContext(problemId, userId);
        List<AcceptedCode> acceptedCodes =
                problem.isSolved()
                        ? submissionServiceClient.acceptedCode(problemId, userId).stream().toList()
                        : List.of();
        return new ProblemBrief(problem, acceptedCodes);
    }

    private ChatScope generalScope(List<ChatTurn> history, UUID userId, String question) {
        List<CatalogProblem> catalog = problemServiceClient.assistantCatalog(userId);
        Set<CatalogProblem> discussed = discussedProblems(history, question, catalog);
        List<ProblemBrief> briefs =
                discussed.stream()
                        .limit(MAX_DETAILED_PROBLEMS)
                        .map(problem -> briefOf(problem.problemId(), userId))
                        .toList();
        return new ChatScope(
                AssistantPrompts.generalPrompt(catalog, briefs),
                discussed.stream().anyMatch(problem -> !problem.isSolved()),
                catalog);
    }

    private static Set<CatalogProblem> discussedProblems(
            List<ChatTurn> history, String question, List<CatalogProblem> catalog) {
        Set<CatalogProblem> discussed = new LinkedHashSet<>(ProblemMentions.in(question, catalog));
        for (int index = history.size() - 1; index >= 0; index--) {
            ChatTurn turn = history.get(index);
            List<CatalogProblem> mentioned = ProblemMentions.in(turn.content(), catalog);
            if (turn.role() == MessageRole.USER || mentioned.size() <= MAX_DETAILED_PROBLEMS) {
                discussed.addAll(mentioned);
            }
        }
        return discussed;
    }
}
