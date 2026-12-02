package com.sqljudge.judge.job;

import com.sqljudge.judge.compare.CompareOptions;
import com.sqljudge.judge.guard.StatementType;
import com.sqljudge.judge.sandbox.Dialect;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

public record AnswerCheckRequest(
        UUID checkId,
        UUID datasetVersionId,
        String datasetChecksum,
        Map<Dialect, String> solutions,
        List<AnswerCheckTestcase> testcases,
        CompareOptions compareOptions,
        int timeLimitMs,
        Set<StatementType> allowedStatements,
        Dialect referenceDialect) {

    public AnswerCheckRequest {
        if (solutions.isEmpty()) {
            throw new IllegalArgumentException("Answer check needs at least one solution");
        }
        solutions = new EnumMap<>(solutions);
        if (referenceDialect == null) {
            referenceDialect = solutions.keySet().iterator().next();
        }
        if (!solutions.containsKey(referenceDialect)) {
            throw new IllegalArgumentException("Reference dialect needs a solution");
        }
        testcases = List.copyOf(testcases);
        allowedStatements = Set.copyOf(allowedStatements);
    }

    public List<Map.Entry<Dialect, String>> solutionsReferenceFirst() {
        List<Map.Entry<Dialect, String>> ordered = new ArrayList<>();
        ordered.add(Map.entry(referenceDialect, solutions.get(referenceDialect)));
        solutions.forEach(
                (dialect, sql) -> {
                    if (dialect != referenceDialect) {
                        ordered.add(Map.entry(dialect, sql));
                    }
                });
        return ordered;
    }
}
