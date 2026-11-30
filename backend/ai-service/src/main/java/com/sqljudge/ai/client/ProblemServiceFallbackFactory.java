package com.sqljudge.ai.client;

import com.sqljudge.common.error.ErrorCode;
import com.sqljudge.common.exception.NotFoundException;
import com.sqljudge.common.exception.ServiceUnavailableException;
import feign.FeignException;
import java.util.List;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Slf4j
@Component
class ProblemServiceFallbackFactory implements FallbackFactory<ProblemServiceClient> {

    @Override
    public ProblemServiceClient create(Throwable cause) {
        return new ProblemServiceClient() {
            @Override
            public ProblemContext assistantContext(UUID problemId, UUID userId) {
                if (cause instanceof FeignException.NotFound) {
                    throw new NotFoundException(
                            ErrorCode.PROBLEM_NOT_FOUND, "Không tìm thấy bài tập");
                }
                log.warn("problem_service_call_failed problemId={}", problemId, cause);
                throw new ServiceUnavailableException(
                        ErrorCode.PROBLEM_SERVICE_UNAVAILABLE,
                        "Chưa tải được đề bài, vui lòng thử lại sau");
            }

            @Override
            public List<CatalogProblem> assistantCatalog(UUID userId) {
                log.warn("problem_catalog_call_failed", cause);
                throw new ServiceUnavailableException(
                        ErrorCode.PROBLEM_SERVICE_UNAVAILABLE,
                        "Chưa tải được danh sách bài tập, vui lòng thử lại sau");
            }
        };
    }
}
