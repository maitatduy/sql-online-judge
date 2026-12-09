# Admin Console

Admin Console (`/admin`) dành cho `ADMIN`; trang Báo cáo vi phạm mở thêm cho `MODERATOR`. Giao diện chỉ là lớp trải nghiệm; mọi API admin đều kiểm tra lại vai trò ở service.

| Trang | Đường dẫn | Làm được |
|---|---|---|
| Tổng quan | `/admin` | Số liệu chính: người dùng, bài nộp theo tháng, phân bố verdict, trạng thái máy chấm, việc chờ xử lý |
| Người dùng | `/admin/users` | Tìm, lọc, tạo tài khoản; đổi vai trò, khoá hàng loạt; xuất danh sách email |
| Chi tiết người dùng | `/admin/users/{username}` | Sửa tên, đổi avatar, khoá 7 ngày / 30 ngày / vĩnh viễn, mở khoá, gửi lại email xác minh hoặc đặt lại mật khẩu, thu hồi phiên, hạn chế (hạn mức AI, cấm thi contest có rating), ghi chú nội bộ, lịch sử vi phạm, xoá mềm và khôi phục, gửi lời mời vai trò |
| Báo cáo vi phạm | `/admin/reports` | Báo cáo gom theo đối tượng; bỏ qua hoặc gỡ nội dung |
| Thông báo và tin nhắn | `/admin/messages` | Gửi thông báo chung tới mọi người dùng |
| Kho bài tập | `/admin/problems` | Lọc mọi bài; sửa, ẩn, khôi phục, xoá, chuyển quyền sở hữu, cập nhật hàng loạt, chấm lại cả bài |
| Duyệt bài tập | `/admin/problem-reviews` | Xem bài chờ duyệt với đề, database, đáp án, kết quả kiểm tra; duyệt, duyệt cho contest, yêu cầu sửa, từ chối |
| Lời giải chính thức | `/admin/solutions` | Lọc bài đã có hoặc chưa có lời giải; soạn và xem trước lời giải Markdown |
| Duyệt khoá học | `/admin/course-reviews` | Xem bản khoá chờ duyệt; duyệt hoặc yêu cầu sửa |
| Khoá học | `/admin/courses` | Danh mục khoá; ẩn, khôi phục, xoá |
| Contest | `/admin/contests` | Tạo, sửa, xoá contest; chọn đề, thời gian, đóng băng, phút phạt, tính rating |
| Bài nộp | `/admin/submissions` | Tìm mọi bài nộp, xem code và kết quả chấm, thống kê, chấm lại một bài nộp |
| Máy chấm | `/admin/judge` | Hàng đợi chấm, trạng thái từng worker (hoạt động, bận, mất kết nối), bài nộp cần chú ý (`SE`, kẹt lâu) |
| Trợ lý AI | `/admin/ai` | Số liệu hôm nay, câu trả lời bị chặn, đọc hội thoại và câu trả lời gốc bị chặn |
| Nhật ký thao tác | `/admin/audit-log` | Mọi thao tác của admin trên tài khoản: ai làm, lúc nào, giá trị cũ và mới; lọc theo người làm, xuất CSV |
