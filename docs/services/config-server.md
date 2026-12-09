# config-server

Spring Cloud Config Server: phát cấu hình tập trung cho các service. Cổng 8888, cổng quản trị 9888. Không có database.

## Cách hoạt động

- Chạy native profile: đọc file YAML trong một thư mục trên đĩa, không dùng Git.
  - `application.yml`: cấu hình dùng chung cho mọi service.
  - `<tên service>.yml`: cấu hình riêng của service đó.
- Thư mục cấu hình: biến `CONFIG_SERVER_SEARCH_LOCATION` (ví dụ `file:/config/`). Profile `dev` trỏ vào `infra/config/` trong repo.
- Biến dạng `${MYSQL_AUTH_PASSWORD}` được trả nguyên văn; mỗi service tự điền từ biến môi trường của nó. Không ghi bí mật thật vào thư mục cấu hình.

## Bảo mật

- Đọc cấu hình yêu cầu basic auth (`CONFIG_SERVER_USERNAME`, `CONFIG_SERVER_PASSWORD`).
- Health và metric trên cổng quản trị không cần mật khẩu.

## Trạng thái

Server đã có trong repo, thư mục `infra/config/` còn trống. Các service chưa lấy cấu hình từ config-server. Bước tiếp theo: bật client qua một profile riêng, rồi chuyển phần cấu hình lặp lại giữa các service vào `infra/config/application.yml`.

## Thử

```bash
cd backend && ./mvnw -pl config-server spring-boot:run
curl -u <user>:<password> http://localhost:8888/auth-service/default
```
