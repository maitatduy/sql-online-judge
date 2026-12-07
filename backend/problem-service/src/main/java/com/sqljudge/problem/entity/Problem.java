package com.sqljudge.problem.entity;

import com.sqljudge.common.persistence.BaseEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "problems",
        indexes = {
            @Index(name = "uk_problems_slug", columnList = "slug", unique = true),
            @Index(name = "uk_problems_number", columnList = "number", unique = true),
            @Index(
                    name = "idx_problems_status_visibility_number",
                    columnList = "status, visibility, number"),
            @Index(
                    name = "idx_problems_author_id_updated_at",
                    columnList = "author_id, updated_at"),
            @Index(name = "idx_problems_status_updated_at", columnList = "status, updated_at")
        })
@Getter
@Setter
@NoArgsConstructor
public class Problem extends BaseEntity {

    @Column(name = "slug", nullable = false, length = 160)
    private String slug;

    @Column(name = "number")
    private Integer number;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "difficulty", nullable = false, length = 10)
    private Difficulty difficulty;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ProblemStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "visibility", length = 20)
    private ProblemVisibility visibility;

    @Enumerated(EnumType.STRING)
    @Column(name = "hidden_from_visibility", length = 20)
    private ProblemVisibility hiddenFromVisibility;

    @Column(name = "author_id", nullable = false, columnDefinition = "BINARY(16)")
    private UUID authorId;

    @Column(name = "statement_markdown", nullable = false, columnDefinition = "MEDIUMTEXT")
    private String statementMarkdown;

    @Column(name = "editorial_markdown", columnDefinition = "MEDIUMTEXT")
    private String editorialMarkdown;

    @Column(name = "starter_code", nullable = false, columnDefinition = "TEXT")
    private String starterCode;

    @Column(name = "time_limit_ms", nullable = false)
    private int timeLimitMs;

    @Column(name = "requires_order", nullable = false)
    private boolean requiresOrder;

    @Column(name = "compare_column_names", nullable = false)
    private boolean compareColumnNames;

    @Column(name = "float_tolerance", nullable = false)
    private double floatTolerance = 1e-6;

    @Convert(converter = StatementTypesConverter.class)
    @Column(name = "allowed_statements", nullable = false, length = 64)
    private Set<StatementType> allowedStatements =
            EnumSet.of(StatementType.SELECT, StatementType.WITH);

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "draft_revision_id")
    private ProblemRevision draftRevision;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "published_revision_id")
    private ProblemRevision publishedRevision;

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "revision_status", length = 20)
    private RevisionStatus revisionStatus;

    @Version
    @Column(name = "version", nullable = false)
    private long version;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "problem_tags",
            joinColumns = @JoinColumn(name = "problem_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id"))
    private Set<Tag> tags = new HashSet<>();

    @OneToMany(mappedBy = "problem", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProblemRevision> revisions = new ArrayList<>();

    @OneToMany(mappedBy = "problem", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt DESC")
    private List<ProblemReview> reviews = new ArrayList<>();

    public boolean isEditableBySetter() {
        return status == ProblemStatus.DRAFT || status == ProblemStatus.CHANGES_REQUESTED;
    }

    public boolean isContentEditableBySetter() {
        return isEditableBySetter() || isPublished();
    }

    public boolean isPublished() {
        return status == ProblemStatus.PUBLISHED;
    }

    public boolean isPendingReview() {
        return status == ProblemStatus.PENDING_REVIEW;
    }

    public boolean isAnswerEditableBySetter() {
        return isEditableBySetter() || isRevisionOpen();
    }

    public boolean isRevisionOpen() {
        return revisionStatus == RevisionStatus.EDITING
                || revisionStatus == RevisionStatus.CHANGES_REQUESTED;
    }

    public ProblemRevision addRevision(int revisionNumber) {
        ProblemRevision revision = new ProblemRevision(this, revisionNumber);
        revisions.add(revision);
        return revision;
    }

    public void startRevision() {
        ProblemRevision revision = addRevision(nextRevisionNumber());
        revision.copyAnswerFrom(publishedRevision);
        draftRevision = revision;
        revisionStatus = RevisionStatus.EDITING;
    }

    public void discardRevision() {
        draftRevision = publishedRevision;
        revisionStatus = null;
    }

    public void submitForReview() {
        if (isPublished()) {
            revisionStatus = RevisionStatus.PENDING_REVIEW;
            return;
        }
        status = ProblemStatus.PENDING_REVIEW;
    }

    public Optional<ProblemReview> latestReview() {
        return reviews.stream().findFirst();
    }

    public void requestChanges(UUID reviewerId, String reason) {
        recordReview(reviewerId, ReviewDecision.CHANGES_REQUESTED, reason);
        status = ProblemStatus.CHANGES_REQUESTED;
    }

    public void reject(UUID reviewerId, String reason) {
        recordReview(reviewerId, ReviewDecision.REJECTED, reason);
        status = ProblemStatus.REJECTED;
    }

    public void publish(UUID reviewerId, int nextNumber, String checksum, Instant now) {
        approveDraft(reviewerId, checksum, now);
        openToPublic(nextNumber);
    }

    public void publishForContest(UUID reviewerId, String checksum, Instant now) {
        approveDraft(reviewerId, checksum, now);
        visibility = ProblemVisibility.CONTEST_ONLY;
    }

    public boolean hide() {
        if (visibility == ProblemVisibility.HIDDEN) {
            return false;
        }
        hiddenFromVisibility = visibility;
        visibility = ProblemVisibility.HIDDEN;
        return true;
    }

    public boolean restoreVisibility() {
        if (visibility != ProblemVisibility.HIDDEN) {
            return false;
        }
        visibility = hiddenFromVisibility == null ? ProblemVisibility.PUBLIC : hiddenFromVisibility;
        hiddenFromVisibility = null;
        return true;
    }

    public boolean isContestOnly() {
        return visibility == ProblemVisibility.CONTEST_ONLY;
    }

    public void openToPublic(int nextNumber) {
        if (number == null) {
            number = nextNumber;
        }
        visibility = ProblemVisibility.PUBLIC;
        hiddenFromVisibility = null;
    }

    private void approveDraft(UUID reviewerId, String checksum, Instant now) {
        recordReview(reviewerId, ReviewDecision.APPROVED, null);
        draftRevision.freeze(checksum, now);
        requiresOrder = draftRevision.isRequiresOrder();
        compareColumnNames = draftRevision.isCompareColumnNames();
        floatTolerance = draftRevision.getFloatTolerance();
        status = ProblemStatus.PUBLISHED;
        publishedRevision = draftRevision;
        publishedAt = now;
    }

    private int nextRevisionNumber() {
        return revisions.stream().mapToInt(ProblemRevision::getNumber).max().orElse(0) + 1;
    }

    private void recordReview(UUID reviewerId, ReviewDecision decision, String reason) {
        reviews.add(0, new ProblemReview(this, reviewerId, decision, reason));
    }
}
