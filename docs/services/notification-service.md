# notification-service

Thông báo trong app, email và thông báo chung. Cổng 8088, cổng quản trị 9088, database `sqljudge_notification`.

## Trách nhiệm

- Biến sự kiện của các service khác thành thông báo cho người dùng liên quan.
- Gửi email theo tuỳ chọn của người dùng.
- Đếm thông báo chưa đọc, đánh dấu đã đọc.
- Tuỳ chọn nhận thông báo theo từng loại.
- Thông báo chung do admin gửi tới mọi người dùng đang hoạt động.

## Loại thông báo

| Loại | Nguồn |
|---|---|
| `COMMENT_REPLY` | `sqljudge.community.commented` |
| `CONTENT_REMOVED` | `sqljudge.community.report-resolved` (khi nội dung bị gỡ) |
| `PROBLEM_PUBLISHED` | `sqljudge.problem.published` |
| `RATING_CHANGED` | `sqljudge.contest.rating-updated` |
| `ANNOUNCEMENT` | Admin gửi qua `/api/admin/announcements` |

## Dữ liệu

| Bảng | Nội dung |
|---|---|
| `notifications` | Thông báo của từng người, đã đọc hay chưa |
| `notification_preferences` | Tuỳ chọn theo loại |
| `announcements` | Thông báo chung đã gửi |

## API

| Nhóm | Endpoint |
|---|---|
| Người dùng | `GET /api/notifications`, `GET /api/notifications/unread-count`, `POST /api/notifications/{notificationId}/read`, `POST /api/notifications/read-all`, `GET/PUT /api/notifications/preferences` |
| Admin | `GET/POST /api/admin/announcements` |

## Phụ thuộc

Gọi `auth-service` để lấy email liên hệ và danh sách người dùng đang hoạt động. Gửi email qua SMTP (`MAIL_*`, Mailpit khi dev).
