# Studio cho người ra đề

Studio (`/studio`) dành cho `SETTER` và `ADMIN`. Setter chỉ thấy và sửa nội dung của mình.

## Database (`/studio/databases`)

Database là bộ bảng và dữ liệu dùng chung cho nhiều bài.

- Tạo database bằng cách khai báo bảng và cột theo kiểu logic (`INTEGER`, `DECIMAL`, `TEXT`, `DATE`, `TIMESTAMP`, `BOOLEAN`), hoặc dán script SQL `CREATE TABLE` / `INSERT` để hệ thống tự đọc schema và dữ liệu.
- Tạo nhiều **variant** dữ liệu trên cùng schema, sửa dữ liệu từng bảng theo dạng bảng tính hoặc CSV.
- **Đóng băng** database khi dùng để chấm: phiên bản đã đóng băng không đổi nữa; sửa tiếp sẽ tạo phiên bản mới.

## Bài tập (`/studio/problems`)

Danh sách bài của mình, đếm theo trạng thái. Soạn một bài qua các bước:

| Bước | Trang | Nội dung |
|---|---|---|
| Đề bài | `/studio/problems/{id}/statement` | Tiêu đề, slug, độ khó, chủ đề, nội dung Markdown |
| Database | `/studio/problems/{id}/database` | Chọn database và các variant làm testcase công khai, ẩn |
| Đáp án | `/studio/problems/{id}/answer` | Viết đáp án chuẩn, cấu hình chấm (dialect, thứ tự, tên cột, câu lệnh cho phép), chạy thử SQL, **kiểm tra đáp án** trên mọi dialect và testcase |
| Xuất bản | `/studio/problems/{id}/publish` | Xem lại điều kiện còn thiếu và gửi duyệt |

Sau khi gửi, bài bị khoá sửa đến khi admin duyệt hoặc yêu cầu sửa. Bài đã xuất bản sửa qua **bản sửa** riêng.

Luật chi tiết: [Vòng đời bài tập](../nghiep-vu/vong-doi-bai-tap.md).

## Khoá học (`/studio/courses`)

- Tạo khoá, thêm chương và bài giảng, sắp xếp thứ tự.
- Soạn bài giảng (`/studio/courses/{id}/lessons/{lessonId}`): ô Markdown, ảnh, ô SQL chạy được trên database của một bài tập, câu hỏi quiz nhiều lựa chọn.
- Gửi duyệt; sửa khoá đang xuất bản bằng bản nháp mới.

Luật chi tiết: [Vòng đời khoá học](../nghiep-vu/vong-doi-khoa-hoc.md).
