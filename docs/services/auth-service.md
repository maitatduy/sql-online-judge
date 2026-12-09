# auth-service

Tài khoản, đăng nhập, phiên và quản lý người dùng. Cổng 8081, cổng quản trị 9081, database `sqljudge_auth`.

## Trách nhiệm

- Đăng ký, xác minh email, đăng nhập bằng mật khẩu, Google, GitHub (Spring Security OAuth2 Client).
- Phát access token JWT ký RS256 (15 phút) và refresh token (14 ngày, cookie `httpOnly`, đổi mới mỗi lần dùng). Công bố khoá công khai tại `/internal/jwks` cho gateway.
- Quản lý phiên: thu hồi một phiên hoặc mọi phiên, ghi khoá thu hồi vào Redis để gateway chặn.
- Mật khẩu băm BCrypt; chặn mật khẩu phổ biến; khoá tạm khi đăng nhập sai nhiều lần.
- Hồ sơ, avatar (Cloudinary qua interface `AvatarStorage`).
- Quản lý người dùng cho admin và **nhật ký thao tác** admin.
- Gửi email: xác minh, đặt lại mật khẩu, lời mời vai trò.

## Dữ liệu

| Bảng | Nội dung |
|---|---|
| `users` | Tài khoản: email, username, mật khẩu băm, vai trò, trạng thái `ACTIVE` / `BANNED`, nguồn đăng ký `EMAIL` / `GOOGLE` / `GITHUB`, xoá mềm |
| `oauth_accounts` | Liên kết tài khoản Google, GitHub |
| `user_sessions` | Phiên đăng nhập và refresh token |
| `email_tokens` | Token xác minh email, đặt lại mật khẩu, mời |
| `role_invitations` | Lời mời vai trò và trạng thái |
| `user_restrictions` | Hạn mức AI riêng, cấm thi contest có rating |
| `admin_user_notes` | Ghi chú nội bộ của admin về người dùng |
| `admin_actions` | Nhật ký thao tác admin (giá trị cũ và mới) |

## API

| Nhóm | Endpoint |
|---|---|
| Xác thực | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `/api/auth/oauth2/authorization/{github|google}` |
| Email | `POST /api/auth/email-verification`, `POST /api/auth/email-verification/confirm`, `POST /api/auth/password-reset`, `POST /api/auth/password-reset/confirm` |
| Tài khoản của mình | `GET/PATCH /api/account/profile`, `POST /api/account/password`, `PUT/DELETE /api/account/avatar` |
| Công khai | `GET /api/users/{username}`, `GET /api/users/availability` |
| Lời mời | `GET /api/role-invitations/{token}`, `POST .../accept`, `POST .../decline` |
| Admin: người dùng | `GET/POST /api/admin/users`, `GET/PATCH/DELETE /api/admin/users/{username}`, `POST .../ban`, `.../unban`, `.../restore`, `.../password-reset-email`, `.../verification-email`, `PUT/DELETE .../avatar`, `GET/PATCH .../restrictions`, `GET/POST .../notes`, `GET/DELETE .../sessions`, `POST /api/admin/users/bulk-role`, `POST /api/admin/users/bulk-ban`, `GET /api/admin/user-summary`, `POST /api/admin/user-exports` |
| Admin: lời mời | `GET/POST /api/admin/role-invitations`, `POST .../{id}/revoke`, `POST .../{id}/resend` |
| Admin: nhật ký | `GET /api/admin/audit-log`, `GET /api/admin/audit-log/actors`, `GET /api/admin/audit-log/export` |
| Nội bộ | `GET /internal/users`, `/internal/users/{userId}`, `/internal/users/{userId}/contact`, `/internal/users/by-username/{username}`, `/internal/users/active-ids`, `GET /internal/jwks` |

Mọi API admin yêu cầu `ADMIN`.

## Phụ thuộc

- MySQL, Redis (thu hồi phiên), SMTP (Mailpit khi dev), Cloudinary.
- Không gọi service nào khác. Các service khác gọi `/internal/users/...` để lấy tên hiển thị, email liên hệ, danh sách người dùng hoạt động.

## Biến môi trường chính

`MYSQL_AUTH_PASSWORD`, `JWT_PRIVATE_KEY_PATH`, `OAUTH_GITHUB_CLIENT_ID`, `OAUTH_GITHUB_CLIENT_SECRET`, `OAUTH_GOOGLE_CLIENT_ID`, `OAUTH_GOOGLE_CLIENT_SECRET`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_FROM`, `CLOUDINARY_*`, `FRONTEND_URL`.
