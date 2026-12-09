# Chấm bài và verdict

## Luồng chấm

```
Người học bấm Nộp
   │ POST /api/problems/{problemId}/submissions  (hoặc /api/contests/{slug}/problems/{letter}/submissions)
   ▼
submission-service: lưu bài nộp PENDING, trả 202 + submissionId
   │ outbox → Kafka sqljudge.submission.created
   ▼
judge-worker (scale ngang)
   1. StatementGuard kiểm tra câu lệnh → FS sớm nếu dùng lệnh bị cấm
   2. Lấy gói chấm (đề, dataset snapshot, kết quả mong đợi) từ problem-service
   3. Với từng testcase: tạo schema tạm sb_<uuid> → nạp dữ liệu → chạy SQL → so khớp → xoá schema
   │ Kafka sqljudge.judge.progress (đang chấm n/m), sqljudge.judge.completed
   ▼
submission-service: cập nhật verdict, đẩy SSE tới trình duyệt
   │ outbox → sqljudge.submission.judged
   ├──▶ contest-service: cập nhật bảng xếp hạng (nếu là bài thi)
   └──▶ problem-service: cập nhật thống kê và tiến độ giải bài
```

Trạng thái bài nộp: `PENDING` (đã nhận) → `JUDGING` (đang chấm) → `COMPLETED` (có verdict).

**Chạy thử (Run)** đi cùng đường nhưng qua topic `sqljudge.run.requested` / `sqljudge.run.completed`, chỉ chạy trên dữ liệu mẫu công khai, không tính điểm. Ô SQL trong bài giảng dùng `sqljudge.lesson.run-requested`, Studio dùng `sqljudge.studio.run-requested`.

## Verdict

| Mã | Ý nghĩa | Khi nào |
|---|---|---|
| `AC` | Đúng | Mọi testcase khớp |
| `WA` | Sai dữ liệu | Số cột khác, tên cột khác (khi đề yêu cầu), hoặc dữ liệu không khớp |
| `OM` | Đúng dữ liệu, sai thứ tự | Đề yêu cầu thứ tự; các dòng khớp nhưng thứ tự khác |
| `TLE` | Quá thời gian | Vượt giới hạn thời gian của testcase |
| `RE` | Lỗi cú pháp hoặc thực thi | Database báo lỗi khi chạy; thông báo lỗi đã được lọc |
| `FS` | Dùng lệnh bị cấm | Câu lệnh không nằm trong danh sách đề cho phép (mặc định chỉ `SELECT`/`WITH`) |
| `SE` | Lỗi hạ tầng chấm | Sandbox lỗi, mất kết nối. Chỉ admin thấy; bài tự được đưa lại hàng đợi tối đa 2 lần |

Chấm dừng ở testcase sai đầu tiên. Kết quả lưu: verdict, testcase sai đầu tiên, thời gian chạy lớn nhất, số dòng, phiên bản engine.

## So khớp kết quả

1. Lỗi khi chạy → `RE`.
2. Số cột khác → `WA`.
3. Tên cột chỉ so khi đề bật so tên cột.
4. Chuẩn hoá giá trị: `NULL` khác chuỗi `"NULL"`; số thực so với sai số `1e-6`; ngày giờ đưa về ISO-8601 UTC; chuỗi giữ nguyên. Boolean coi như `1`/`0` để các dialect so được với nhau.
5. Đề yêu cầu thứ tự: so tuần tự; đúng tập dòng mà sai thứ tự → `OM`.
6. Đề không yêu cầu thứ tự: so multiset (dòng trùng vẫn được đếm).

## Giới hạn

| Giới hạn | Mặc định |
|---|---|
| Thời gian mỗi testcase | 2000 ms (đề đặt được tối đa 6000 ms) |
| Số dòng trả về | 10.000 |
| Kích thước kết quả | 5 MB |
| Số câu lệnh mỗi bài nộp | 1 với bài SELECT, tối đa 20 với bài DML |
| Độ dài code | 64 KB |
| Nộp bài | 6 lần mỗi phút mỗi người |
| Chạy thử | 20 lần mỗi phút mỗi người |

## An toàn sandbox

- Sandbox là các container database riêng trong network Docker riêng, không ra Internet, không thấy database ứng dụng. SQLite chạy trong `judge-worker` trên file tạm.
- Mỗi lần chạy dùng một schema tạm tên ngẫu nhiên, xoá ngay sau khi chấm kể cả khi lỗi. Schema mồ côi bị dọn định kỳ.
- SQL người dùng chạy bằng tài khoản quyền tối thiểu: chỉ `SELECT` trên schema tạm với bài truy vấn, không tạo database, không đọc file hệ thống, không cài extension.
- `StatementGuard` chỉ để báo lỗi sớm và dễ hiểu; rào chắn thật là quyền database và sự cô lập container.

## Bảo vệ testcase

- Testcase ẩn: chỉ trả verdict, số thứ tự testcase, thời gian. Không trả dữ liệu, không diff, không số dòng mong đợi.
- Testcase công khai: được trả diff kết quả (trừ trong contest).
- Thông báo lỗi database được lọc bỏ tên schema tạm, đường dẫn, host.

## Chấm lại

- Admin chấm lại một bài nộp, hoặc chấm lại mọi bài nộp của một bài tập (theo đợt, có trạng thái `RUNNING` / `FINISHED`).
- Chấm lại đi qua topic riêng `sqljudge.submission.rejudge-requested`, ưu tiên thấp hơn bài nộp mới.
- Kết quả mong đợi tính sẵn khi xuất bản bài; worker so với kết quả này, không chạy lại đáp án chuẩn mỗi lần chấm.
