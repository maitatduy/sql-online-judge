package com.sqljudge.contest.service;

import com.sqljudge.common.error.ErrorCode;
import com.sqljudge.common.exception.ConflictException;
import com.sqljudge.common.exception.InvalidFieldException;
import com.sqljudge.common.web.PageResponse;
import com.sqljudge.contest.dto.request.CreateContestRequest;
import com.sqljudge.contest.dto.request.UpdateContestRequest;
import com.sqljudge.contest.dto.response.AdminContestResponse;
import com.sqljudge.contest.dto.response.ContestResponse;
import com.sqljudge.contest.dto.response.ContestSummaryResponse;
import com.sqljudge.contest.entity.Contest;
import com.sqljudge.contest.entity.ContestPhase;
import com.sqljudge.contest.entity.ContestSchedule;
import com.sqljudge.contest.repository.ContestRegistrationRepository;
import com.sqljudge.contest.repository.ContestRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminContestService {

    private final ContestRepository contestRepository;
    private final ContestRegistrationRepository registrationRepository;
    private final ContestStatsReader statsReader;
    private final Clock clock;

    @Transactional
    public ContestResponse create(CreateContestRequest request) {
        Instant now = clock.instant();
        requireValidSchedule(request.toSchedule(), now);
        if (contestRepository.existsBySlug(request.slug())) {
            throw new ConflictException(ErrorCode.SLUG_TAKEN, "Slug đã được contest khác dùng");
        }
        Contest contest = contestRepository.save(Contest.schedule(request.toSchedule()));
        return ContestResponse.from(contest, now);
    }

    @Transactional(readOnly = true)
    public PageResponse<ContestSummaryResponse> list(
            String keyword, ContestPhase phase, int page, int size) {
        Instant now = clock.instant();
        Page<Contest> contests =
                contestRepository.findForAdmin(
                        LikePatterns.containingIgnoreCase(keyword),
                        phase == null ? null : phase.name(),
                        now,
                        PageRequest.of(page - 1, size));
        ContestStatsReader.ContestStats stats = statsReader.statsOf(contests.getContent());
        return PageResponse.from(contests, contest -> stats.summaryOf(contest, now));
    }

    @Transactional
    public AdminContestResponse update(UUID contestId, UpdateContestRequest request) {
        Instant now = clock.instant();
        Contest contest = upcomingContest(contestId, now, "Contest đã bắt đầu, không sửa được nữa");
        ContestSchedule schedule = request.toSchedule(contest.getSlug());
        requireValidSchedule(schedule, now);
        contest.reschedule(schedule);
        log.info("contest_updated contestId={}", contestId);
        return AdminContestResponse.from(contest, now);
    }

    @Transactional
    public void delete(UUID contestId) {
        Contest contest =
                upcomingContest(
                        contestId, clock.instant(), "Contest đã bắt đầu, không xoá được nữa");
        registrationRepository.deleteByContestId(contestId);
        contestRepository.delete(contest);
        log.info("contest_deleted contestId={}", contestId);
    }

    @Transactional(readOnly = true)
    public AdminContestResponse get(UUID contestId) {
        Contest contest =
                contestRepository
                        .findById(contestId)
                        .orElseThrow(ContestQueryService::contestNotFound);
        return AdminContestResponse.from(contest, clock.instant());
    }

    private Contest upcomingContest(UUID contestId, Instant now, String startedMessage) {
        Contest contest =
                contestRepository
                        .findById(contestId)
                        .orElseThrow(ContestQueryService::contestNotFound);
        if (contest.hasStartedAt(now)) {
            throw new ConflictException(ErrorCode.CONTEST_ALREADY_STARTED, startedMessage);
        }
        return contest;
    }

    private static void requireValidSchedule(ContestSchedule schedule, Instant now) {
        if (!schedule.startAt().isAfter(now)) {
            throw new InvalidFieldException("startAt", "Giờ bắt đầu phải ở tương lai");
        }
        if (schedule.freezeMinutes() >= schedule.durationMinutes()) {
            throw new InvalidFieldException(
                    "freezeMinutes", "Thời gian đóng băng phải ngắn hơn thời lượng contest");
        }
    }
}
