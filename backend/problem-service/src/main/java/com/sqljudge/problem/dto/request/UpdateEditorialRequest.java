package com.sqljudge.problem.dto.request;

import jakarta.validation.constraints.Size;

public record UpdateEditorialRequest(
        @Size(max = 51_200, message = "Lời giải tối đa 50 KB") String editorialMarkdown) {}
