package com.sqljudge.problem.integration;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.DocumentContext;
import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(TestJwts.DecoderConfig.class)
class StudioRevisionApiIntegrationTest extends ContainerSupport {

    private static final String SETTER = TestJwts.token(UUID.randomUUID(), "SETTER");
    private static final String OTHER_SETTER = TestJwts.token(UUID.randomUUID(), "SETTER");
    private static final String ADMIN = TestJwts.token(UUID.randomUUID(), "ADMIN");
    private static final String EXPECTED_ROWS = "[[{\"kind\":\"TEXT\",\"value\":\"Kỹ thuật\"}]]";
    private static final String REVISED_ANSWER =
            "{\"solutions\":[{\"dialect\":\"MYSQL\",\"sql\":\"SELECT name FROM departments ORDER BY"
                    + " name\"}],\"referenceDialect\":\"MYSQL\",\"testcaseVariantIds\":[\"%s\"],"
                    + "\"requiresOrder\":false,\"compareColumnNames\":true,\"floatTolerance\":0.5}";

    @Autowired private TestRestTemplate restTemplate;

    @Autowired private JdbcTemplate jdbcTemplate;

    private StudioFixtures studio;
    private String problemId;

    @BeforeEach
    void publishProblem() {
        studio = new StudioFixtures(restTemplate, SETTER);
        problemId = ReviewFixtures.submitForReview(studio, jdbcTemplate, EXPECTED_ROWS);
        studio.send(HttpMethod.POST, "/api/admin/problems/" + problemId + "/approve", null, ADMIN);
    }

    @AfterEach
    void deleteAll() {
        jdbcTemplate.update("DELETE FROM outbox_events");
        jdbcTemplate.update("DELETE FROM answer_checks");
        jdbcTemplate.update(
                "UPDATE problems SET draft_revision_id = NULL, published_revision_id = NULL");
        jdbcTemplate.update("DELETE FROM problems");
        jdbcTemplate.update("DELETE FROM datasets");
    }

    @Test
    @DisplayName("Mở bản sửa thì có revision nháp mới chép đáp án, testcase và cài đặt đang chạy")
    void startRevision_publishedProblem_copiesPublishedAnswer() {
        DocumentContext before = answer();

        ResponseEntity<String> response = startRevision(SETTER);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        DocumentContext problem = JsonPath.parse(response.getBody());
        assertThat(problem.read("$.status", String.class)).isEqualTo("PUBLISHED");
        assertThat(problem.read("$.revisionStatus", String.class)).isEqualTo("EDITING");
        assertThat(hasSeparateDraft()).isTrue();
        DocumentContext after = answer();
        assertThat(after.read("$.solutions", List.class))
                .isEqualTo(before.read("$.solutions", List.class));
        assertThat(after.read("$.testcases[*].variantId", List.class))
                .isEqualTo(before.read("$.testcases[*].variantId", List.class));
        assertThat(after.read("$.requiresOrder", Boolean.class)).isTrue();
        assertThat(after.read("$.floatTolerance", Double.class)).isEqualTo(0.01);
    }

