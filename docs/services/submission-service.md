# submission-service

Nhận bài nộp và chạy thử, phát job chấm, lưu verdict, đẩy kết quả về trình duyệt, chấm lại. Cổng 8083, cổng quản trị 9083, database `sqljudge_submission`.

## Trách nhiệm

- Nhận bài nộp luyện tập và bài nộp contest, kiểm tra quyền (với contest: hỏi `contest-service` người dùng đã đăng ký và contest đang diễn ra). Lưu `PENDING`, trả `202`.
- Nhận yêu cầu chạy thử, lưu vào `code_runs`.
- Phát job chấm qua outbox; nhận tiến độ và kết quả từ `judge-worker`.
- Đẩy trạng thái chấm qua SSE cho trình duyệt.
- Phát `sqljudge.submission.judged` cho contest, problem và các service khác.
- Chấm lại một bài nộp hoặc theo đợt cho cả bài (`rejudge_batches`).
- Theo dõi máy chấm: nhận heartbeat của worker mỗi 10 giây, lưu trạng thái trên Redis (`sqljudge:submission:judge-worker:{workerName}`), hiện hàng đợi và bài nộp cần chú ý cho admin.
- Thống kê bài nộp của người dùng (tổng hợp, lịch hoạt động, gần đây) và cho admin.

## Dữ liệu

| Bảng | Nội dung |
|---|---|
| `submissions` | Bài nộp: người nộp, bài, dialect, code, nguồn `PRACTICE` / `CONTEST`, trạng thái, verdict, testcase sai đầu tiên, thời gian chạy |
| `code_runs` | Lần chạy thử và kết quả |
| `rejudge_batches` | Đợt chấm lại theo bài |
| `outbox_events` | Sự kiện chờ phát |

## API

| Nhóm | Endpoint |
|---|---|
| Nộp bài | `POST /api/problems/{problemId}/submissions`, `POST /api/contests/{slug}/problems/{letter}/submissions` |
| Chạy thử | `POST /api/problems/{problemId}/runs`, `POST /api/contests/{slug}/problems/{letter}/runs`, `GET /api/runs/{runId}` |
| Bài nộp của mình | `GET /api/problems/{problemId}/submissions`, `GET /api/submissions/{submissionId}`, `GET /api/submissions/{submissionId}/code`, SSE theo bài nộp |
| Thống kê | `GET /api/submissions/summary`, `/activity`, `/recent`; công khai `GET /api/submissions/users/{userId}`, `.../activity` |
| Admin | `GET /api/admin/submissions`, `/stats`, `/{submissionId}`, `POST /api/admin/submissions/{submissionId}/rejudge`, `POST/GET /api/admin/problems/{problemId}/rejudge`, `GET /api/admin/judge/queue`, `/workers`, `/attention` |
| Nội bộ | `GET /internal/submissions/accepted-code` (code AC gần nhất cho trợ lý AI), `GET /internal/problems/{problemId}/judging-summary` |

## Sự kiện

| Phát | Nhận |
|---|---|
| `submission.created`, `submission.rejudge-requested`, `run.requested`, `submission.judged`, `submission.rejudge-finished` | `judge.progress`, `judge.completed`, `run.completed`, `judge.heartbeat-sent` |

Kết quả chấm xử lý idempotent theo `submissionId`.

## Phụ thuộc

Gọi `problem-service` (thông tin chấm của bài), `contest-service` (quyền nộp bài contest), `auth-service` (tên người dùng cho admin).

Luồng chi tiết: [Chấm bài và verdict](../nghiep-vu/cham-bai.md).
