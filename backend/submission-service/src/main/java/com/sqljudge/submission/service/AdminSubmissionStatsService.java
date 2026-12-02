package com.sqljudge.submission.service;

import com.sqljudge.submission.dto.response.AdminSubmissionStatsResponse;
import com.sqljudge.submission.dto.response.AdminSubmissionStatsResponse.MonthCount;
import com.sqljudge.submission.dto.response.AdminSubmissionStatsResponse.VerdictCount;
import com.sqljudge.submission.repository.AdminSubmissionRepository;
import com.sqljudge.submission.repository.MonthlyCountRow;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminSubmissionStatsService {

    private static final ZoneId VIETNAM = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Duration WEEK = Duration.ofDays(7);
    private static final Duration VERDICT_WINDOW = Duration.ofDays(30);
    private static final int MONTHS_PER_YEAR = 12;

    private final AdminSubmissionRepository adminSubmissionRepository;
    private final Clock clock;

    @Transactional(readOnly = true)
    public AdminSubmissionStatsResponse stats() {
        Instant now = clock.instant();
        ZonedDateTime vietnamNow = now.atZone(VIETNAM);
        LocalDate today = vietnamNow.toLocalDate();
        Instant weekAgo = now.minus(WEEK);
        return new AdminSubmissionStatsResponse(
                adminSubmissionRepository.countByCreatedAtGreaterThanEqualAndDeletedAtIsNull(
                        today.atStartOfDay(VIETNAM).toInstant()),
                adminSubmissionRepository.countByCreatedAtGreaterThanEqualAndDeletedAtIsNull(
                        weekAgo),
                adminSubmissionRepository.countCreatedBetween(weekAgo.minus(WEEK), weekAgo),
                adminSubmissionRepository.countByDeletedAtIsNull(),
                today.getYear(),
                monthsOf(today, vietnamNow.getOffset().getId()),
                verdictsSince(now.minus(VERDICT_WINDOW)));
    }

    private List<MonthCount> monthsOf(LocalDate today, String offset) {
        LocalDate startOfYear = today.withDayOfYear(1);
        Map<Integer, Long> counts =
                adminSubmissionRepository
                        .countByMonth(
                                offset,
                                startOfYear.atStartOfDay(VIETNAM).toInstant(),
                                startOfYear.plusYears(1).atStartOfDay(VIETNAM).toInstant())
                        .stream()
                        .collect(
                                Collectors.toMap(
                                        MonthlyCountRow::getMonth, MonthlyCountRow::getCount));
        return IntStream.rangeClosed(1, MONTHS_PER_YEAR)
                .mapToObj(month -> new MonthCount(month, counts.getOrDefault(month, 0L)))
                .toList();
    }

    private List<VerdictCount> verdictsSince(Instant from) {
        return adminSubmissionRepository.countVerdictsSince(from).stream()
                .map(row -> new VerdictCount(row.getVerdict(), row.getCount()))
                .sorted(Comparator.comparing(VerdictCount::count).reversed())
                .toList();
    }
}
