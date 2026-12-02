package com.sqljudge.problem.controller;

import com.sqljudge.problem.dto.response.StudioProblemResponse;
import com.sqljudge.problem.service.StudioRevisionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/studio/problems/{problemId}/revisions")
@PreAuthorize("hasAnyRole('SETTER', 'ADMIN')")
@RequiredArgsConstructor
public class StudioProblemRevisionController {

    private final StudioRevisionService studioRevisionService;

    @PostMapping
    @Operation(
            summary =
                    "Mở bản sửa dữ liệu và đáp án cho bài đã xuất bản; bài vẫn chạy bản cũ đến khi"
                            + " admin duyệt")
    @ApiResponse(responseCode = "200", description = "Bản sửa đang mở, kể cả khi đã mở từ trước")
    @ApiResponse(
            responseCode = "404",
            description = "Không có bài hoặc không phải bài của người gọi")
    @ApiResponse(responseCode = "422", description = "Bài chưa xuất bản")
    public StudioProblemResponse start(@PathVariable UUID problemId) {
        return studioRevisionService.start(problemId);
    }

    @DeleteMapping("/draft")
    @Operation(summary = "Huỷ bản sửa đang soạn, quay về dữ liệu và đáp án đang chạy")
    @ApiResponse(responseCode = "204", description = "Đã huỷ bản sửa")
    @ApiResponse(
            responseCode = "404",
            description = "Không có bài hoặc không phải bài của người gọi")
    @ApiResponse(
            responseCode = "422",
            description = "Không có bản sửa đang soạn hoặc bản sửa đang chờ duyệt")
    public ResponseEntity<Void> discard(@PathVariable UUID problemId) {
        studioRevisionService.discard(problemId);
        return ResponseEntity.noContent().build();
    }
}
