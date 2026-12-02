package com.sqljudge.problem.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sqljudge.common.error.ErrorCode;
import com.sqljudge.common.exception.BusinessRuleException;
import com.sqljudge.common.exception.NotFoundException;
import com.sqljudge.common.outbox.OutboxWriter;
import com.sqljudge.common.persistence.UuidV7;
import com.sqljudge.problem.dto.response.AnswerCheckResponse;
import com.sqljudge.problem.dto.response.AnswerCheckResponse.TestcaseResult;
import com.sqljudge.problem.dto.response.DialectCheckResult;
import com.sqljudge.problem.entity.AnswerCheck;
import com.sqljudge.problem.entity.AnswerCheckStatus;
import com.sqljudge.problem.entity.AnswerCheckTestcase;
import com.sqljudge.problem.entity.AnswerCheckTestcase.TestcaseCheck;
import com.sqljudge.problem.entity.Dialect;
import com.sqljudge.problem.entity.ExpectedResult;
import com.sqljudge.problem.entity.Problem;
import com.sqljudge.problem.entity.ProblemRevision;
import com.sqljudge.problem.entity.ReferenceSolution;
import com.sqljudge.problem.entity.Testcase;
import com.sqljudge.problem.entity.Verdict;
import com.sqljudge.problem.event.AnswerCheckRequestedEvent;
import com.sqljudge.problem.event.AnswerCheckRequestedEvent.TestcaseJob;
import com.sqljudge.problem.event.AnswerTestcaseCheckedEvent;
import com.sqljudge.problem.event.AnswerTestcaseCheckedEvent.ExpectedTable;
import com.sqljudge.problem.event.StudioTopics;
import com.sqljudge.problem.repository.AnswerCheckRepository;
import java.time.Clock;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnswerCheckService {

    private static final int EVENT_VERSION = 1;
    private static final TypeReference<List<DialectCheckResult>> DIALECTS =
            new TypeReference<>() {};

    private final ProblemAccess problemAccess;
    private final AnswerCheckRepository answerCheckRepository;
    private final OutboxWriter outboxWriter;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    @Transactional
    public AnswerCheckResponse start(UUID problemId) {
        Problem problem = problemAccess.editable(problemId);
        ProblemRevision draft = completeDraftOf(problem);
        AnswerCheck check =
                answerCheckRepository.saveAndFlush(
                        AnswerCheck.pending(problem, draft, AnswerFingerprint.of(problem, draft)));
        outboxWriter.append(
                StudioTopics.ANSWER_CHECK_REQUESTED,
                check.getId().toString(),
                new AnswerCheckRequestedEvent(
                        UuidV7.generate(),
                        clock.instant(),
                        EVENT_VERSION,
                        check.getId(),
                        draft.getDatasetVersion().getId(),
                        draft.getDatasetVersion().getChecksum(),
                        solutionsOf(draft),
                        draft.getTestcases().stream()
                                .map(
                                        testcase ->
                                                new TestcaseJob(
                                                        testcase.getId(),
                                                        testcase.getDatasetVariant().getId()))
                                .toList(),
                        problem.isRequiresOrder(),
                        problem.isCompareColumnNames(),
                        problem.getFloatTolerance(),
                        problem.getTimeLimitMs(),
                        problem.getAllowedStatements(),
                        draft.referenceDialectOrFirst()));
        return AnswerCheckResponse.of(check, true, List.of(), List.of());
    }

    @Transactional(readOnly = true)
    public AnswerCheckResponse get(UUID problemId, UUID checkId) {
        Problem problem = problemAccess.accessible(problemId);
        return responseOf(
                problem,
                answerCheckRepository
                        .findByIdAndProblemId(checkId, problem.getId())
                        .orElseThrow(AnswerCheckService::checkNotFound));
    }

    @Transactional(readOnly = true)
    public AnswerCheckResponse latest(UUID problemId) {
        Problem problem = problemAccess.accessible(problemId);
        return responseOf(
                problem,
                answerCheckRepository
                        .findFirstByProblemIdOrderByCreatedAtDescIdDesc(problem.getId())
                        .orElseThrow(AnswerCheckService::checkNotFound));
    }

    public boolean isAnswerVerified(Problem problem) {
        Optional<String> fingerprint = currentFingerprintOf(problem);
        return fingerprint.isPresent()
                && answerCheckRepository
                        .findFirstByProblemIdOrderByCreatedAtDescIdDesc(problem.getId())
                        .filter(check -> check.verifies(fingerprint.get()))
                        .isPresent();
    }

    @Transactional
    public void record(AnswerTestcaseCheckedEvent event) {
        Optional<AnswerCheck> pending =
                answerCheckRepository
                        .findById(event.checkId())
                        .filter(check -> !check.hasChecked(event.testcaseId()));
        Optional<Testcase> testcase =
                pending.flatMap(check -> testcaseOf(check.getRevision(), event.testcaseId()));
        if (testcase.isEmpty()) {
            log.info(
                    "answer_testcase_check_skipped checkId={} testcaseId={}",
                    event.checkId(),
                    event.testcaseId());
            return;
        }
        if (event.expected() != null) {
            testcase.get().setExpectedResult(expectedResultOf(event.expected()));
        }
        AnswerCheck check = pending.get();
        check.record(testcase.get(), testcaseCheckOf(event, check.getRevision()), clock.instant());
        if (check.getStatus() == AnswerCheckStatus.PASSED) {
            check.getRevision()
                    .setSupportedDialects(
                            EnumSet.copyOf(
                                    supportedDialectsOf(
                                            check.getTestcases().stream()
                                                    .map(this::resultOf)
                                                    .toList())));
        }
    }

    static List<Dialect> supportedDialectsOf(List<TestcaseResult> testcases) {
        if (testcases.isEmpty()) {
            return List.of();
        }
        return Arrays.stream(Dialect.values())
                .filter(
                        dialect ->
                                testcases.stream()
                                        .allMatch(
                                                testcase ->
                                                        testcase.dialects().stream()
                                                                .anyMatch(
                                                                        result ->
                                                                                result.dialect()
                                                                                                == dialect
                                                                                        && result
                                                                                                        .verdict()
                                                                                                == Verdict
                                                                                                        .AC)))
                .toList();
    }

    private AnswerCheckResponse responseOf(Problem problem, AnswerCheck check) {
        boolean isCurrent = currentFingerprintOf(problem).filter(check::checks).isPresent();
        List<TestcaseResult> testcases = check.getTestcases().stream().map(this::resultOf).toList();
        List<Dialect> supported =
                check.getStatus() == AnswerCheckStatus.PASSED
                        ? supportedDialectsOf(testcases)
                        : List.of();
        return AnswerCheckResponse.of(check, isCurrent, testcases, supported);
    }

    private static Optional<String> currentFingerprintOf(Problem problem) {
        ProblemRevision draft = problem.getDraftRevision();
        if (draft.getDatasetVersion() == null
                || draft.getReferenceSolutions().isEmpty()
                || draft.getTestcases().isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(AnswerFingerprint.of(problem, draft));
    }

    private static NotFoundException checkNotFound() {
        return new NotFoundException(
                ErrorCode.ANSWER_CHECK_NOT_FOUND, "Không tìm thấy lần kiểm tra đáp án");
    }

    private static ProblemRevision completeDraftOf(Problem problem) {
        ProblemRevision draft = problem.getDraftRevision();
        if (draft.getDatasetVersion() == null) {
            throw new BusinessRuleException(
                    ErrorCode.PROBLEM_DATASET_MISSING, "Bài chưa chọn database");
        }
        if (draft.getReferenceSolutions().isEmpty() || draft.getTestcases().isEmpty()) {
            throw new BusinessRuleException(
                    ErrorCode.PROBLEM_ANSWER_INCOMPLETE, "Bài chưa có đáp án chuẩn hoặc testcase");
        }
        return draft;
    }

    private static Map<Dialect, String> solutionsOf(ProblemRevision draft) {
        Map<Dialect, String> written = new EnumMap<>(Dialect.class);
        for (ReferenceSolution solution : draft.getReferenceSolutions()) {
            written.put(solution.getDialect(), solution.getCode());
        }
        String reference = written.get(draft.referenceDialectOrFirst());
        Map<Dialect, String> solutions = new EnumMap<>(Dialect.class);
        for (Dialect dialect : Dialect.values()) {
            solutions.put(dialect, written.getOrDefault(dialect, reference));
        }
        return solutions;
    }

    private static Optional<Testcase> testcaseOf(ProblemRevision revision, UUID testcaseId) {
        return revision.getTestcases().stream()
                .filter(testcase -> testcase.getId().equals(testcaseId))
                .findFirst();
    }

    private ExpectedResult expectedResultOf(ExpectedTable expected) {
        String rowsJson = toJson(expected.rows());
        return new ExpectedResult(
                toJson(expected.columns()),
                rowsJson,
                expected.rows().size(),
                DatasetChecksum.sha256(rowsJson));
    }

    private TestcaseCheck testcaseCheckOf(
            AnswerTestcaseCheckedEvent event, ProblemRevision revision) {
        Set<Dialect> written = revision.writtenDialects();
        List<DialectCheckResult> dialects =
                event.dialects().stream()
                        .map(result -> result.withDerived(!written.contains(result.dialect())))
                        .toList();
        List<DialectCheckResult> writtenResults =
                dialects.stream().filter(result -> !result.isDerived()).toList();
        boolean passed =
                event.systemError() == null
                        && event.expected() != null
                        && !writtenResults.isEmpty()
                        && writtenResults.stream()
                                .allMatch(result -> result.verdict() == Verdict.AC);
        return new TestcaseCheck(passed, event.systemError(), toJson(dialects));
    }

    private TestcaseResult resultOf(AnswerCheckTestcase testcase) {
        try {
            return new TestcaseResult(
                    testcase.getTestcaseId(),
                    testcase.getPosition(),
                    testcase.isPublic(),
                    testcase.isPassed(),
                    testcase.getSystemError(),
                    objectMapper.readValue(testcase.getDialectsJson(), DIALECTS));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Stored answer check result is unreadable", exception);
        }
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Cannot serialize answer check data", exception);
        }
    }
}
