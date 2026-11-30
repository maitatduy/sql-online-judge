package com.sqljudge.notification.integration;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class OccurredAtMigrationIntegrationTest extends ContainerSupport {

    private static final int MYSQL_PORT = 3306;
    private static final String DATABASE = "occurred_at_migration";
    private static final String SAVED_AT = "2026-11-30 08:25:57.000000";
    private static final String EVENT_TIME = "2026-11-25 06:02:01.276000";
    private static final long EVENT_MILLIS = 1_795_586_521_276L;

    private JdbcTemplate admin;
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void createDatabase() {
        admin = jdbcFor(MYSQL.getDatabaseName());
        admin.execute("CREATE DATABASE " + DATABASE);
        jdbcTemplate = jdbcFor(DATABASE);
    }

    @AfterEach
    void dropDatabase() {
        admin.execute("DROP DATABASE " + DATABASE);
    }

    @Test
    @DisplayName("Thông báo cũ lấy giờ từ eventId UUIDv7, không đọc được thì giữ giờ đã lưu")
    void migrate_existingNotifications_restoresOccurredAt() {
        migrateTo("2");
        String timedEvent = "%012x7abc8123456789abcdef".formatted(EVENT_MILLIS);
        String futureEvent = "%012x7abc8123456789abcdef".formatted(EVENT_MILLIS * 2);
        String randomEvent = UUID.randomUUID().toString().replace("-", "");
        insert(timedEvent);
        insert(futureEvent);
        insert(randomEvent);

        migrateTo("latest");

        assertThat(occurredAt(timedEvent)).isEqualTo(EVENT_TIME);
        assertThat(occurredAt(futureEvent)).isEqualTo(SAVED_AT);
        assertThat(occurredAt(randomEvent)).isEqualTo(SAVED_AT);
    }

    @Test
    @DisplayName("Bản cũ của service đang chạy vẫn ghi được thông báo sau khi migrate")
    void migrate_oldInstanceInsert_stillWorks() {
        migrateTo("latest");
        String event = UUID.randomUUID().toString().replace("-", "");

        insert(event);

        assertThat(occurredAt(event)).isNotNull();
    }

    private void migrateTo(String version) {
        Flyway.configure()
                .dataSource(jdbcTemplate.getDataSource())
                .locations("classpath:db/migration")
                .target(version)
                .load()
                .migrate();
    }

    private void insert(String eventId) {
        jdbcTemplate.update(
                "INSERT INTO notifications (id, user_id, event_id, type, title, created_at,"
                        + " updated_at) VALUES (UUID_TO_BIN(UUID()), UUID_TO_BIN(UUID()),"
                        + " UNHEX(?), 'PROBLEM_PUBLISHED', 'x', ?, ?)",
                eventId,
                SAVED_AT,
                SAVED_AT);
    }

    private String occurredAt(String eventId) {
        return jdbcTemplate.queryForObject(
                "SELECT CAST(occurred_at AS CHAR) FROM notifications WHERE event_id = UNHEX(?)",
                String.class,
                eventId);
    }

    private static JdbcTemplate jdbcFor(String database) {
        String url =
                "jdbc:mysql://%s:%d/%s?allowPublicKeyRetrieval=true&useSSL=false"
                        .formatted(MYSQL.getHost(), MYSQL.getMappedPort(MYSQL_PORT), database);
        return new JdbcTemplate(new DriverManagerDataSource(url, "root", MYSQL.getPassword()));
    }
}
