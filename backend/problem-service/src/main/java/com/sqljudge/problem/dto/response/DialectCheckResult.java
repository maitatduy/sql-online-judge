package com.sqljudge.problem.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.sqljudge.problem.entity.Dialect;
import com.sqljudge.problem.entity.MismatchReason;
import com.sqljudge.problem.entity.Verdict;

public record DialectCheckResult(
        Dialect dialect,
        Verdict verdict,
        MismatchReason mismatch,
        String message,
        long runtimeMs,
        int rowCount,
        @JsonProperty("isDerived") boolean isDerived) {

    public DialectCheckResult withDerived(boolean derived) {
        return new DialectCheckResult(
                dialect, verdict, mismatch, message, runtimeMs, rowCount, derived);
    }
}
