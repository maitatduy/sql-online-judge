package com.sqljudge.problem.dto.response;

import com.sqljudge.problem.entity.AnswerCheck;
import com.sqljudge.problem.entity.AnswerCheckStatus;
import com.sqljudge.problem.entity.Dialect;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AnswerCheckResponse(
        UUID id,
        AnswerCheckStatus status,
        int testcaseCount,
        int checkedCount,
        boolean isCurrent,
        Instant createdAt,
        Instant completedAt,
        List<TestcaseResult> testcases,
        List<Dialect> supportedDialects) {

    public record TestcaseResult(
            UUID testcaseId,
            int position,
            boolean isPublic,
            boolean isPassed,
            String systemError,
            List<DialectCheckResult> dialects) {}

    public static AnswerCheckResponse of(
            AnswerCheck check,
            boolean isCurrent,
            List<TestcaseResult> testcases,
            List<Dialect> supportedDialects) {
        return new AnswerCheckResponse(
                check.getId(),
                check.getStatus(),
                check.getTestcaseCount(),
                testcases.size(),
                isCurrent,
                check.getCreatedAt(),
                check.getCompletedAt(),
                testcases,
                supportedDialects);
    }
}
