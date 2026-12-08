package com.sqljudge.discovery.integration;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalManagementPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
            "management.server.port=0",
            "DISCOVERY_USERNAME=discovery",
            "DISCOVERY_PASSWORD=test-secret"
        })
class DiscoveryServerTest {

    @Autowired private TestRestTemplate restTemplate;

    @LocalManagementPort private int managementPort;

    @Test
    @DisplayName("Registry chỉ mở cho client có mật khẩu")
    void registry_requiresBasicAuth() {
        assertThat(restTemplate.getForEntity("/eureka/apps", String.class).getStatusCode())
                .isEqualTo(HttpStatus.UNAUTHORIZED);
        assertThat(
                        restTemplate
                                .withBasicAuth("discovery", "test-secret")
                                .getForEntity("/eureka/apps", String.class)
                                .getStatusCode())
                .isEqualTo(HttpStatus.OK);
        assertThat(
                        restTemplate
                                .withBasicAuth("discovery", "sai")
                                .getForEntity("/eureka/apps", String.class)
                                .getStatusCode())
                .isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @DisplayName("Client có mật khẩu đăng ký được một instance")
    void registry_acceptsRegistration() {
        String instance =
                """
                {"instance": {"instanceId": "auth-1", "hostName": "localhost",
                 "app": "AUTH-SERVICE", "ipAddr": "127.0.0.1", "status": "UP",
                 "port": {"$": 8081, "@enabled": "true"},
                 "dataCenterInfo": {"@class": "com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo",
                  "name": "MyOwn"}}}
                """;
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        ResponseEntity<String> registered =
                restTemplate
                        .withBasicAuth("discovery", "test-secret")
                        .postForEntity(
                                "/eureka/apps/AUTH-SERVICE",
                                new HttpEntity<>(instance, headers),
                                String.class);

        assertThat(registered.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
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
}
