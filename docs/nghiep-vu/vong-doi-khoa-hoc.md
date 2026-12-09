# Vòng đời khoá học

## Cấu trúc

```
Khoá học (course)
 └── Chương (chapter)
      └── Bài giảng (lesson)
           ├── Ô nội dung (cell): Markdown, ảnh, ô SQL chạy được
           └── Câu hỏi quiz (quiz question) + các lựa chọn
```

- Ô SQL chạy trên một **variant công khai** của database bài tập được gắn với bài giảng, qua sandbox như chạy thử bài tập (topic `sqljudge.lesson.run-requested`). Người viết không chỉ định được dataset tuỳ ý.
- Ảnh trong bài giảng lưu trên Cloudinary.

## Trạng thái của khoá

| Trạng thái khoá | Ý nghĩa |
|---|---|
| `DRAFT` | Chưa từng xuất bản |
| `PUBLISHED` | Đang hiện trong danh sách khoá học |
| `ARCHIVED` | Admin đã ẩn; khôi phục được |

Nội dung khoá được quản lý theo **bản (revision)**:

| Trạng thái bản | Ý nghĩa |
|---|---|
| `DRAFT` | Setter đang soạn |
| `IN_REVIEW` | Đã gửi duyệt, setter không sửa được |
| `PUBLISHED` | Bản đang hiển thị cho người học |
| `SUPERSEDED` | Bản cũ đã bị bản mới thay |

## Luồng

1. Setter tạo khoá trong Studio, thêm chương, bài giảng, ô nội dung, quiz.
2. Gửi duyệt. Khoá cần ít nhất một bài giảng.
3. Admin xem trong trang Duyệt khoá học: **duyệt** (bản thành `PUBLISHED`, khoá xuất bản) hoặc **yêu cầu sửa** kèm lý do.
4. Muốn sửa khoá đang xuất bản: setter tạo **bản nháp mới** từ bản đang chạy (mỗi khoá chỉ có một bản nháp cùng lúc), sửa rồi gửi duyệt lại. Người học vẫn thấy bản cũ đến khi bản mới được duyệt.

## Quản lý (admin)

- Ẩn khoá đang xuất bản (`ARCHIVED`), khôi phục khoá đã ẩn.
- Xoá khoá: phải ẩn trước.

## Phía người học

- Ghi danh khoá học, đánh dấu hoàn thành từng bài giảng, xem tiến độ theo khoá.
- Làm quiz: hệ thống chấm lựa chọn và lưu kết quả.
- Trang tổng quan hiện các khoá đang học và lịch hoạt động học tập.
