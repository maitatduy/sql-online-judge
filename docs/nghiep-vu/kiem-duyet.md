# Kiểm duyệt cộng đồng

## Báo cáo vi phạm

Người dùng đã đăng nhập báo cáo được **bài viết**, **bình luận** hoặc **người dùng**, chọn một lý do:

| Lý do | Nghĩa |
|---|---|
| `SPAM` | Quảng cáo, nội dung rác |
| `OFFENSIVE` | Xúc phạm, công kích |
| `CONTEST_SPOILER` | Tiết lộ lời giải bài đang thi |
| `PLAGIARISM` | Sao chép |
| `OTHER` | Lý do khác, kèm mô tả |

Mỗi báo cáo phát sự kiện `sqljudge.community.reported` để báo cho người kiểm duyệt.

## Tự động ẩn

Khi một bài viết hoặc bình luận có từ **3 báo cáo đang mở** trở lên, nó bị ẩn tạm (lý do ẩn `REPORTS`) cho đến khi có người xử lý.

## Xử lý (MODERATOR, ADMIN)

Trang Báo cáo vi phạm gom báo cáo theo đối tượng bị báo cáo. Người xử lý xem nội dung, các báo cáo và lịch sử vi phạm của tác giả, rồi chọn:

| Hành động | Kết quả |
|---|---|
| Bỏ qua (`DISMISS`) | Báo cáo đóng; nội dung bị ẩn tự động được hiện lại |
| Gỡ (`REMOVE`) | Bài viết bị xoá hoặc bình luận bị gỡ; tác giả nhận thông báo nội dung bị gỡ |

Trạng thái báo cáo: `OPEN` → `RESOLVED` (đã gỡ) hoặc `DISMISSED` (bỏ qua). Kết quả phát sự kiện `sqljudge.community.report-resolved`.

## Khoá thảo luận trong contest

Bài viết và bình luận gắn với một bài tập đang nằm trong contest chưa kết thúc bị ẩn ngay khi đăng (lý do ẩn `CONTEST`). Khi contest kết thúc (`sqljudge.contest.finished`), chúng tự hiện lại.

## Nội dung do người dùng tạo

- Markdown render phía trình duyệt qua thư viện có lọc (rehype-sanitize).
- Link ngoài có `rel="noopener noreferrer nofollow ugc"`.
- Bài viết tối đa 50 KB.