    @Test
    @DisplayName("Mở bản sửa lần nữa giữ nguyên bản sửa đang có")
    void startRevision_twice_keepsTheSameDraft() {
        startRevision(SETTER);
        String draftId = draftRevisionId();

        assertThat(startRevision(SETTER).getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(draftRevisionId()).isEqualTo(draftId);
    }

    @Test
    @DisplayName("Bài chưa xuất bản không mở bản sửa, người ra đề khác nhận 404")
    void startRevision_draftOrNotOwned_isRejected() {
        String draftId = studio.createProblem("Bài nháp");
        ResponseEntity<String> draft =
                studio.send(
                        HttpMethod.POST, "/api/studio/problems/" + draftId + "/revisions", null);

        assertThat(draft.getStatusCode()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
        assertThat(JsonPath.parse(draft.getBody()).read("$.code", String.class))
                .isEqualTo("PROBLEM_LOCKED");
        assertThat(startRevision(OTHER_SETTER).getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    @DisplayName("Lưu đáp án trong bản sửa không đổi đáp án và cài đặt đang chạy")
    void saveAnswer_inRevision_leavesPublishedAnswerUntouched() {
        startRevision(SETTER);
        String variantId = answer().read("$.testcases[0].variantId", String.class);

        ResponseEntity<String> saved =
                studio.send(
                        HttpMethod.PUT, path() + "/answer", REVISED_ANSWER.formatted(variantId));

        assertThat(saved.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(JsonPath.parse(saved.getBody()).read("$.compareColumnNames", Boolean.class))
                .isTrue();
        assertThat(
                        jdbcTemplate.queryForObject(
                                "SELECT requires_order AND NOT compare_column_names"
                                        + " FROM problems WHERE id = UUID_TO_BIN(?)",
                                Boolean.class,
                                problemId))
                .isTrue();
        assertThat(
                        jdbcTemplate.queryForList(
                                "SELECT s.dialect FROM reference_solutions s JOIN problems p"
                                        + " ON s.revision_id = p.published_revision_id"
                                        + " WHERE p.id = UUID_TO_BIN(?) ORDER BY s.dialect",
                                String.class,
                                problemId))
                .containsExactly("POSTGRESQL", "SQLITE");
    }

    @Test
    @DisplayName("Gửi duyệt bản sửa thì bài vẫn công khai và bản sửa bị khoá")
    void submitRevision_verifiedAnswer_waitsForReviewWhileStayingPublic() {
        startRevision(SETTER);
        passLatestCheck();

        ResponseEntity<String> response =
                studio.send(HttpMethod.POST, path() + "/submit-for-review", null);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        DocumentContext problem = JsonPath.parse(response.getBody());
        assertThat(problem.read("$.status", String.class)).isEqualTo("PUBLISHED");
        assertThat(problem.read("$.revisionStatus", String.class)).isEqualTo("PENDING_REVIEW");
        assertThat(
                        restTemplate
                                .getForEntity(
                                        "/api/problems/" + problem.read("$.slug", String.class),
                                        String.class)
                                .getStatusCode())
                .isEqualTo(HttpStatus.OK);
        assertThat(studio.send(HttpMethod.PUT, path() + "/answer", "{}").getStatusCode())
                .isIn(HttpStatus.UNPROCESSABLE_ENTITY, HttpStatus.BAD_REQUEST);
        assertThat(
                        studio.send(HttpMethod.DELETE, path() + "/revisions/draft", null)
                                .getStatusCode())
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    @Test
    @DisplayName("Huỷ bản sửa thì quay về đáp án đang chạy và khoá lại phần đáp án")
    void discardRevision_returnsToPublishedAnswer() {
        startRevision(SETTER);

        ResponseEntity<String> response =
                studio.send(HttpMethod.DELETE, path() + "/revisions/draft", null);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(hasSeparateDraft()).isFalse();
        DocumentContext problem =
                JsonPath.parse(studio.send(HttpMethod.GET, path(), null).getBody());
        assertThat(problem.read("$.revisionStatus", String.class)).isNull();
        String variantId = answer().read("$.testcases[0].variantId", String.class);
        assertThat(
                        studio.send(
                                        HttpMethod.PUT,
                                        path() + "/answer",
                                        REVISED_ANSWER.formatted(variantId))
                                .getStatusCode())
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    private ResponseEntity<String> startRevision(String token) {
        return studio.send(HttpMethod.POST, path() + "/revisions", null, token);
    }

    private DocumentContext answer() {
        return JsonPath.parse(studio.send(HttpMethod.GET, path() + "/answer", null).getBody());
    }

    private void passLatestCheck() {
        String checkId =
                JsonPath.parse(
                                studio.send(HttpMethod.POST, path() + "/answer-checks", null)
                                        .getBody())
                        .read("$.id", String.class);
        jdbcTemplate.update(
                "UPDATE answer_checks SET status = 'PASSED', completed_at = NOW(6)"
                        + " WHERE id = UUID_TO_BIN(?)",
                checkId);
    }

    private boolean hasSeparateDraft() {
        return jdbcTemplate.queryForObject(
                "SELECT draft_revision_id <> published_revision_id FROM problems"
                        + " WHERE id = UUID_TO_BIN(?)",
                Boolean.class,
                problemId);
    }

    private String draftRevisionId() {
        return jdbcTemplate.queryForObject(
                "SELECT BIN_TO_UUID(draft_revision_id) FROM problems WHERE id = UUID_TO_BIN(?)",
                String.class,
                problemId);
    }

    private String path() {
        return "/api/studio/problems/" + problemId;
    }
}
