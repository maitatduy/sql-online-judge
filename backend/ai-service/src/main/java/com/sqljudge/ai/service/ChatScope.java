package com.sqljudge.ai.service;

import com.sqljudge.ai.client.CatalogProblem;
import java.util.List;

record ChatScope(String systemPrompt, boolean hasUnsolvedProblem, List<CatalogProblem> catalog) {

    boolean isSolutionRevealedBy(String reply) {
        return SolutionGuard.revealsSolution(reply)
                && (hasUnsolvedProblem
                        || ProblemMentions.in(reply, catalog).stream()
                                .anyMatch(problem -> !problem.isSolved()));
    }
}
