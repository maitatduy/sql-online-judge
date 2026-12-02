package com.sqljudge.problem.service;

import com.sqljudge.common.error.ErrorCode;
import com.sqljudge.common.exception.BusinessRuleException;
import com.sqljudge.problem.dto.response.StudioProblemResponse;
import com.sqljudge.problem.entity.Problem;
import com.sqljudge.problem.repository.ProblemRepository;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class StudioRevisionService {

    private final ProblemAccess problemAccess;
    private final ProblemRepository problemRepository;

    @Transactional
    public StudioProblemResponse start(UUID problemId) {
        Problem problem = problemAccess.accessible(problemId);
        if (!problem.isPublished()) {
            throw new BusinessRuleException(
                    ErrorCode.PROBLEM_LOCKED, "Chỉ mở bản sửa cho bài đã xuất bản");
        }
        if (problem.getRevisionStatus() != null) {
            return StudioProblemResponse.from(problem);
        }
        problem.startRevision();
        Problem revised = problemRepository.saveAndFlush(problem);
        log.info("problem_revision_started problemId={}", revised.getId());
        return StudioProblemResponse.from(revised);
    }

    @Transactional
    public void discard(UUID problemId) {
        Problem problem = problemAccess.accessible(problemId);
        if (!problem.isRevisionOpen()) {
            throw new BusinessRuleException(
                    ErrorCode.PROBLEM_LOCKED, "Không có bản sửa nào đang soạn để huỷ");
        }
        problem.discardRevision();
        problemRepository.saveAndFlush(problem);
        log.info("problem_revision_discarded problemId={}", problem.getId());
    }
}
