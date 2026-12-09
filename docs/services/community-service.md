# community-service

Bài viết, bình luận, vote, lưu bài và báo cáo vi phạm. Cổng 8086, cổng quản trị 9086, database `sqljudge_community`.

## Trách nhiệm

- Bài viết theo chuyên mục (`QUESTION`, `SOLUTION`, `INTERVIEW`, `BLOG`, `FEEDBACK`), trạng thái `DRAFT` / `PUBLISHED` / `HIDDEN`, tag, gắn bài tập.
- Bình luận lồng nhau, vote bài viết và bình luận, lưu bài.
- Bảng tin theo tab nổi bật, mới, chưa có trả lời, đã lưu.
- Báo cáo vi phạm, tự ẩn khi đủ 3 báo cáo mở, xử lý cho `MODERATOR` / `ADMIN`.
- Ẩn thảo luận của bài đang trong contest, mở lại khi contest kết thúc.

## Dữ liệu

| Bảng | Nội dung |
|---|---|
| `posts`, `post_tags` | Bài viết và tag |
| `comments` | Bình luận (`VISIBLE` / `HIDDEN`) |
| `votes` | Vote của người dùng trên bài viết, bình luận |
| `bookmarks` | Bài đã lưu |
| `reports` | Báo cáo vi phạm và trạng thái |
| `outbox_events` | Sự kiện chờ phát |

## API

| Nhóm | Endpoint |
|---|---|
| Bài viết | `GET/POST /api/community/posts`, `GET/PUT/DELETE /api/community/posts/{postId}`, `GET /api/community/overview` |
| Bình luận và tương tác | `GET/POST /api/community/comments`, `PUT/DELETE /api/community/comments/{commentId}`, `PUT /api/community/votes`, `PUT/DELETE /api/community/posts/{postId}/bookmark` |
| Báo cáo | `POST /api/community/reports` |
| Kiểm duyệt | `GET /api/admin/reports`, `GET /api/admin/reports/{targetType}/{targetId}`, `POST .../resolve` (`MODERATOR`, `ADMIN`) |

## Sự kiện

| Phát | Nhận |
|---|---|
| `community.reported`, `community.commented`, `community.report-resolved` | `contest.finished` |

## Phụ thuộc

Gọi `auth-service` (tên tác giả), `problem-service` (bài tập gắn với bài viết), `contest-service` (bài có đang trong contest không).

Luật nghiệp vụ: [Kiểm duyệt cộng đồng](../nghiep-vu/kiem-duyet.md).
