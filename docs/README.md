# Tài liệu SQL Judge

SQL Judge là nền tảng học và luyện SQL có máy chấm tự động. Người học giải bài SQL trên dữ liệu thật, thi đấu trong contest có xếp hạng và rating, học theo khoá học có ô SQL chạy được, thảo luận trong cộng đồng và hỏi trợ lý AI. Người ra đề soạn bài và khoá học trong Studio, admin duyệt nội dung và vận hành hệ thống trong Admin Console.

## Đọc theo nhu cầu

| Bạn muốn | Đọc |
|---|---|
| Biết hệ thống làm được gì | [Tính năng](tinh-nang/) |
| Hiểu luật nghiệp vụ (chấm bài, ra đề, contest, phân quyền) | [Nghiệp vụ](nghiep-vu/) |
| Sửa code một service | [Service](services/) |
| Chạy hệ thống trên máy | [Chạy hệ thống](chay-he-thong.md) |

### Tính năng (cho người dùng và người vận hành)

- [Luyện tập bài SQL](tinh-nang/luyen-tap.md) - danh sách bài, workspace, chạy thử, nộp bài, lời giải
- [Contest và bảng xếp hạng](tinh-nang/contest.md)
- [Khoá học](tinh-nang/khoa-hoc.md)
- [Cộng đồng](tinh-nang/cong-dong.md)
- [Trợ lý AI](tinh-nang/tro-ly-ai.md)
- [Tài khoản, hồ sơ và thông báo](tinh-nang/tai-khoan-va-thong-bao.md)
- [Studio cho người ra đề](tinh-nang/studio.md)
- [Admin Console](tinh-nang/admin-console.md)

### Nghiệp vụ

- [Vai trò và phân quyền](nghiep-vu/vai-tro-va-phan-quyen.md)
- [Chấm bài và verdict](nghiep-vu/cham-bai.md)
- [Vòng đời bài tập: ra đề, duyệt, xuất bản](nghiep-vu/vong-doi-bai-tap.md)
- [Vòng đời khoá học](nghiep-vu/vong-doi-khoa-hoc.md)
- [Contest, bảng xếp hạng và rating](nghiep-vu/contest-va-rating.md)
- [Kiểm duyệt cộng đồng](nghiep-vu/kiem-duyet.md)
- [Chính sách trợ lý AI](nghiep-vu/chinh-sach-ai.md)

### Service

| Service | Cổng API | Cổng quản trị | Database | Vai trò |
|---|---|---|---|---|
| [api-gateway](services/api-gateway.md) | 8080 | 9080 | - | Cửa vào duy nhất: định tuyến, xác thực JWT, rate limit, CORS |
| [auth-service](services/auth-service.md) | 8081 | 9081 | `sqljudge_auth` | Tài khoản, đăng nhập, phiên, quản lý người dùng, nhật ký admin |
| [problem-service](services/problem-service.md) | 8082 | 9082 | `sqljudge_problem` | Bài tập, dataset, testcase, Studio ra đề, duyệt bài |
| [submission-service](services/submission-service.md) | 8083 | 9083 | `sqljudge_submission` | Nhận bài nộp, chạy thử, phát job chấm, verdict, chấm lại |
| [judge-worker](services/judge-worker.md) | 9089 | 9089 | không có | Chạy SQL trong sandbox và so khớp kết quả |
| [learning-service](services/learning-service.md) | 8084 | 9084 | `sqljudge_learning` | Khoá học, bài giảng, quiz, tiến độ |
| [contest-service](services/contest-service.md) | 8085 | 9085 | `sqljudge_contest` | Contest, đăng ký, bảng xếp hạng, rating |
| [community-service](services/community-service.md) | 8086 | 9086 | `sqljudge_community` | Bài viết, bình luận, vote, báo cáo vi phạm |
| [ai-service](services/ai-service.md) | 8087 | 9087 | `sqljudge_ai` | Trợ lý AI (Gemini), hạn mức, chặn lộ đáp án |
| [notification-service](services/notification-service.md) | 8088 | 9088 | `sqljudge_notification` | Thông báo trong app, email, thông báo chung |
| [discovery-server](services/discovery-server.md) | 8761 | 9761 | - | Eureka, nơi các service đăng ký |
| [config-server](services/config-server.md) | 8888 | 9888 | - | Cấu hình tập trung từ thư mục `infra/config/` |

