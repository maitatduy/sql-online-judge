# api-gateway

Cửa vào duy nhất cho trình duyệt. Spring Cloud Gateway (reactive), cổng 8080, cổng quản trị 9080. Không có database.

## Trách nhiệm

- **Định tuyến** `/api/**` tới đúng service theo đường dẫn (khai báo trong `application.yml`). Không định tuyến `/internal/**` và `/actuator/**`.
- **Xác thực JWT**: kiểm tra chữ ký RS256 bằng khoá công khai lấy từ `auth-service` (`/internal/jwks`). Token hết hạn hoặc sai chữ ký trả `401`.
- **Chặn phiên bị thu hồi**: đọc Redis `sqljudge:auth:revoked-session:{sessionId}` và `sqljudge:auth:revoked-user:{userId}`; access token thuộc phiên hoặc người dùng đã bị thu hồi bị từ chối ngay.
- **Rate limit** trên Redis.
- **CORS** chỉ cho origin của frontend (`CORS_ALLOWED_ORIGINS`), có credentials.

## Định tuyến

| Service | Đường dẫn |
|---|---|
| auth-service | `/api/auth/**`, `/api/users/**`, `/api/account/**`, `/api/role-invitations/**`, `/api/admin/users/**`, `/api/admin/user-summary`, `/api/admin/user-exports`, `/api/admin/audit-log/**`, `/api/admin/role-invitations/**` |
| problem-service | `/api/problems/**`, `/api/tags`, `/api/solved-summaries/**`, `/api/studio/**` (trừ phần khoá học), `/api/admin/problems/**`, `/api/admin/tags/**` |
| submission-service | `/api/problems/*/submissions`, `/api/problems/*/runs`, `/api/contests/*/problems/*/submissions`, `/api/contests/*/problems/*/runs`, `/api/submissions/**`, `/api/runs/**`, `/api/admin/submissions/**`, `/api/admin/judge/**`, `/api/admin/problems/*/rejudge` |
| learning-service | `/api/courses/**`, `/api/lesson-cells/**`, `/api/lesson-runs/**`, `/api/enrollments`, `/api/learning/**`, `/api/studio/courses/**`, `/api/studio/chapters/**`, `/api/studio/lessons/**`, `/api/studio/cells/**`, `/api/studio/quiz-questions/**`, `/api/admin/courses/**` |
| contest-service | `/api/contests/**`, `/api/leaderboard/**`, `/api/admin/contests/**` |
| community-service | `/api/community/**`, `/api/admin/reports/**` |
| ai-service | `/api/ai/**`, `/api/admin/ai/**` |
| notification-service | `/api/notifications/**`, `/api/admin/announcements/**` |

Thứ tự route quan trọng: các route cụ thể của `submission-service` đứng trước `/api/problems/**` của `problem-service`.

## Rate limit

| Chính sách | Đường dẫn | Khoá | Giới hạn |
|---|---|---|---|
| login | `/api/auth/login` | IP | 10 / phút |
| register | `/api/auth/register` | IP | 5 / phút |
| email-verification | `/api/auth/email-verification/**` | IP | 10 / phút |
| password-reset | `/api/auth/password-reset/**` | IP | 5 / phút |
| submit | `/api/problems/*/submissions` | người dùng | 6 / phút |
| run | `/api/problems/*/runs` | người dùng | 20 / phút |
| lesson-run | `/api/lesson-cells/*/runs` | người dùng | 20 / phút |

Vượt giới hạn trả `429` kèm header `Retry-After`.

## Biến môi trường chính

`*_SERVICE_URL` (địa chỉ từng service), `REDIS_*`, `CORS_ALLOWED_ORIGINS`, `AUTH_SERVICE_URL` (lấy JWKS).
