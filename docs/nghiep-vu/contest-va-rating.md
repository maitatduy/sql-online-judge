# Contest, bảng xếp hạng và rating

## Giai đoạn

| Giai đoạn | Người dùng làm được |
|---|---|
| `UPCOMING` - sắp diễn ra | Xem thông tin, đăng ký, huỷ đăng ký. Chưa xem được đề |
| `RUNNING` - đang diễn ra | Người đã đăng ký xem đề, chạy thử, nộp bài, xem bảng xếp hạng trực tiếp. Vẫn đăng ký được |
| `FINISHED` - đã kết thúc | Xem bảng xếp hạng cuối và thay đổi rating. Không đăng ký, không nộp bài |

Thời điểm bắt đầu, kết thúc và thời điểm nộp bài đều lấy theo giờ server. Một tác vụ định kỳ chuyển giai đoạn và phát sự kiện `sqljudge.contest.started` / `sqljudge.contest.finished`.

## Tạo contest (admin)

Admin tạo và sửa contest trong Admin Console: tên, slug, mô tả, thời gian bắt đầu và kết thúc, số phút đóng băng, số phút phạt mỗi lần sai, có tính rating không. Đề được chọn từ các bài sẵn sàng cho contest (bài duyệt dạng `CONTEST_ONLY` hoặc bài công khai), gắn chữ cái A, B, C…

Đề của contest được làm nóng cache trước giờ bắt đầu để tránh dồn tải lúc mở đề.

## Tính điểm (kiểu ICPC)

- Xếp hạng theo **số bài giải được** (nhiều hơn đứng trên), rồi theo **tổng phút phạt** (ít hơn đứng trên).
- Phút phạt của một bài đã AC = số phút từ lúc bắt đầu contest đến lần AC đầu tiên + số lần sai trước đó × số phút phạt của contest.
- Chỉ `WA`, `OM`, `TLE` bị tính là lần sai. `RE`, `FS`, `SE` không bị phạt.
- Bài chưa AC không cộng phút phạt.

Mỗi ô của bảng xếp hạng (người × bài) lưu số lần sai, phút AC và số bài nộp đang chờ chấm.

## Đóng băng bảng xếp hạng

Từ mốc `thời điểm kết thúc - số phút đóng băng`:

- Bài nộp mới vẫn được chấm và lưu.
- Bảng xếp hạng công khai không cập nhật nữa; ô có bài nộp sau mốc hiện là đang chờ.
- Mỗi người vẫn thấy kết quả của chính mình.

Khi contest kết thúc, bảng xếp hạng cuối được ghi vào MySQL (`contest_standings`), là nguồn sự thật.

## Cập nhật trực tiếp

Bảng xếp hạng nằm trên Redis (sorted set) để đọc nhanh. Trình duyệt nhận cập nhật qua SSE (`/api/contests/{slug}/standings/events`), gộp theo nhịp để không bắn quá nhiều sự kiện.

## Rating (Elo)

Chạy một lần sau khi contest có tính rating kết thúc.

- Rating ban đầu: 1500.
- Mỗi người được so với từng đối thủ: hạng cao hơn tính thắng (1), bằng hạng tính hoà (0,5), thấp hơn tính thua (0).
- Điểm kỳ vọng với một đối thủ: `1 / (1 + 10^((rating đối thủ - rating mình) / 400))`.
- Thay đổi rating = `32 × (tổng (thực tế - kỳ vọng)) / số đối thủ`, làm tròn.
- Kết quả lưu vào lịch sử rating, phát sự kiện `sqljudge.contest.rating-updated`; người dùng nhận thông báo thay đổi rating.

Bảng xếp hạng toàn trang (`/leaderboard`) xếp theo rating, kèm lịch sử rating của từng người.

## Công bằng khi thi

- Trợ lý AI bị khoá phía server khi người dùng đang thi contest có rating.
- Trong contest không trả diff kết quả kể cả với testcase công khai.
- Người bị admin cấm thi contest có rating không đăng ký được contest đó.
- Bài viết cộng đồng có thể bị ẩn trong lúc contest diễn ra nếu lộ lời giải (lý do ẩn `CONTEST`); có loại báo cáo riêng cho việc tiết lộ đề contest.
- Khi contest kết thúc, các bài `CONTEST_ONLY` của contest được mở công khai.
