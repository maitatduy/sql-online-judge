# judge-worker

Máy chấm. Chạy SQL người dùng trong sandbox và so khớp kết quả. Cổng 9089 (chỉ health và metric). **Không có database ứng dụng** và không có thông tin đăng nhập vào database nào của ứng dụng.

## Trách nhiệm

- Nhận job từ Kafka, mỗi loại một topic:

| Topic nhận | Việc | Topic trả |
|---|---|---|
| `sqljudge.submission.created` | Chấm bài nộp trên mọi testcase | `judge.progress`, `judge.completed` |
| `sqljudge.submission.rejudge-requested` | Chấm lại (ưu tiên thấp) | `judge.completed` |
| `sqljudge.run.requested` | Chạy thử trên dữ liệu mẫu | `run.completed` |
| `sqljudge.lesson.run-requested` | Chạy ô SQL trong bài giảng | `lesson.run-completed` |
| `sqljudge.studio.run-requested` | Chạy thử trong Studio | `studio.run-completed` |
| `sqljudge.studio.answer-check-requested` | Chạy đáp án chuẩn trên mọi dialect và testcase | `studio.answer-testcase-checked` (mỗi testcase một message, nén zstd) |

- Gửi heartbeat `sqljudge.judge.heartbeat-sent` mỗi 10 giây để admin thấy trạng thái worker.
- Lấy gói chấm và snapshot dataset từ `problem-service` qua API nội bộ chỉ đọc, có cache.

## Cấu trúc

```
judge-worker/src/main/java/com/sqljudge/judge/
├── consumer/   nhận job từ Kafka
├── job/        xử lý một job: guard → snapshot → sandbox → kết quả
├── guard/      StatementGuard (JSqlParser), giới hạn tài nguyên
├── sandbox/    PostgresSandbox, MysqlSandbox, SqliteSandbox, SandboxRegistry theo dialect
├── compare/    ResultNormalizer, ResultComparator → verdict (code thuần, coverage ≥ 95%)
├── client/     Feign client tới problem-service, cache snapshot
└── publisher/  gửi kết quả về Kafka
```

## Sandbox

| Dialect | Cách chạy |
|---|---|
| `POSTGRESQL` | Container PostgreSQL 16 riêng. Schema tạm `sb_<uuid>`, role quyền tối thiểu, `search_path` cố định, `statement_timeout`, read-only với bài SELECT |
| `MYSQL` | Container MySQL 8 riêng. Database tạm, user chỉ có `SELECT` trên từng bảng, `max_execution_time`, `secure_file_priv=NULL`, `local_infile=OFF` |
| `SQLITE` | Trong tiến trình worker, file tạm trong thư mục riêng, kết nối read-only, chặn `ATTACH` và `load_extension`, cắt theo thời gian |

Container sandbox nằm trong network Docker riêng, không ra Internet. Schema tạm xoá ngay sau khi chạy kể cả khi lỗi; tác vụ định kỳ dọn schema `sb_*` mồ côi cũ hơn 10 phút. Dữ liệu được nạp bằng DDL sinh theo dialect và `PreparedStatement`, không chạy script SQL soạn sẵn.

## Độ tin cậy

- Commit offset sau khi đã phát kết quả; worker chết giữa chừng thì job được giao lại.
- Lỗi hạ tầng → `SE`, tự đưa lại hàng đợi tối đa 2 lần.
- Scale ngang bằng cách chạy thêm instance cùng consumer group.

## Metric

`sqljudge_judge_duration_seconds`, `sqljudge_judge_verdict_total`, `sqljudge_judge_sandbox_errors_total` theo `dialect`, `verdict`, `reason`.

## Biến môi trường chính

`SANDBOX_PG_*`, `SANDBOX_MYSQL_*`, `SANDBOX_SQLITE_DIR`, `KAFKA_BOOTSTRAP_SERVERS`, `PROBLEM_SERVICE_URL`.

Luật chấm và giới hạn: [Chấm bài và verdict](../nghiep-vu/cham-bai.md).
