package com.sqljudge.notification.event;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class IncomingEvents {

    private IncomingEvents() {}

    public record Commented(
            UUID eventId,
            Instant occurredAt,
            UUID postId,
            UUID problemId,
            UUID authorId,
            UUID recipientId) {}

    public record ReportResolved(
            UUID eventId,
            Instant occurredAt,
            String targetType,
            UUID targetId,
            UUID authorId,
            String action) {}

    public record ProblemPublished(
            UUID eventId, Instant occurredAt, String slug, String title, UUID authorId) {}

    public record RatingUpdated(UUID eventId, Instant occurredAt, List<RatingChange> changes) {}

    public record RatingChange(UUID userId, int newRating, int delta) {}
}
