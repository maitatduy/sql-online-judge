# Luyện tập bài SQL

## Danh sách bài (`/problems`)

- Lọc theo độ khó (`EASY`, `MEDIUM`, `HARD`), chủ đề, trạng thái của mình (đã giải, đã thử, chưa làm); tìm theo tên.
- Mỗi bài hiện số thứ tự, tên, độ khó, chủ đề và tỉ lệ AC.
- Có mục **thử thách hằng ngày** gợi ý bài để luyện mỗi ngày.

## Workspace (`/problems/{slug}`)

Màn hình toàn trang để giải một bài:

| Vùng | Nội dung |
|---|---|
| Đề bài | Mô tả, yêu cầu, ví dụ kết quả, các dialect bài hỗ trợ |
| Schema | Cây bảng và cột của database, xem được dữ liệu mẫu |
| Trình soạn SQL | Monaco Editor có tô màu cú pháp, chọn dialect `POSTGRESQL`, `MYSQL` hoặc `SQLITE`. Code được lưu nháp |
| Kết quả | Bảng kết quả khi chạy thử, verdict và diff khi nộp |
| Tab phụ | Lịch sử bài nộp của mình, lời giải chính thức, thảo luận, trợ lý AI |

### Chạy thử và nộp bài

- **Chạy thử (Run)**: chạy SQL trên dữ liệu mẫu công khai và xem bảng kết quả. Không tính điểm. Tối đa 20 lần mỗi phút.
- **Nộp (Submit)**: chấm trên mọi testcase. Tối đa 6 lần mỗi phút. Verdict hiện trực tiếp qua SSE, kèm tiến độ "đang chấm testcase n/m". Mất kết nối thì tự kết nối lại hoặc chuyển sang hỏi định kỳ.
- Nếu sai ở testcase công khai: thấy diff giữa kết quả của mình và kết quả mong đợi. Sai ở testcase ẩn: chỉ thấy verdict và số thứ tự testcase.

Ý nghĩa các verdict: xem [Chấm bài và verdict](../nghiep-vu/cham-bai.md).

### Lời giải chính thức

Mở được sau khi AC bài. Trước đó tab hiện trạng thái đã khoá.

## Bài nộp

- Lịch sử bài nộp của mình theo từng bài: thời gian, dialect, verdict, thời gian chạy.
- Xem lại code của bài nộp của mình.

## Tiến độ

- Trang tổng quan (`/dashboard`): số bài đã giải theo độ khó, tiến độ theo chủ đề, lịch hoạt động (heatmap), chuỗi ngày học, bài nộp gần đây.
- Hồ sơ công khai (`/u/{username}`) hiện thống kê bài giải và rating của người dùng.
