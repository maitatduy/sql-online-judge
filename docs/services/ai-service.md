# ai-service

Trợ lý AI. Cổng 8087, cổng quản trị 9087, database `sqljudge_ai`. Nơi duy nhất giữ khoá LLM và gọi Google Gemini (REST).

## Trách nhiệm

- Hội thoại của người dùng, có thể gắn với một bài tập.
- Dựng system prompt theo ngữ cảnh: đề và schema bài, người dùng đã AC chưa, code AC gần nhất, danh mục bài công khai.
- Gọi Gemini, kiểm tra đầu ra bằng `SolutionGuard`, thay câu trả lời lộ đáp án bằng câu mẫu và lưu câu gốc cho admin.
- Hạn mức tin nhắn mỗi ngày trên Redis (`sqljudge:ai:quota:{userId}:{yyyyMMdd}`), hoàn lượt khi gọi mô hình lỗi.
- Khoá trợ lý khi người dùng đang thi contest có rating.
- Công cụ viết cho cộng đồng: tóm tắt thảo luận, soát lỗi chính tả.
- Số liệu và danh sách câu trả lời bị chặn cho admin.

## Thành phần chính

| Class | Việc |
|---|---|
| `AssistantChat` | Luồng một tin nhắn: kiểm tra contest, dựng ngữ cảnh, trừ hạn mức, gọi mô hình, lọc, lưu |
| `ChatScopeResolver`, `ChatScope` | Xác định bài đang hỏi, bài chưa AC được nhắc tới |
| `AssistantPrompts` | System prompt theo trạng thái AC |
| `GeminiAssistantModel` | Gọi Gemini, nhận biết mô hình tự từ chối |
| `SolutionGuard` | Phát hiện câu trả lời chứa đáp án (truy vấn hoàn chỉnh hoặc chia mảnh) |
| `ContestLock` | Hỏi `contest-service` người dùng có đang thi contest có rating |
| `AiQuotaService` | Đếm và hoàn lượt theo hạn mức chung `LLM_DAILY_MESSAGE_LIMIT` |

## Dữ liệu

| Bảng | Nội dung |
|---|---|
| `ai_conversations` | Hội thoại, bài gắn kèm, xoá mềm |
| `ai_messages` | Tin nhắn; với câu trả lời bị chặn: `is_blocked`, `block_reason` (`SOLUTION_REVEAL` / `MODEL_REFUSAL`), `blocked_content` (câu gốc, chỉ admin đọc) |

## API

| Nhóm | Endpoint |
|---|---|
| Người dùng | `GET /api/ai/quota`, `GET/POST /api/ai/conversations`, `GET/DELETE /api/ai/conversations/{conversationId}`, `POST .../messages` |
| Công cụ viết | `POST /api/ai/discussion-summaries`, `POST /api/ai/proofreads` |
| Admin | `GET /api/admin/ai/summary`, `GET /api/admin/ai/flags`, `GET /api/admin/ai/conversations/{conversationId}` |

## Phụ thuộc

Gọi `problem-service` (ngữ cảnh bài, danh mục), `submission-service` (code AC gần nhất), `contest-service` (đang thi contest có rating), `auth-service` (tên người dùng), `community-service` (nội dung thảo luận để tóm tắt).

## Biến môi trường chính

`LLM_API_KEY`, `LLM_MODEL`, `LLM_DAILY_MESSAGE_LIMIT`, `MYSQL_AI_PASSWORD`, `REDIS_*`.

Chính sách: [Chính sách trợ lý AI](../nghiep-vu/chinh-sach-ai.md).
