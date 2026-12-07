package com.sqljudge.contest.integration;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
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
class AdminContestManageApiIntegrationTest extends ContainerSupport {

    private static final String ADMIN = TestJwts.token(UUID.randomUUID(), "ADMIN");
    private static final String SETTER = TestJwts.token(UUID.randomUUID(), "SETTER");
    private static final String ADMIN_CONTESTS = "/api/admin/contests";

    @Autowired private TestRestTemplate restTemplate;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private ObjectMapper objectMapper;

    @BeforeEach
    void clearContests() {
        jdbcTemplate.update("DELETE FROM contest_rating_changes");
        jdbcTemplate.update("DELETE FROM contest_standings");
        jdbcTemplate.update("DELETE FROM contest_cells");
        jdbcTemplate.update("DELETE FROM contest_attempts");
        jdbcTemplate.update("DELETE FROM contest_registrations");
        jdbcTemplate.update("DELETE FROM contest_problems");
        jdbcTemplate.update("DELETE FROM contests");
    }

    @Test
    @DisplayName("Sửa contest chưa bắt đầu thì đổi thông tin, giữ slug, tính lại giờ kết thúc")
    void update_upcoming_changesSchedule() throws Exception {
        String contestId = createUpcoming("sql-cup");
        Instant newStart = Instant.now().plus(Duration.ofDays(5)).truncatedTo(ChronoUnit.SECONDS);
        Map<String, Object> payload = details(newStart);
        payload.put("title", "SQL Cup mùa đông");
        payload.put("durationMinutes", 120);

        ResponseEntity<String> response =
                send(HttpMethod.PUT, ADMIN_CONTESTS + "/" + contestId, ADMIN, payload);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        JsonNode contest = objectMapper.readTree(response.getBody());
        assertThat(contest.get("slug").asText()).isEqualTo("sql-cup");
        assertThat(contest.get("title").asText()).isEqualTo("SQL Cup mùa đông");
        assertThat(Instant.parse(contest.get("endAt").asText()))
                .isEqualTo(newStart.plus(Duration.ofMinutes(120)));
        assertThat(contest.get("isRated").asBoolean()).isFalse();
    }

    @Test
    @DisplayName("Không sửa được contest đã bắt đầu, giờ bắt đầu đã qua, đóng băng quá dài")
    void update_invalidChanges_areRejected() throws Exception {
        String upcomingId = createUpcoming("sap-toi");
        String startedId = createUpcoming("da-bat-dau");
        moveStart("da-bat-dau", Instant.now().minus(Duration.ofMinutes(5)));
        Map<String, Object> pastStart = details(Instant.now().minus(Duration.ofHours(1)));
        Map<String, Object> longFreeze = details(Instant.now().plus(Duration.ofDays(2)));
        longFreeze.put("freezeMinutes", 90);

        ResponseEntity<String> started =
                send(
                        HttpMethod.PUT,
                        ADMIN_CONTESTS + "/" + startedId,
                        ADMIN,
                        details(Instant.now().plus(Duration.ofDays(2))));
        ResponseEntity<String> past =
                send(HttpMethod.PUT, ADMIN_CONTESTS + "/" + upcomingId, ADMIN, pastStart);
        ResponseEntity<String> freeze =
                send(HttpMethod.PUT, ADMIN_CONTESTS + "/" + upcomingId, ADMIN, longFreeze);

        assertThat(started.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(started.getBody()).contains("\"code\":\"CONTEST_ALREADY_STARTED\"");
        assertThat(past.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(past.getBody()).contains("\"field\":\"startAt\"");
        assertThat(freeze.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(freeze.getBody()).contains("\"field\":\"freezeMinutes\"");
        assertThat(
                        send(
                                        HttpMethod.PUT,
                                        ADMIN_CONTESTS + "/" + upcomingId,
                                        SETTER,
                                        details(Instant.now().plus(Duration.ofDays(2))))
                                .getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    @DisplayName("Xoá contest chưa bắt đầu thì xoá luôn người đăng ký, contest không còn")
    void delete_upcoming_removesContestAndRegistrations() {
        String contestId = createUpcoming("se-xoa");
        register(contestId);

        ResponseEntity<String> response =
                send(HttpMethod.DELETE, ADMIN_CONTESTS + "/" + contestId, ADMIN, null);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(
                        send(HttpMethod.GET, ADMIN_CONTESTS + "/" + contestId, ADMIN, null)
                                .getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
        assertThat(
                        jdbcTemplate.queryForObject(
                                "SELECT COUNT(*) FROM contest_registrations", Integer.class))
                .isZero();
    }

    @Test
    @DisplayName("Không xoá được contest đã bắt đầu, SETTER không xoá được, id lạ trả 404")
    void delete_startedOrForbidden_isRejected() {
        String contestId = createUpcoming("dang-thi");
        moveStart("dang-thi", Instant.now().minus(Duration.ofMinutes(5)));

        ResponseEntity<String> started =
                send(HttpMethod.DELETE, ADMIN_CONTESTS + "/" + contestId, ADMIN, null);

        assertThat(started.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(started.getBody()).contains("\"code\":\"CONTEST_ALREADY_STARTED\"");
        assertThat(
                        send(HttpMethod.DELETE, ADMIN_CONTESTS + "/" + contestId, SETTER, null)
                                .getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(
                        send(
                                        HttpMethod.DELETE,
                                        ADMIN_CONTESTS + "/" + UUID.randomUUID(),
                                        ADMIN,
                                        null)
                                .getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);
    }

    private String createUpcoming(String slug) {
        Map<String, Object> payload = details(Instant.now().plus(Duration.ofDays(1)));
        payload.put("slug", slug);
        payload.put("isRated", true);
        ResponseEntity<String> response = send(HttpMethod.POST, ADMIN_CONTESTS, ADMIN, payload);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        try {
            return objectMapper.readTree(response.getBody()).get("id").asText();
        } catch (Exception exception) {
            throw new IllegalStateException(exception);
        }
    }

    private void register(String contestId) {
        jdbcTemplate.update(
                "INSERT INTO contest_registrations (id, contest_id, user_id, username, created_at,"
                        + " updated_at) VALUES (UUID_TO_BIN(?), UUID_TO_BIN(?), UUID_TO_BIN(?),"
                        + " 'hoc.vien', NOW(6), NOW(6))",
                UUID.randomUUID().toString(),
                contestId,
                UUID.randomUUID().toString());
    }

    private void moveStart(String slug, Instant startAt) {
        jdbcTemplate.update(
                "UPDATE contests SET start_at = ?, end_at = DATE_ADD(?, INTERVAL duration_minutes"
                        + " MINUTE) WHERE slug = ?",
                LocalDateTime.ofInstant(startAt, ZoneOffset.UTC),
                LocalDateTime.ofInstant(startAt, ZoneOffset.UTC),
                slug);
    }

    private static Map<String, Object> details(Instant startAt) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("title", "SQL Cup");
        payload.put("description", "Thi SQL 90 phút");
        payload.put("startAt", startAt.toString());
        payload.put("durationMinutes", 90);
        payload.put("freezeMinutes", 30);
        payload.put("penaltyMinutes", 20);
        payload.put("isRated", false);
        return payload;
    }

    private ResponseEntity<String> send(
            HttpMethod method, String path, String token, Object payload) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return restTemplate.exchange(
                path, method, new HttpEntity<>(payload, headers), String.class);
    }
}
