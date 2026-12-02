package com.sqljudge.learning.integration;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Arrays;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(TestJwts.DecoderConfig.class)
class StudioLessonImageApiIntegrationTest extends ContainerSupport {

    private static final String SETTER = TestJwts.token(UUID.randomUUID(), "SETTER");
    private static final String OTHER_SETTER = TestJwts.token(UUID.randomUUID(), "SETTER");
    private static final byte[] PNG = {
        (byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 0, 0, 0, 0
    };
    private static final int MAX_BYTES = 5 * 1024 * 1024;

    @Autowired private TestRestTemplate restTemplate;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private ObjectMapper objectMapper;

    private String lessonId;

    @BeforeEach
    void createLesson() throws Exception {
        new CourseFixtures(jdbcTemplate).clear();
        String courseId =
                idOf(
                        sendJson(
                                "/api/studio/courses",
                                "{\"slug\": \"sql-anh\", \"title\": \"SQL có ảnh\","
                                        + " \"summary\": \"Tóm tắt.\","
                                        + " \"difficulty\": \"EASY\"}"));
        String chapterId =
                idOf(
                        sendJson(
                                "/api/studio/courses/" + courseId + "/chapters",
                                "{\"title\": \"Làm quen\"}"));
        lessonId =
                idOf(
                        sendJson(
                                "/api/studio/chapters/" + chapterId + "/lessons",
                                "{\"slug\": \"join\", \"title\": \"JOIN\", \"body\": \"\","
                                        + " \"estimatedMinutes\": 10}"));
    }

    @Test
    @DisplayName("Tải ảnh PNG lên bài giảng thì nhận đường dẫn ảnh để chèn vào nội dung")
    void upload_pngImage_returnsImageUrl() throws Exception {
        ResponseEntity<String> response = upload(PNG, "so-do.png", SETTER);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(body(response).get("url").asText())
                .startsWith("https://res.cloudinary.test/lessons/")
                .endsWith(".png");
    }

    @Test
    @DisplayName("Tệp không phải ảnh hoặc quá 5 MB bị từ chối ở trường file")
    void upload_notImageOrTooLarge_returnsFieldError() throws Exception {
        ResponseEntity<String> notImage = upload("SELECT 1".getBytes(), "a.png", SETTER);
        byte[] huge = Arrays.copyOf(PNG, MAX_BYTES + 1);
        ResponseEntity<String> tooLarge = upload(huge, "lon.png", SETTER);

        assertThat(notImage.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(body(notImage).get("errors").get(0).get("field").asText()).isEqualTo("file");
        assertThat(tooLarge.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Test
    @DisplayName("Người ra đề khác nhận 404, khoá đang chờ duyệt thì không tải được ảnh")
    void upload_notOwnedOrLocked_isRejected() throws Exception {
        assertThat(upload(PNG, "a.png", OTHER_SETTER).getStatusCode())
                .isEqualTo(HttpStatus.NOT_FOUND);

        jdbcTemplate.update("UPDATE course_revisions SET status = 'IN_REVIEW'");

        assertThat(upload(PNG, "a.png", SETTER).getStatusCode())
                .isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY);
    }

    private ResponseEntity<String> upload(byte[] bytes, String filename, String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);
        MultiValueMap<String, Object> form = new LinkedMultiValueMap<>();
        form.add(
                "file",
                new ByteArrayResource(bytes) {
                    @Override
                    public String getFilename() {
                        return filename;
                    }
                });
        return restTemplate.exchange(
                "/api/studio/lessons/" + lessonId + "/images",
                HttpMethod.POST,
                new HttpEntity<>(form, headers),
                String.class);
    }

    private ResponseEntity<String> sendJson(String path, String json) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(SETTER);
        headers.setContentType(MediaType.APPLICATION_JSON);
        return restTemplate.exchange(
                path, HttpMethod.POST, new HttpEntity<>(json, headers), String.class);
    }

    private String idOf(ResponseEntity<String> response) throws Exception {
        return body(response).get("id").asText();
    }

    private JsonNode body(ResponseEntity<String> response) throws Exception {
        return objectMapper.readTree(response.getBody());
    }
}
