package com.sqljudge.problem.service;

import com.sqljudge.problem.dto.response.InternalCatalogProblemResponse;
import com.sqljudge.problem.entity.ProblemProgressStatus;
import com.sqljudge.problem.entity.ProblemStatus;
import com.sqljudge.problem.entity.ProblemVisibility;
import com.sqljudge.problem.repository.ProblemRepository;
import com.sqljudge.problem.repository.ProblemSummaryRow;
import com.sqljudge.problem.repository.ProblemTagRow;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InternalAssistantCatalogService {

    private static final int MAX_PROBLEMS = 500;

    private final ProblemRepository problemRepository;

    @Transactional(readOnly = true)
    public List<InternalCatalogProblemResponse> catalog(UUID userId) {
        List<ProblemSummaryRow> problems =
                problemRepository
                        .findListed(
                                ProblemStatus.PUBLISHED,
                                ProblemVisibility.PUBLIC,
                                userId,
                                null,
                                null,
                                null,
                                null,
                                false,
                                null,
                                PageRequest.of(0, MAX_PROBLEMS))
                        .getContent();
        Map<UUID, List<String>> topics =
                problemRepository
                        .findTagsOf(problems.stream().map(ProblemSummaryRow::id).toList())
                        .stream()
                        .collect(
                                Collectors.groupingBy(
                                        ProblemTagRow::problemId,
                                        Collectors.mapping(
                                                ProblemTagRow::name, Collectors.toList())));
        return problems.stream()
                .map(
                        problem ->
                                new InternalCatalogProblemResponse(
                                        problem.id(),
                                        problem.number(),
                                        problem.slug(),
                                        problem.title(),
                                        problem.difficulty(),
                                        topics.getOrDefault(problem.id(), List.of()),
                                        problem.progress() == ProblemProgressStatus.SOLVED))
                .toList();
    }
}
