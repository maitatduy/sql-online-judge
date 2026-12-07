package com.sqljudge.contest.entity;

import com.sqljudge.common.persistence.BaseEntity;
import com.sqljudge.contest.scoring.ScoringRules;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(
        name = "contests",
        indexes = {
            @Index(name = "uk_contests_slug", columnList = "slug", unique = true),
            @Index(name = "idx_contests_start_at", columnList = "start_at"),
            @Index(name = "idx_contests_end_at", columnList = "end_at")
        })
@Getter
@NoArgsConstructor
public class Contest extends BaseEntity {

    @Column(name = "slug", nullable = false, length = 160)
    private String slug;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "start_at", nullable = false)
    private Instant startAt;

    @Column(name = "end_at", nullable = false)
    private Instant endAt;

    @Column(name = "duration_minutes", nullable = false)
    private int durationMinutes;

    @Column(name = "freeze_minutes", nullable = false)
    private int freezeMinutes;

    @Column(name = "penalty_minutes", nullable = false)
    private int penaltyMinutes;

    @Column(name = "is_rated", nullable = false)
    private boolean rated;

    @Column(name = "started_announced_at")
    private Instant startedAnnouncedAt;

    @Column(name = "finished_announced_at")
    private Instant finishedAnnouncedAt;

    @Column(name = "finalized_at")
    private Instant finalizedAt;

    @Column(name = "statements_warmed_at")
    private Instant statementsWarmedAt;

    @Column(name = "rating_applied_at")
    private Instant ratingAppliedAt;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    @OneToMany(mappedBy = "contest", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<ContestProblem> problems = new ArrayList<>();

    public static Contest schedule(ContestSchedule schedule) {
        Contest contest = new Contest();
        contest.slug = schedule.slug();
        contest.title = schedule.title();
        contest.description = schedule.description();
        contest.startAt = schedule.startAt();
        contest.durationMinutes = schedule.durationMinutes();
        contest.endAt = schedule.startAt().plus(Duration.ofMinutes(schedule.durationMinutes()));
        contest.freezeMinutes = schedule.freezeMinutes();
        contest.penaltyMinutes = schedule.penaltyMinutes();
        contest.rated = schedule.rated();
        return contest;
    }

    public void reschedule(ContestSchedule schedule) {
        title = schedule.title();
        description = schedule.description();
        startAt = schedule.startAt();
        durationMinutes = schedule.durationMinutes();
        endAt = schedule.startAt().plus(Duration.ofMinutes(schedule.durationMinutes()));
        freezeMinutes = schedule.freezeMinutes();
        penaltyMinutes = schedule.penaltyMinutes();
        rated = schedule.rated();
    }

    public ContestPhase phaseAt(Instant now) {
        if (now.isBefore(startAt)) {
            return ContestPhase.UPCOMING;
        }
        return now.isBefore(endAt) ? ContestPhase.RUNNING : ContestPhase.FINISHED;
    }

    public boolean needsStartAnnouncementAt(Instant now) {
        return startedAnnouncedAt == null && hasStartedAt(now);
    }

    public boolean needsFinishAnnouncementAt(Instant now) {
        return finishedAnnouncedAt == null && !now.isBefore(endAt);
    }

    public void markStartAnnounced(Instant now) {
        startedAnnouncedAt = now;
    }

    public void markFinishAnnounced(Instant now) {
        finishedAnnouncedAt = now;
    }

    public ScoringRules scoringRules() {
        return new ScoringRules(
                startAt, endAt.minus(Duration.ofMinutes(freezeMinutes)), penaltyMinutes);
    }

    public void markStatementsWarmed(Instant now) {
        statementsWarmedAt = now;
    }

    public void markRatingApplied(Instant now) {
        ratingAppliedAt = now;
    }

    public boolean isFinalized() {
        return finalizedAt != null;
    }

    public boolean isFrozenAt(Instant now) {
        return !isFinalized() && !now.isBefore(scoringRules().freezeAt());
    }

    public void markFinalized(Instant now) {
        finalizedAt = now;
    }

    public boolean hasStartedAt(Instant now) {
        return !now.isBefore(startAt);
    }

    public Optional<ContestProblem> problemByLetter(String letter) {
        return problems.stream().filter(problem -> problem.letter().equals(letter)).findFirst();
    }

    public void clearProblems() {
        problems.clear();
    }

    public void addProblems(List<ContestProblemInfo> infos) {
        for (ContestProblemInfo info : infos) {
            problems.add(new ContestProblem(this, problems.size(), info));
        }
    }
}
