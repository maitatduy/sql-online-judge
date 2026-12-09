# Service

Mỗi service là một module Maven trong `backend/`, package gốc `com.sqljudge.<service>`, có database MySQL riêng (trừ gateway, judge-worker, discovery-server, config-server).

## Cấu trúc chung

```
backend/<service>/src/main/java/com/sqljudge/<service>/
├── config/       SecurityConfig, KafkaConfig…
├── controller/   chỉ nhận request, gọi service
├── service/      logic nghiệp vụ, @Transactional
├── repository/   Spring Data JPA
├── entity/       kế thừa BaseEntity (id UUIDv7, cột audit)
├── dto/request/  record + Bean Validation
├── dto/response/
├── client/       OpenFeign gọi API nội bộ của service khác
└── event/        payload Kafka, producer, consumer
src/main/resources/
├── application.yml       cấu hình an toàn, không bật profile nào
├── application-dev.yml   đọc infra/.env, bật Swagger
└── db/migration/         Flyway V<n>__mo_ta.sql
```

`common-lib` cung cấp cho mọi service: `ApiError` và hệ exception, `GlobalExceptionHandler`, `BaseEntity`, `CurrentUser` / `SecurityUtils`, outbox, `Clock` UTC và JPA auditing.

## Bản đồ gọi nhau

| Service | Gọi đồng bộ (Feign, `/internal/...`) | Phát sự kiện | Nhận sự kiện |
|---|---|---|---|
| auth-service | - | - | - |
| problem-service | auth, contest, submission | `problem.published`, `studio.run-requested`, `studio.answer-check-requested` | `submission.judged`, `submission.rejudge-finished`, `contest.finished`, `studio.run-completed`, `studio.answer-testcase-checked` |
| submission-service | auth, contest, problem | `submission.created`, `submission.judged`, `submission.rejudge-requested`, `submission.rejudge-finished`, `run.requested` | `judge.progress`, `judge.completed`, `run.completed`, `judge.heartbeat-sent` |
| judge-worker | problem | `judge.progress`, `judge.completed`, `run.completed`, `lesson.run-completed`, `studio.run-completed`, `studio.answer-testcase-checked`, `judge.heartbeat-sent` | `submission.created`, `submission.rejudge-requested`, `run.requested`, `lesson.run-requested`, `studio.run-requested`, `studio.answer-check-requested` |
| learning-service | problem | `lesson.run-requested` | `lesson.run-completed` |
| contest-service | auth, problem | `contest.started`, `contest.finished`, `contest.rating-updated` | `submission.judged` |
| community-service | auth, contest, problem | `community.reported`, `community.commented`, `community.report-resolved` | `contest.finished` |
| ai-service | auth, community, contest, problem, submission | - | - |
| notification-service | auth | - | `community.commented`, `community.report-resolved`, `problem.published`, `contest.rating-updated` |

Tên topic đầy đủ có tiền tố `sqljudge.`. Sự kiện phát qua bảng `outbox_events`; consumer idempotent (bỏ qua sự kiện đã xử lý).

## Danh sách

- [api-gateway](api-gateway.md)
- [auth-service](auth-service.md)
- [problem-service](problem-service.md)
- [submission-service](submission-service.md)
- [judge-worker](judge-worker.md)
- [learning-service](learning-service.md)
- [contest-service](contest-service.md)
- [community-service](community-service.md)
- [ai-service](ai-service.md)
- [notification-service](notification-service.md)
- [discovery-server](discovery-server.md)
- [config-server](config-server.md)
