package com.sqljudge.submission.integration;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.DocumentContext;
import com.jayway.jsonpath.JsonPath;
import com.sqljudge.common.persistence.UuidV7;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(TestJwts.DecoderConfig.class)
class AdminSubmissionStatsApiIntegrationTest extends ContainerSupport {

    private static final ZoneId VIETNAM = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final UUID USER = UUID.randomUUID();

    @Autowired private TestRestTemplate restTemplate;
    @Autowired private JdbcTemplate jdbcTemplate;

    @AfterEach
    void deleteAll() {
        jdbcTemplate.update("DELETE FROM submissions");
    }

    @Test
    @DisplayName("Đếm bài nộp hôm nay, 7 ngày, 7 ngày trước đó và toàn bộ, bỏ bài đã xoá")
    void stats_countsSubmissionsByWindow() {
        Instant now = Instant.now();
        store("COMPLETED", "AC", now.minus(Duration.ofMinutes(1)), null);
        store("COMPLETED", "WA", now.minus(Duration.ofDays(3)), null);
        store("COMPLETED", "WA", now.minus(Duration.ofDays(9)), null);
        store("COMPLETED", "AC", now.minus(Duration.ofDays(400)), null);
        UUID deleted = store("COMPLETED", "AC", now.minus(Duration.ofMinutes(1)), null);
        jdbcTemplate.update(
                "UPDATE submissions SET deleted_at = UTC_TIMESTAMP(6) WHERE id = UUID_TO_BIN(?)",
                deleted.toString());

        DocumentContext stats = getOk("/api/admin/submissions/stats");

        assertThat(stats.read("$.today", Integer.class)).isEqualTo(1);
        assertThat(stats.read("$.last7Days", Integer.class)).isEqualTo(2);
        assertThat(stats.read("$.previous7Days", Integer.class)).isEqualTo(1);
        assertThat(stats.read("$.allTime", Integer.class)).isEqualTo(4);
    }

    @Test
    @DisplayName("Bài nộp theo 12 tháng của năm hiện tại tính theo giờ Việt Nam")
    void stats_groupsCurrentYearByVietnamMonth() {
        ZonedDateTime vietnamNow = ZonedDateTime.now(VIETNAM);
        Instant thisMonth = vietnamNow.minusMinutes(1).toInstant();
        Instant lastYear =
                vietnamNow.withDayOfYear(1).truncatedTo(ChronoUnit.DAYS).minusHours(1).toInstant();
        store("COMPLETED", "AC", thisMonth, null);
        store("COMPLETED", "AC", thisMonth, null);
        store("COMPLETED", "AC", lastYear, null);

        DocumentContext stats = getOk("/api/admin/submissions/stats");

        assertThat(stats.read("$.year", Integer.class)).isEqualTo(vietnamNow.getYear());
        List<Map<String, Integer>> months = stats.read("$.months");
        assertThat(months).hasSize(12);
        assertThat(months.get(vietnamNow.getMonthValue() - 1))
                .containsEntry("month", vietnamNow.getMonthValue())
                .containsEntry("count", 2);
        assertThat(months.stream().mapToInt(month -> month.get("count")).sum()).isEqualTo(2);
    }

    @Test
    @DisplayName("Phân bố verdict 30 ngày qua chỉ tính bài đã chấm xong")
    void stats_countsVerdictsOfLast30Days() {
        Instant now = Instant.now();
        store("COMPLETED", "AC", now.minus(Duration.ofDays(1)), null);
        store("COMPLETED", "AC", now.minus(Duration.ofDays(2)), null);
        store("COMPLETED", "WA", now.minus(Duration.ofDays(3)), null);
        store("COMPLETED", "AC", now.minus(Duration.ofDays(40)), null);
        store("PENDING", null, now.minus(Duration.ofMinutes(1)), null);

        DocumentContext stats = getOk("/api/admin/submissions/stats");

        assertThat(stats.read("$.verdicts[?(@.verdict == 'AC')].count", List.class))
                .containsExactly(2);
        assertThat(stats.read("$.verdicts[?(@.verdict == 'WA')].count", List.class))
                .containsExactly(1);
        assertThat(stats.read("$.verdicts", List.class)).hasSize(2);
    }

    @Test
    @DisplayName("Hàng đợi có thời gian chờ trung bình của bài chấm xong trong giờ qua")
    void queue_reportsAverageWaitOfLastHour() {
        Instant judgedAt = Instant.now().minus(Duration.ofMinutes(5));
        store("COMPLETED", "AC", judgedAt.minusMillis(2000), judgedAt);
        store("COMPLETED", "WA", judgedAt.minusMillis(4000), judgedAt);
        Instant oldJudgedAt = Instant.now().minus(Duration.ofHours(3));
        store("COMPLETED", "AC", oldJudgedAt.minusSeconds(60), oldJudgedAt);

        DocumentContext queue = getOk("/api/admin/judge/queue");

        assertThat(queue.read("$.averageWaitMs", Integer.class)).isEqualTo(3000);
    }

    @Test
    @DisplayName("Học viên bị 403 với thống kê bài nộp")
    void stats_requiresAdmin() {
        assertThat(
                        exchange("/api/admin/submissions/stats", TestJwts.learnerToken())
                                .getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
    }

    private UUID store(String status, String verdict, Instant createdAt, Instant judgedAt) {
        UUID id = UuidV7.generate();
        jdbcTemplate.update(
                "INSERT INTO submissions (id, user_id, problem_id, problem_revision_id,"
                        + " problem_number, problem_slug, problem_title, dialect, code, status,"
                        + " verdict, judged_testcases, total_testcases, attempts, version,"
                        + " created_at, updated_at, judged_at) VALUES (UUID_TO_BIN(?),"
                        + " UUID_TO_BIN(?), UUID_TO_BIN(UUID()), UUID_TO_BIN(UUID()), 12,"
                        + " 'tim-luong', 'Tìm lương', 'POSTGRESQL', 'SELECT 1', ?, ?, 0, 2, 1, 0,"
                        + " UTC_TIMESTAMP(6) - INTERVAL ? MICROSECOND,"
                        + " UTC_TIMESTAMP(6) - INTERVAL ? MICROSECOND,"
                        + " IF(? IS NULL, NULL, UTC_TIMESTAMP(6) - INTERVAL ? MICROSECOND))",
                id.toString(),
                USER.toString(),
                status,
                verdict,
                microsAgo(createdAt),
                microsAgo(createdAt),
                judgedAt == null ? null : microsAgo(judgedAt),
                judgedAt == null ? null : microsAgo(judgedAt));
        return id;
    }

    private static long microsAgo(Instant instant) {
        return ChronoUnit.MICROS.between(instant, Instant.now());
    }

    private DocumentContext getOk(String path) {
        ResponseEntity<String> response =
                exchange(path, TestJwts.token(UUID.randomUUID(), "ADMIN"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return JsonPath.parse(response.getBody());
    }

    private ResponseEntity<String> exchange(String path, String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return restTemplate.exchange(path, HttpMethod.GET, new HttpEntity<>(headers), String.class);
    }
}
