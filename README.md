# SQL Judge

Nền tảng học SQL có máy chấm tự động. Người học luyện bài, thi contest, học theo khoá, trao đổi trong cộng đồng và hỏi trợ lý AI. Mọi câu SQL người dùng gửi lên đều chạy trong sandbox cách ly với dữ liệu của hệ thống.

## Tính năng

- **Luyện tập**: danh sách bài theo độ khó và chủ đề, workspace có trình soạn SQL, chạy thử trên dữ liệu mẫu, nộp bài và nhận verdict theo thời gian thực.
- **Máy chấm đa dialect**: PostgreSQL 16, MySQL 8 và SQLite 3, verdict `AC`, `WA`, `OM`, `TLE`, `RE`, `FS`, `SE`.
- **Contest**: đăng ký, sảnh chờ, bảng xếp hạng ICPC cập nhật trực tiếp, đóng băng bảng xếp hạng, rating Elo sau mỗi contest.
- **Khoá học**: chương, bài giảng có ô SQL chạy được, quiz, theo dõi tiến độ.
- **Cộng đồng**: bài viết, lời giải, bình luận, thả tim, báo cáo vi phạm và kiểm duyệt.
- **Trợ lý AI**: gợi ý từng bước khi chưa AC, tối ưu code sau khi AC, tự khoá khi đang thi contest tính rating, server kiểm tra lại để chặn câu trả lời lộ đáp án.
- **Problem Studio**: soạn đề, quản lý dataset và testcase, kiểm tra đáp án chuẩn trên mọi dialect, gửi duyệt.
- **Admin Console**: quản lý người dùng, bài tập, contest, máy chấm, chấm lại, hội thoại AI bị chặn, nhật ký thao tác.

## Kiến trúc

```
Trình duyệt ── Next.js ── api-gateway ──┬── auth-service
                                        ├── problem-service
                                        ├── submission-service ── Kafka ── judge-worker ── sandbox
                                        ├── learning-service
                                        ├── contest-service
                                        ├── community-service
                                        ├── ai-service ── Google Gemini
                                        └── notification-service
```

- Mỗi service sở hữu một database MySQL riêng, không đọc dữ liệu của service khác.
- Service báo tin cho nhau qua Kafka, sự kiện được ghi bằng transactional outbox để không mất khi Kafka lỗi.
- Nộp bài trả `202` ngay, `judge-worker` chấm nền và đẩy verdict về trình duyệt qua SSE.
- Redis dùng cho rate limit, hạn mức AI, bảng xếp hạng contest và phát tin giữa các instance.

| Service | Cổng | Vai trò |
|---|---|---|
| `api-gateway` | 8080 | Định tuyến, xác thực JWT, rate limit, CORS |
| `auth-service` | 8081 | Tài khoản, đăng nhập, OAuth GitHub và Google, hồ sơ |
| `problem-service` | 8082 | Bài tập, dataset, testcase, duyệt bài, thống kê |
| `submission-service` | 8083 | Nhận bài nộp, chạy thử, SSE verdict, chấm lại |
| `learning-service` | 8084 | Khoá học, bài giảng, quiz, tiến độ |
| `contest-service` | 8085 | Contest, bảng xếp hạng, rating |
| `community-service` | 8086 | Bài viết, bình luận, báo cáo |
| `ai-service` | 8087 | Trợ lý AI, hạn mức, kiểm duyệt câu trả lời |
| `notification-service` | 8088 | Email và thông báo trong ứng dụng |
| `judge-worker` | 9089 | Chấm bài trong sandbox, không có database ứng dụng |
| `discovery-server` | 8761 | Eureka |
| `config-server` | 8888 | Cấu hình tập trung |

## Công nghệ

- **Backend**: Java 17, Spring Boot 3, Spring Cloud Gateway, Spring Security, JPA, Flyway, OpenFeign, Resilience4j.
- **Dữ liệu**: MySQL 8, Redis, Apache Kafka.
- **Máy chấm**: JSqlParser, sandbox PostgreSQL, MySQL, SQLite với tài khoản chỉ đọc, schema tạm và giới hạn thời gian, số dòng.
- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, Monaco Editor.
- **Kiểm thử**: JUnit 5, Testcontainers, Vitest, Testing Library, MSW, Playwright.
- **Vận hành**: Docker Compose, GitHub Actions, Micrometer, Prometheus.

## Cấu trúc thư mục

```
backend/     Spring Boot microservices và common-lib dùng chung
frontend/    Ứng dụng Next.js cho trang công khai, workspace và admin
infra/       Docker Compose, khởi tạo MySQL và sandbox
.github/     Workflow CI
```

## Chạy dự án

Yêu cầu: Docker Desktop, máy có từ 12 GB RAM để chạy toàn bộ hệ thống. Máy 8 GB nên chỉ bật các service cần dùng.

1. Tạo file cấu hình rồi điền đủ mọi biến:

   ```bash
   cp infra/.env.example infra/.env
   ```

2. Build và chạy toàn bộ hệ thống:

   ```bash
   docker compose -f infra/docker-compose.dev.yml --profile app up -d --build --wait
   ```

3. Mở http://localhost:3000.

Chỉ bật một nhóm service, Compose tự kéo theo phần phụ thuộc:

```bash
docker compose -f infra/docker-compose.dev.yml --profile app up -d --wait frontend api-gateway auth-service problem-service submission-service judge-worker
```

Tắt hệ thống, dữ liệu vẫn được giữ trong volume:

```bash
docker compose -f infra/docker-compose.dev.yml --profile app down
```

### Phát triển từng phần

Chỉ chạy hạ tầng gồm MySQL, Redis, Kafka, Mailpit và sandbox:

```bash
docker compose -f infra/docker-compose.dev.yml up -d
```

Chạy một service backend với profile `dev`:

```bash
cd backend
./mvnw install -DskipTests
./mvnw -pl auth-service spring-boot:run
```

Chạy frontend:

```bash
cd frontend
npm ci
npm run dev
```

## Kiểm thử

```bash
cd backend && ./mvnw verify
cd frontend && npm run lint && npm run typecheck && npm run test
cd frontend && npm run test:e2e
```

Integration test backend dùng Testcontainers nên cần Docker đang chạy. CI chạy định dạng, lint, kiểm tra kiểu, unit test, integration test, E2E smoke và quét lỗ hổng phụ thuộc trên mỗi pull request.

## Bảo mật máy chấm

- Sandbox là các container database riêng trong network không có Internet, không thấy database ứng dụng.
- Mỗi lần chạy dùng schema và tài khoản tạm tên ngẫu nhiên, chỉ có quyền đọc, bị xoá ngay sau khi chấm.
- Giới hạn thời gian mỗi testcase, số dòng và dung lượng kết quả.
- Testcase ẩn chỉ trả verdict và số thứ tự, không trả dữ liệu hay diff.
- Thông báo lỗi database được lọc bỏ tên schema tạm, host và đường dẫn trước khi trả cho người dùng.

## Giấy phép

Phát hành theo giấy phép MIT, xem file `LICENSE`.
