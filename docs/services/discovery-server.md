# discovery-server

Eureka server: nơi các service đăng ký địa chỉ để tìm nhau theo tên. Cổng 8761, cổng quản trị 9761. Không có database.

## Trạng thái

Server đã có trong repo. Các service chưa đăng ký vào Eureka; hiện chúng vẫn gọi nhau qua địa chỉ cố định (`*_SERVICE_URL`). Bước tiếp theo là bật Eureka client ở các service qua một profile riêng, và cho gateway định tuyến `lb://<tên service>`.

## Bảo mật

- Registry yêu cầu basic auth (`DISCOVERY_USERNAME`, `DISCOVERY_PASSWORD`). Client đăng ký bằng URL dạng `http://<user>:<password>@host:8761/eureka/`.
- Health và metric trên cổng quản trị không cần mật khẩu.

## Chạy

```bash
cd backend && ./mvnw -pl discovery-server spring-boot:run
```

Giao diện Eureka: http://localhost:8761 (đăng nhập bằng tài khoản trên).
