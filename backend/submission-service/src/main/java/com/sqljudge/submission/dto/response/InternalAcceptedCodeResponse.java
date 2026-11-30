package com.sqljudge.submission.dto.response;

import com.sqljudge.submission.entity.Dialect;
import com.sqljudge.submission.entity.Submission;

public record InternalAcceptedCodeResponse(Dialect dialect, String code) {

    public static InternalAcceptedCodeResponse from(Submission submission) {
        return new InternalAcceptedCodeResponse(submission.getDialect(), submission.getCode());
    }
}
