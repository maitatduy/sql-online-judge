# Vòng đời bài tập

## Thành phần của một bài

| Thành phần | Nội dung |
|---|---|
| Đề bài | Tiêu đề, slug, độ khó (`EASY`, `MEDIUM`, `HARD`), chủ đề (tag), nội dung Markdown |
| Database (dataset) | Schema kiểu logic (`INTEGER`, `DECIMAL`, `TEXT`, `DATE`, `TIMESTAMP`, `BOOLEAN`) và dữ liệu từng bảng. Có phiên bản; khi đã đóng băng (freeze) thì bất biến |
| Variant | Các bộ dữ liệu khác nhau trên cùng schema. Mỗi testcase dùng một variant; có variant công khai làm dữ liệu mẫu |
| Đáp án chuẩn | Câu SQL đúng, chạy ra cùng kết quả trên mọi dialect bài hỗ trợ |
| Testcase | Variant + kết quả mong đợi; công khai hoặc ẩn |
| Cấu hình chấm | Dialect hỗ trợ, có yêu cầu thứ tự không, có so tên cột không, câu lệnh cho phép, giới hạn thời gian |
| Lời giải chính thức | Markdown, admin soạn trong trang Lời giải chính thức |

## Trạng thái

```
DRAFT ──gửi duyệt──▶ PENDING_REVIEW ──duyệt──▶ PUBLISHED
  ▲                      │    │
  │                      │    └──từ chối──▶ REJECTED
  └──── CHANGES_REQUESTED ◀──yêu cầu sửa──┘
```

| Trạng thái | Ý nghĩa |
|---|---|
| `DRAFT` | Setter đang soạn |
| `PENDING_REVIEW` | Đã gửi, chờ admin duyệt; setter không sửa được |
| `CHANGES_REQUESTED` | Admin yêu cầu sửa kèm ghi chú; setter sửa rồi gửi lại |
| `REJECTED` | Bị từ chối |
| `PUBLISHED` | Đã xuất bản |

Chỉ xoá được bài ở `DRAFT` hoặc `CHANGES_REQUESTED`.

## Điều kiện gửi duyệt

Studio chặn gửi duyệt khi:

- Bài chưa có đề.
- Bài chưa chọn database.
- Bài chưa có đáp án chuẩn hoặc testcase.
- Lần **kiểm tra đáp án** gần nhất chưa qua. Kiểm tra đáp án chạy đáp án chuẩn trên mọi dialect và mọi testcase trong sandbox (topic `sqljudge.studio.answer-check-requested`), báo `PASSED` hoặc `FAILED` cho từng testcase. Kết quả các dialect lệch nhau thì không qua.

Setter có thể **chạy thử** SQL bất kỳ trên database của bài trong Studio để soạn đáp án.

## Duyệt bài (admin)

| Quyết định | Kết quả |
|---|---|
| Duyệt | `PUBLISHED`, phạm vi hiển thị `PUBLIC`. Phát sự kiện `sqljudge.problem.published`, người dùng nhận thông báo bài mới |
| Duyệt cho contest | `PUBLISHED`, phạm vi `CONTEST_ONLY`: chỉ dùng trong contest, chưa hiện trong danh sách bài |
| Yêu cầu sửa | `CHANGES_REQUESTED` kèm ghi chú |
| Từ chối | `REJECTED` kèm lý do |

Khi xuất bản, hệ thống tính sẵn kết quả mong đợi của từng testcase và lưu kèm checksum để máy chấm dùng.

## Phạm vi hiển thị của bài đã xuất bản

| Phạm vi | Ai thấy |
|---|---|
| `PUBLIC` | Mọi người, trong danh sách bài |
| `CONTEST_ONLY` | Chỉ người thi trong contest dùng bài. Khi contest kết thúc, bài được mở công khai |
| `HIDDEN` | Admin ẩn bài; khôi phục được |

## Sửa bài đã xuất bản

Bài đã xuất bản không sửa trực tiếp. Setter mở một **bản sửa** (revision, trạng thái `EDITING`), soạn xong gửi duyệt (`PENDING_REVIEW`); admin duyệt thì bản sửa thay bản đang chạy, hoặc yêu cầu sửa (`CHANGES_REQUESTED`). Setter huỷ được bản sửa đang soạn. Bài nộp cũ vẫn tham chiếu phiên bản dữ liệu cũ.

## Quản lý kho bài (admin)

- Lọc theo trạng thái, độ khó, chủ đề, tác giả, có lời giải chính thức hay chưa.
- Sửa thông tin, ẩn, khôi phục, xoá, chuyển quyền sở hữu sang setter khác, cập nhật hàng loạt.
- Chấm lại mọi bài nộp của một bài sau khi sửa testcase.
- Soạn lời giải chính thức; lời giải trống nghĩa là chưa có.

## Lời giải chính thức

Trạng thái trả cho người xem: `AVAILABLE` (được đọc), `LOCKED` (có lời giải nhưng người xem chưa AC), `NONE` (chưa có). Tác giả bài, `MODERATOR`, `ADMIN` luôn đọc được.
