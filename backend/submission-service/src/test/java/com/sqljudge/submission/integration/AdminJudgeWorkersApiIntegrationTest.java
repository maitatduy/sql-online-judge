package com.sqljudge.submission.integration;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.DocumentContext;
import com.jayway.jsonpath.JsonPath;
import com.sqljudge.submission.event.WorkerHeartbeatEvent;
import com.sqljudge.submission.service.JudgeWorkerRegistry;
import com.sqljudge.submission.service.WorkerSnapshot;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.context.annotation.Import;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import(TestJwts.DecoderConfig.class)
class AdminJudgeWorkersApiIntegrationTest extends ContainerSupport {

    private static final String WORKER_KEY = "sqljudge:submission:judge-worker:";

    @Autowired private TestRestTemplate restTemplate;
    @Autowired private JudgeWorkerRegistry registry;
    @Autowired private StringRedisTemplate redisTemplate;
    @Autowired private ObjectMapper objectMapper;

    @AfterEach
    void deleteWorkers() {
        redisTemplate.delete(redisTemplate.keys(WORKER_KEY + "*"));
    }

    @Test
    @DisplayName("Worker vừa báo là ONLINE hoặc BUSY, quá 30 giây không báo là DISCONNECTED")
    void workers_deriveStatusFromLastHeartbeat() throws Exception {
        registry.record(heartbeat("worker-a", 0, 12, 7.5));
        registry.record(heartbeat("worker-b", 2, 30, null));
        Instant lastSeen = Instant.now().minus(Duration.ofMinutes(2));
        redisTemplate
                .opsForValue()
                .set(
                        WORKER_KEY + "worker-c",
                        objectMapper.writeValueAsString(
                                new WorkerSnapshot("worker-c", 1, 4, 50.0, lastSeen)));

        DocumentContext workers = getOk();

        assertThat(workers.read("$.items[*].name", List.class))
                .containsExactly("worker-a", "worker-b", "worker-c");
        assertThat(workers.read("$.items[*].status", List.class))
                .containsExactly("ONLINE", "BUSY", "DISCONNECTED");
        assertThat(workers.read("$.items[0].judgedLastHour", Integer.class)).isEqualTo(12);
        assertThat(workers.read("$.items[0].cpuPercent", Double.class)).isEqualTo(7.5);
        assertThat(workers.read("$.items[1].activeJobs", Integer.class)).isEqualTo(2);
        assertThat(workers.read("$.items[1].cpuPercent", Double.class)).isNull();
        assertThat(Instant.parse(workers.read("$.items[2].lastSeenAt", String.class)))
                .isEqualTo(lastSeen);
    }

    @Test
    @DisplayName("Heartbeat mới của cùng worker ghi đè bản cũ, chưa có worker thì danh sách rỗng")
    void workers_keepLatestHeartbeatPerWorker() {
        assertThat(getOk().read("$.items", List.class)).isEmpty();

        registry.record(heartbeat("worker-a", 1, 3, 10.0));
        registry.record(heartbeat("worker-a", 0, 4, 20.0));

        DocumentContext workers = getOk();
        assertThat(workers.read("$.items", List.class)).hasSize(1);
        assertThat(workers.read("$.items[0].judgedLastHour", Integer.class)).isEqualTo(4);
        assertThat(workers.read("$.items[0].status", String.class)).isEqualTo("ONLINE");
    }

    @Test
    @DisplayName("Học viên bị 403 với danh sách worker")
    void workers_requireAdmin() {
        assertThat(exchange(TestJwts.learnerToken()).getStatusCode())
                .isEqualTo(HttpStatus.FORBIDDEN);
    }

    private static WorkerHeartbeatEvent heartbeat(
            String name, int activeJobs, int judgedLastHour, Double cpuPercent) {
        return new WorkerHeartbeatEvent(
                UUID.randomUUID(), Instant.now(), 1, name, activeJobs, judgedLastHour, cpuPercent);
    }

    private DocumentContext getOk() {
        ResponseEntity<String> response = exchange(TestJwts.token(UUID.randomUUID(), "ADMIN"));
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return JsonPath.parse(response.getBody());
    }

    private ResponseEntity<String> exchange(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return restTemplate.exchange(
                "/api/admin/judge/workers",
                HttpMethod.GET,
                new HttpEntity<>(headers),
                String.class);
    }
}
