# problem-service

Bài tập, database (dataset), testcase, Studio ra đề và duyệt bài. Cổng 8082, cổng quản trị 9082, database `sqljudge_problem`.

## Trách nhiệm

- Danh sách và chi tiết bài công khai, tag, thử thách hằng ngày, lời giải chính thức (có khoá theo AC).
- Studio: database và variant, đề bài, đáp án chuẩn, chạy thử, kiểm tra đáp án, gửi duyệt, bản sửa.
- Duyệt bài và quản lý kho bài cho admin.
- Cung cấp gói chấm và snapshot dataset cho `judge-worker`; ngữ cảnh bài cho `ai-service`; đề contest cho `contest-service`.
- Thống kê bài (số AC, tỉ lệ AC) và tiến độ từng người, cập nhật dồn qua sự kiện bài đã chấm.
- Cache chi tiết bài trên Redis (`sqljudge:problem:detail:{slug}`), xoá khi bài cập nhật.

## Dữ liệu

| Nhóm | Bảng |
|---|---|
| Bài | `problems`, `tags`, `problem_tags`, `problem_reviews`, `problem_stats`, `user_problem_progress` |
| Phiên bản bài | `problem_revisions`, `revision_tables`, `revision_columns`, `reference_solutions` |
| Testcase | `testcases`, `testcase_data`, `expected_results` |
| Database | `datasets`, `dataset_versions`, `dataset_tables`, `dataset_columns`, `dataset_variants`, `dataset_variant_tables` |
| Studio | `studio_runs`, `answer_checks`, `answer_check_testcases` |
| Hạ tầng | `outbox_events`, `processed_events` |

## API

| Nhóm | Endpoint |
|---|---|
| Công khai | `GET /api/problems`, `GET /api/problems/daily-challenges`, `GET /api/problems/{slug}`, `GET /api/problems/{slug}/editorial`, `GET /api/tags`, `GET /api/solved-summaries/{userId}`, `GET /api/solved-summaries/{userId}/topics` |
| Studio: bài | `GET/POST /api/studio/problems`, `GET /api/studio/problems/status-counts`, `GET/PATCH/DELETE /api/studio/problems/{problemId}`, `PUT .../dataset`, `POST .../submit-for-review`, `POST .../revisions`, `DELETE .../revisions/draft` |
| Studio: đáp án | `GET/PUT /api/studio/problems/{problemId}/answer`, `POST .../runs`, `GET .../runs/{runId}`, `POST .../answer-checks`, `GET .../answer-checks/latest`, `GET .../answer-checks/{checkId}` |
| Studio: database | `GET/POST /api/studio/datasets`, `POST /api/studio/datasets/parse-sql`, `GET/PATCH/DELETE /api/studio/datasets/{datasetId}`, `PUT .../schema`, `POST .../freeze`, `POST .../variants`, `PATCH/DELETE .../variants/{variantId}`, `GET/PUT .../variants/{variantId}/tables/{tableName}` |
| Admin | `GET /api/admin/problems`, `GET /api/admin/problems/summary`, `POST /api/admin/problems/bulk-update`, `PATCH/DELETE /api/admin/problems/{problemId}`, `GET/PUT .../editorial`, `POST .../hide`, `.../restore`, `.../transfer-ownership`, `.../approve`, `.../approve-for-contest`, `.../request-changes`, `.../reject`, `GET /api/admin/tags` |
| Nội bộ | `/internal/problems/{problemId}/judging-info`, `.../contest-judging-info`, `.../contest-statement`, `.../assistant-context`, `/internal/problems/contest-ready`, `/internal/problems/assistant-catalog`, `/internal/problem-revisions/{revisionId}/judge-package`, `/internal/dataset-versions/{versionId}/snapshot`, `/internal/dataset-variants/{variantId}` |

Studio cho `SETTER` và `ADMIN` (setter chỉ thấy bài của mình); admin cho `ADMIN`.

## Sự kiện

| Phát | Khi |
|---|---|
| `sqljudge.problem.published` | Bài được xuất bản công khai hoặc mở sau contest |
| `sqljudge.studio.run-requested` | Setter chạy thử SQL |
| `sqljudge.studio.answer-check-requested` | Setter kiểm tra đáp án |

| Nhận | Xử lý |
|---|---|
| `sqljudge.submission.judged` | Cập nhật thống kê bài và tiến độ người dùng |
| `sqljudge.submission.rejudge-finished` | Tính lại thống kê sau đợt chấm lại |
| `sqljudge.contest.finished` | Mở công khai các bài `CONTEST_ONLY` của contest |
| `sqljudge.studio.run-completed` | Lưu kết quả chạy thử của Studio |
| `sqljudge.studio.answer-testcase-checked` | Lưu kết quả kiểm tra đáp án từng testcase |

## Phụ thuộc

Gọi `auth-service` (tên tác giả), `contest-service` (bài đang dùng trong contest nào), `submission-service` (tóm tắt chấm của bài).

Luật nghiệp vụ: [Vòng đời bài tập](../nghiep-vu/vong-doi-bai-tap.md).
