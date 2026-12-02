package com.sqljudge.submission.dto.response;

import com.sqljudge.submission.entity.Verdict;
import java.util.List;

public record AdminSubmissionStatsResponse(
        long today,
        long last7Days,
        long previous7Days,
        long allTime,
        int year,
        List<MonthCount> months,
        List<VerdictCount> verdicts) {

    public AdminSubmissionStatsResponse {
        months = List.copyOf(months);
        verdicts = List.copyOf(verdicts);
    }

    public record MonthCount(int month, long count) {}

    public record VerdictCount(Verdict verdict, long count) {}
}
