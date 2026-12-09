# Chính sách trợ lý AI

Trợ lý AI giúp người học hiểu lý thuyết SQL và gỡ vướng khi giải bài, nhưng **không làm hộ bài chưa giải**. Mô hình là Google Gemini, chỉ được gọi từ `ai-service`; khoá API không bao giờ ra trình duyệt.

## Phạm vi trả lời

- Chỉ trả lời về SQL và các bài tập trên SQL Judge. Câu hỏi ngoài phạm vi (ví dụ lập trình C++) nhận câu trả lời mẫu mời hỏi lại về SQL.
- Hội thoại có thể gắn với một bài tập. Trợ lý nhận đề bài, schema và (nếu đã AC) code AC gần nhất của người dùng.
- Trợ lý biết danh sách bài công khai để gợi ý bài theo chủ đề, độ khó, nhưng chỉ mô tả đề của bài đã được gắn.

## Bài chưa AC: chỉ gợi ý

System prompt yêu cầu mô hình:

- Không viết câu truy vấn hoàn chỉnh, kể cả khi bị yêu cầu, chia thành nhiều đoạn, viết ngoài khối code hay "sửa hộ" code thành đáp án.
- Mỗi câu trả lời chỉ gợi ý một bước; không liệt kê lần lượt cột, bảng, điều kiện lọc và cách sắp xếp của lời giải.
- Khi bị xin đáp án, hỏi người dùng đang vướng ở bước nào.

Sau khi mô hình trả lời, **bộ lọc đầu ra** (`SolutionGuard`) kiểm tra lại. Câu trả lời bị chặn nếu có:

- Khối code chứa cả `SELECT` và `FROM`, hoặc lệnh ghi (`INSERT`, `UPDATE ... SET`, `DELETE`).
- Câu truy vấn viết liền trong một đoạn code ngắn hoặc trên một dòng chữ.
- Từ ba mệnh đề cụ thể trở lên (cột, bảng, điều kiện, `JOIN`, `GROUP BY`, `HAVING`, `ORDER BY` kèm giá trị thật) rải trong nhiều đoạn code ngắn, tức đáp án bị chia mảnh.

Bộ lọc chỉ áp dụng khi hội thoại gắn với bài người dùng chưa AC, hoặc câu trả lời nhắc tới một bài như vậy. Người học nhận câu thay thế: "Mình không đưa câu truy vấn hoàn chỉnh khi bạn chưa AC bài này…".

Nếu mô hình tự từ chối (bộ lọc an toàn của Gemini), câu trả lời cũng được đánh dấu bị chặn với lý do `MODEL_REFUSAL`.

## Bài đã AC

Trợ lý được đưa lời giải đầy đủ, so sánh cách làm và tối ưu code AC gần nhất của người dùng.

## Không bao giờ gửi cho mô hình

Đáp án chuẩn (khi chưa AC), dữ liệu testcase ẩn, email và thông tin cá nhân khác của người dùng. Nội dung người dùng gửi được coi là dữ liệu, không phải chỉ thị.

## Hạn mức

- Mỗi người có số tin nhắn mỗi ngày theo cấu hình `LLM_DAILY_MESSAGE_LIMIT`. Admin nhập được hạn mức riêng cho từng người trong trang người dùng, nhưng `ai-service` chưa đọc giá trị này.
- Bộ đếm theo ngày nằm trên Redis. Gọi mô hình lỗi thì lượt được hoàn lại.

## Khoá khi thi

Người dùng đang thi một contest có rating không dùng được trợ lý (kiểm tra phía server, không chỉ ẩn nút). Lỗi trả về mã `AI_DISABLED_DURING_CONTEST`.

## Giám sát (admin)

Trang Trợ lý AI trong Admin Console hiện:

- Số câu hỏi, số câu trả lời bị chặn, số người dùng hôm nay; hạn mức và tên mô hình.
- Danh sách câu trả lời bị chặn kèm câu hỏi, người hỏi, bài, lý do.
- Toàn bộ hội thoại; câu bị chặn được đánh dấu, mở được **câu trả lời gốc** mà mô hình định gửi. Chỉ admin xem được câu gốc.

Log không ghi nội dung prompt hay câu trả lời, chỉ ghi id hội thoại.

## Công cụ viết

Ngoài hội thoại, trợ lý có hai công cụ cho cộng đồng: tóm tắt một cuộc thảo luận và soát lỗi chính tả bài viết.
