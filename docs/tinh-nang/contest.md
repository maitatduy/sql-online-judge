# Contest và bảng xếp hạng

## Danh sách contest (`/contests`)

Contest chia theo đang diễn ra, sắp diễn ra và đã kết thúc. Mỗi contest hiện thời gian, số bài, số người đăng ký, có tính rating hay không.

## Sảnh chờ (`/contests/{slug}`)

- Thông tin contest, luật tính điểm, đồng hồ đếm ngược.
- Nút đăng ký hoặc huỷ đăng ký. Đăng ký được đến khi contest kết thúc.
- Khi contest bắt đầu: danh sách bài A, B, C… cùng trạng thái của mình ở từng bài.

## Làm bài thi (`/contests/{slug}/problems/{letter}`)

Workspace giống luyện tập, khác ở chỗ:

- Chỉ người đã đăng ký mới xem đề và nộp bài, và chỉ trong giờ thi.
- Không có diff kết quả, kể cả testcase công khai.
- Trợ lý AI bị khoá với contest có rating.

## Bảng xếp hạng (`/contests/{slug}/standings`)

- Cập nhật trực tiếp. Mỗi ô hiện số lần sai và phút AC.
- Xếp theo số bài giải được, rồi tổng phút phạt.
- Trong thời gian đóng băng cuối contest, bảng công khai dừng cập nhật; dòng của mình vẫn thấy kết quả thật.
- Sau khi kết thúc: bảng cuối và thay đổi rating của từng người.

Chi tiết cách tính: [Contest, bảng xếp hạng và rating](../nghiep-vu/contest-va-rating.md).

## Bảng xếp hạng toàn trang (`/leaderboard`)

Xếp hạng người dùng theo rating, xem lịch sử rating qua các contest.
