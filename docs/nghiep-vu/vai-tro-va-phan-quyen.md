# Vai trò và phân quyền

## Bốn vai trò

| Vai trò | Ai | Được làm thêm |
|---|---|---|
| `LEARNER` | Mọi tài khoản mới | Giải bài, chạy thử, nộp bài, thi contest, học khoá học, viết bài cộng đồng, hỏi trợ lý AI |
| `SETTER` | Người ra đề | Vào Studio: tạo database (dataset), soạn bài tập, soạn khoá học, gửi duyệt |
| `MODERATOR` | Người kiểm duyệt | Xử lý báo cáo vi phạm, ẩn hoặc xoá bài viết và bình luận cộng đồng, đọc lời giải chính thức và database của mọi bài |
| `ADMIN` | Quản trị viên | Toàn bộ Admin Console: người dùng, duyệt bài và khoá học, contest, máy chấm, báo cáo vi phạm, trợ lý AI, nhật ký thao tác |

Vai trò cao hơn không tự bao gồm quyền của vai trò khác trong mọi chỗ; mỗi API khai báo rõ vai trò được phép (ví dụ Studio cho `SETTER` và `ADMIN`).

## Nhận vai trò

- Đăng ký bằng email hoặc qua Google, GitHub: tài khoản là `LEARNER`.
- Admin đổi vai trò trực tiếp trong trang người dùng, hoặc đổi hàng loạt.
- Admin gửi **lời mời vai trò** qua email. Người nhận mở link, đăng nhập và chọn nhận hoặc từ chối. Lời mời có trạng thái `PENDING`, `ACCEPTED`, `DECLINED`, `EXPIRED`, `REVOKED`; admin thu hồi hoặc gửi lại được.

## Hạn chế tài khoản

Admin áp lên từng người dùng:

| Hạn chế | Tác dụng |
|---|---|
| Khoá tài khoản | 7 ngày, 30 ngày hoặc vĩnh viễn. Mọi phiên bị thu hồi, không đăng nhập được |
| Hạn mức AI riêng | Số tin nhắn AI mỗi ngày của người đó. Hiện mới được lưu, `ai-service` chưa áp dụng (vẫn dùng hạn mức chung) |
| Cấm thi contest có rating | Không đăng ký được contest tính rating |
| Thu hồi phiên | Thu hồi một phiên hoặc mọi phiên đăng nhập; access token đang dùng bị chặn ngay tại gateway |
| Xoá tài khoản | Xoá mềm, khôi phục được |

Mọi thao tác trên tài khoản được ghi vào **Nhật ký thao tác** (ai làm, lúc nào, giá trị cũ và mới).

## Cách kiểm tra quyền

1. **Gateway** xác thực chữ ký JWT (RS256) và chặn token của phiên đã bị thu hồi.
2. **Mỗi service kiểm tra lại** bằng `@PreAuthorize` theo vai trò. Không có endpoint nào chỉ dựa vào gateway.
3. **Quyền sở hữu** kiểm tra trong service: người dùng chỉ xem code bài nộp của mình, chỉ sửa bài viết của mình, setter chỉ sửa bài và khoá học của mình.
4. Với tài nguyên nhạy cảm (bài chưa xuất bản, contest chưa bắt đầu), API trả `404` thay vì `403` để không lộ sự tồn tại.

API nội bộ giữa các service nằm dưới `/internal/...`, yêu cầu vai trò `INTERNAL_SERVICE` và gateway không định tuyến ra ngoài.

## Ai được đọc dữ liệu nhạy cảm

| Dữ liệu | Được đọc |
|---|---|
| Lời giải chính thức (editorial) | Tác giả bài, `MODERATOR`, `ADMIN`, và người đã AC bài |
| Đáp án chuẩn, testcase ẩn | Tác giả bài, `MODERATOR`, `ADMIN` trong Studio; không bao giờ trả cho người học hay trợ lý AI |
| Code bài nộp | Chủ bài nộp, `ADMIN` |
| Câu trả lời gốc bị chặn của AI | `ADMIN` |
