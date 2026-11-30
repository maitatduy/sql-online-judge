package com.sqljudge.submission.controller;

import com.sqljudge.submission.dto.response.InternalAcceptedCodeResponse;
import com.sqljudge.submission.service.SubmissionQueryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@PreAuthorize("hasRole('INTERNAL_SERVICE')")
@RequiredArgsConstructor
public class InternalAcceptedCodeController {

    private final SubmissionQueryService submissionQueryService;

    @GetMapping("/internal/submissions/accepted-code")
    @Operation(summary = "Code AC gần nhất của một người dùng cho một bài")
    @ApiResponse(responseCode = "200", description = "Code và dialect")
    @ApiResponse(responseCode = "204", description = "Người dùng chưa AC bài này")
    @ApiResponse(responseCode = "401", description = "Thiếu hoặc sai token nội bộ")
    public ResponseEntity<InternalAcceptedCodeResponse> acceptedCode(
            @RequestParam UUID problemId, @RequestParam UUID userId) {
        return submissionQueryService
                .acceptedCode(problemId, userId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}
