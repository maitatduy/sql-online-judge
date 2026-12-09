# Tài khoản, hồ sơ và thông báo

## Đăng ký và đăng nhập

- Đăng ký bằng email và mật khẩu (tối thiểu 8 ký tự, không nằm trong danh sách mật khẩu phổ biến), sau đó xác minh email qua link.
- Đăng nhập bằng Google hoặc GitHub. Tài khoản được liên kết theo email đã xác minh.
- Quên mật khẩu: nhận link đặt lại qua email.
- Đăng nhập sai nhiều lần trong thời gian ngắn thì tài khoản bị khoá tạm.

### Phiên đăng nhập

- Access token (JWT) sống 15 phút, nằm trong bộ nhớ trình duyệt.
- Refresh token sống 14 ngày trong cookie `httpOnly`, đổi mới mỗi lần dùng.
- Đăng xuất thu hồi phiên ngay. Admin thu hồi được từng phiên hoặc mọi phiên của một người.

## Hồ sơ

- Trang công khai `/u/{username}`: avatar, tên hiển thị, rating, thống kê bài giải theo độ khó và chủ đề, lịch hoạt động.
- Cài đặt (`/settings`): sửa tên hiển thị và thông tin hồ sơ, đổi avatar (PNG, JPEG, WEBP, lưu trên Cloudinary), đổi mật khẩu, chọn loại thông báo muốn nhận.

## Thông báo (`/notifications`)

| Loại | Khi nào |
|---|---|
| Trả lời bình luận | Có người trả lời bình luận hoặc bài viết của mình |
| Nội dung bị gỡ | Người kiểm duyệt gỡ bài viết hoặc bình luận của mình |
| Bài mới | Có bài tập mới được xuất bản |
| Thay đổi rating | Sau contest có rating |
| Thông báo chung | Admin gửi tới mọi người |

- Số thông báo chưa đọc hiện trên thanh trên cùng; đánh dấu đã đọc từng cái hoặc tất cả.
- Mỗi loại bật hoặc tắt được trong cài đặt.

## Lời mời vai trò

Khi admin mời làm người ra đề hoặc kiểm duyệt, người nhận được email có link `/invitations/{token}` để nhận hoặc từ chối.
