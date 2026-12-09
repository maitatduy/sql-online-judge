# contest-service

Contest, đăng ký, bảng xếp hạng và rating. Cổng 8085, cổng quản trị 9085, database `sqljudge_contest`.

## Trách nhiệm

- Tạo, sửa, xoá contest và chọn đề (admin).
- Đăng ký, kiểm tra quyền xem đề và nộp bài theo giờ server.
- Chuyển giai đoạn `UPCOMING` → `RUNNING` → `FINISHED` bằng tác vụ định kỳ, phát sự kiện bắt đầu và kết thúc; làm nóng cache đề trước giờ bắt đầu.
- Tính bảng xếp hạng kiểu ICPC từ sự kiện bài đã chấm, có đóng băng; lưu trên Redis (sorted set và hash ô), đẩy qua SSE.
- Khi kết thúc: ghi bảng cuối vào MySQL, tính rating Elo một lần cho contest có rating.
- Bảng xếp hạng toàn trang theo rating và lịch sử rating.

## Dữ liệu

| Bảng | Nội dung |
|---|---|
| `contests` | Thông tin, thời gian, số phút đóng băng, phút phạt, có tính rating |
| `contest_problems` | Đề của contest và chữ cái |
| `contest_registrations` | Người đăng ký |
| `contest_attempts`, `contest_cells` | Từng lần nộp và trạng thái ô (người × bài) |
| `contest_standings` | Bảng xếp hạng cuối |
| `user_ratings`, `contest_rating_changes` | Rating hiện tại và lịch sử thay đổi |
| `outbox_events` | Sự kiện chờ phát |

Redis: `sqljudge:contest:standings:{contestId}` (sorted set), `sqljudge:contest:cells:{contestId}` (hash), giữ đến khi contest kết thúc + 7 ngày.

## API

| Nhóm | Endpoint |
|---|---|
| Công khai | `GET /api/contests`, `GET /api/contests/{slug}`, `GET /api/contests/{slug}/rating-changes`, `GET /api/contests/{slug}/standings`, `GET .../standings/events` (SSE), `GET /api/leaderboard`, `GET /api/leaderboard/{userId}`, `.../history` |
| Người thi | `GET/POST/DELETE /api/contests/{slug}/registration`, `GET /api/contests/{slug}/problems`, `GET /api/contests/{slug}/problems/{letter}`, `GET .../standings/me` |
| Admin | `GET/POST /api/admin/contests`, `GET/PUT/DELETE /api/admin/contests/{contestId}`, `PUT .../problems` |
| Nội bộ | `GET /internal/contests/{slug}/problems/{letter}/entry` (quyền nộp bài), `GET /internal/contests/problem-usage/{problemId}`, `GET /internal/contests/rated-participation/{userId}` (khoá AI) |

## Sự kiện

| Phát | Nhận |
|---|---|
| `contest.started`, `contest.finished`, `contest.rating-updated` | `submission.judged` |

## Phụ thuộc

Gọi `problem-service` (đề và thông tin chấm của bài contest), `auth-service` (tên người dùng, hạn chế cấm thi).

Luật nghiệp vụ: [Contest, bảng xếp hạng và rating](../nghiep-vu/contest-va-rating.md).
