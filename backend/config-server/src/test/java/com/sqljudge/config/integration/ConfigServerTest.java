package com.sqljudge.config.integration;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.DocumentContext;
import com.jayway.jsonpath.JsonPath;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalManagementPort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
            "management.server.port=0",
            "CONFIG_SERVER_USERNAME=config",
            "CONFIG_SERVER_PASSWORD=test-secret"
        })
class ConfigServerTest {

    private static final Path CONFIG_DIR = configDirectory();

    @Autowired private TestRestTemplate restTemplate;

    @LocalManagementPort private int managementPort;

    @DynamicPropertySource
    static void configLocation(DynamicPropertyRegistry registry) {
        registry.add("CONFIG_SERVER_SEARCH_LOCATION", () -> CONFIG_DIR.toUri().toString());
    }

    @Test
    @DisplayName("Cấu hình chỉ trả cho client có mật khẩu")
    void config_requiresBasicAuth() {
        assertThat(restTemplate.getForEntity("/auth-service/default", String.class).getStatusCode())
                .isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(
                        restTemplate
                                .withBasicAuth("config", "sai")
                                .getForEntity("/auth-service/default", String.class)
                                .getStatusCode())
                .isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @DisplayName("Service nhận cấu hình riêng và cấu hình dùng chung từ thư mục cấu hình")
    void config_servesSharedAndServiceFiles() {
        ResponseEntity<String> response =
                restTemplate
                        .withBasicAuth("config", "test-secret")
                        .getForEntity("/auth-service/default", String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        DocumentContext body = JsonPath.parse(response.getBody());
        List<String> sharedValues = body.read("$.propertySources[*].source['sqljudge.shared']");
        List<String> serviceValues = body.read("$.propertySources[*].source['sqljudge.owner']");
        assertThat(sharedValues).containsExactly("everyone");
        assertThat(serviceValues).containsExactly("auth");
        assertThat(response.getBody()).contains("${MYSQL_AUTH_PASSWORD}");
    }

    @Test
    @DisplayName("Health trên cổng quản trị không cần mật khẩu")
    void health_isOpenOnManagementPort() {
        ResponseEntity<String> health =
                restTemplate.getForEntity(
                        "http://localhost:" + managementPort + "/actuator/health", String.class);

        assertThat(health.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(health.getBody()).contains("UP");
    }

    private static Path configDirectory() {
        try {
            Path directory = Files.createTempDirectory("sqljudge-config");
            Files.writeString(directory.resolve("application.yml"), "sqljudge.shared: everyone\n");
            Files.writeString(
                    directory.resolve("auth-service.yml"),
                    "sqljudge.owner: auth\nsqljudge.password: ${MYSQL_AUTH_PASSWORD}\n");
            return directory;
        } catch (IOException error) {
            throw new UncheckedIOException(error);
        }
    }
}
