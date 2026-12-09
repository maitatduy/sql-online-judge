# learning-service

Khoá học, bài giảng, quiz và tiến độ học. Cổng 8084, cổng quản trị 9084, database `sqljudge_learning`.

## Trách nhiệm

- Danh sách và chi tiết khoá học đã xuất bản, nội dung bài giảng.
- Ghi danh, đánh dấu hoàn thành bài giảng, tiến độ theo khoá, lịch hoạt động học tập.
- Chấm quiz.
- Ô SQL chạy được: gửi job chạy trên variant công khai của database bài tập gắn với ô, nhận kết quả.
- Studio khoá học: khoá, chương, bài giảng, ô nội dung, ảnh (Cloudinary qua `LessonImageStorage`), quiz; bản nháp và gửi duyệt.
- Duyệt và quản lý khoá học cho admin.

## Dữ liệu

| Bảng | Nội dung |
|---|---|
| `courses`, `course_revisions`, `course_reviews` | Khoá học, các bản nội dung và lịch sử duyệt |
| `chapters`, `lessons`, `lesson_cells` | Cấu trúc và nội dung bài giảng |
| `quiz_questions`, `quiz_options` | Câu hỏi quiz và lựa chọn |
| `enrollments`, `lesson_progress` | Ghi danh và tiến độ |
| `lesson_runs` | Lần chạy ô SQL và kết quả |
| `outbox_events` | Sự kiện chờ phát |

## API

| Nhóm | Endpoint |
|---|---|
| Công khai | `GET /api/courses`, `GET /api/courses/{slug}`, `GET /api/courses/{courseSlug}/lessons/{lessonSlug}` |
| Học | `GET /api/courses/{courseSlug}/progress`, `POST .../enrollment`, `POST .../lessons/{lessonSlug}/completion`, `POST .../lessons/{lessonSlug}/quiz-attempts`, `GET /api/enrollments`, `GET /api/learning/activity` |
| Ô SQL | `POST /api/lesson-cells/{cellKey}/runs`, `GET /api/lesson-runs/{runId}` |
| Studio | `/api/studio/courses/**` (tạo, sửa, bản nháp, gửi duyệt), `/api/studio/courses/{courseId}/chapters`, `/api/studio/chapters/{chapterId}[/lessons]`, `/api/studio/lessons/{lessonId}[/cells, /quiz-questions]`, `/api/studio/cells/{cellId}`, `/api/studio/quiz-questions/{questionId}` |
| Admin | `GET /api/admin/courses` (hàng chờ duyệt), `POST .../{courseId}/approve`, `.../request-changes`, `GET /api/admin/courses/catalog`, `POST .../{courseId}/archive`, `.../restore`, `DELETE .../{courseId}` |

Studio cho `SETTER` và `ADMIN`; admin cho `ADMIN`.

## Sự kiện

Phát `sqljudge.lesson.run-requested`, nhận `sqljudge.lesson.run-completed`.

## Phụ thuộc

Gọi `problem-service` để lấy variant công khai của database gắn với ô SQL.

Luật nghiệp vụ: [Vòng đời khoá học](../nghiep-vu/vong-doi-khoa-hoc.md).