## Kiến trúc tổng quan

```
Trình duyệt (Next.js 15, cổng 3000)
        │  REST + SSE, Authorization: Bearer <JWT>
        ▼
   api-gateway (8080) ── Redis (rate limit, phiên bị thu hồi)
        │
        ├── auth-service ─────────┐
        ├── problem-service ──────┤
        ├── submission-service ───┤
        ├── learning-service ─────┼── MySQL 8 (mỗi service một database)
        ├── contest-service ──────┤
        ├── community-service ────┤
        ├── ai-service ───────────┤── Google Gemini
        └── notification-service ─┘── SMTP (Mailpit khi dev)

   Kafka: các service trao đổi sự kiện qua outbox
        submission-service ──job chấm──▶ judge-worker ──▶ sandbox PostgreSQL 16 / MySQL 8 / SQLite 3
```

Nguyên tắc chính:

- **Mỗi service sở hữu dữ liệu của mình.** Không service nào đọc database của service khác. Cần dữ liệu ngay thì gọi API nội bộ `/internal/...` qua OpenFeign (có timeout, circuit breaker); báo một việc đã xảy ra thì phát sự kiện Kafka.
- **Sự kiện đi qua outbox.** Service ghi bản ghi vào bảng `outbox_events` cùng transaction với dữ liệu nghiệp vụ, tác vụ nền mới đẩy lên Kafka. Nhờ vậy không mất sự kiện khi Kafka lỗi.
- **Nhận bài tách khỏi chấm bài.** `submission-service` lưu bài nộp và trả ngay `202`; Kafka làm hàng đợi; `judge-worker` chấm và trả kết quả. Contest đông người vẫn nhận bài được dù chấm chậm.
- **SQL người dùng là code không tin cậy.** Chỉ chạy trong sandbox tách biệt, tài khoản quyền tối thiểu, có giới hạn thời gian và số dòng. Testcase ẩn và đáp án chuẩn không bao giờ lộ ra response, log hay trợ lý AI.

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Backend | Java 17, Spring Boot 3, Spring Cloud Gateway, Eureka, Config Server, Spring Data JPA, Flyway, MapStruct, OpenFeign + Resilience4j |
| Dữ liệu | MySQL 8 (mỗi service một database), Redis, Kafka |
| Máy chấm | Sandbox PostgreSQL 16, MySQL 8, SQLite 3; JSqlParser để kiểm tra câu lệnh |
| Frontend | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, Monaco Editor |
| AI | Google Gemini qua REST, chỉ gọi từ `ai-service` |
| Ảnh | Cloudinary (avatar, ảnh trong bài giảng) |
| Kiểm thử | JUnit 5, Testcontainers, Vitest, MSW, Playwright |

## Từ vựng

| Từ | Nghĩa |
|---|---|
| Verdict | Kết quả chấm: `AC` đúng, `WA` sai dữ liệu, `OM` đúng dữ liệu sai thứ tự, `TLE` quá thời gian, `RE` lỗi cú pháp hoặc thực thi, `FS` dùng lệnh bị cấm, `SE` lỗi hạ tầng chấm |
| Dialect | Hệ quản trị chạy bài: `POSTGRESQL`, `MYSQL`, `SQLITE` |
| Dataset | Bộ bảng và dữ liệu dùng để chấm một bài; có phiên bản và các variant |
| Testcase | Một variant dữ liệu kèm kết quả mong đợi; có testcase công khai và testcase ẩn |
| Editorial | Lời giải chính thức của bài |
| Run | Chạy thử trên dữ liệu mẫu, không tính điểm |
| Submission | Bài nộp được chấm trên mọi testcase |
| Studio | Khu vực soạn bài tập, dataset và khoá học của người ra đề |
