# Chạy hệ thống trên máy

## Chuẩn bị

- Docker Desktop (WSL2 trên Windows), JDK 17, Node.js 22.
- Sao chép biến môi trường rồi điền đủ mọi biến, kể cả cổng. Biến để trống không dùng được giá trị mặc định của Spring.

```bash
cp infra/.env.example infra/.env
```

## Cách 1: hạ tầng trong Docker, service chạy trên máy

Phù hợp khi đang sửa code, vì khởi động lại một service rất nhanh.

```bash
docker compose -f infra/docker-compose.dev.yml up -d          # MySQL, Redis, Kafka, Mailpit, sandbox PostgreSQL và MySQL

cd backend
./mvnw install -DskipTests                                     # lần đầu, hoặc sau khi sửa common-lib
./mvnw -pl auth-service spring-boot:run                        # mỗi service một terminal, profile dev

cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8080 NEXT_PUBLIC_API_MOCKING=disabled npm run dev
```

Chỉ chạy service đang cần cùng các service nó phụ thuộc, không cần bật cả 10 service. Ví dụ sửa trợ lý AI cần `api-gateway`, `auth-service`, `problem-service`, `submission-service`, `ai-service`.

Frontend cũng chạy được không cần backend: `npm run dev` mặc định dùng API giả (MSW).

## Cách 2: chạy cả hệ thống trong Docker

```bash
docker compose -f infra/docker-compose.dev.yml --profile app down     # dừng stack cũ trước khi build
docker compose -f infra/docker-compose.dev.yml --profile app build
docker compose -f infra/docker-compose.dev.yml --profile app up -d --wait
```

- Frontend: http://localhost:3000, gateway: http://localhost:8080, Mailpit: cổng `MAILPIT_UI_PORT`.
- `--wait` chỉ trả về khi mọi service đã healthy. Service khởi động theo 2 đợt: đợt đầu `auth`, `problem`, `submission`, `judge-worker`; đợt sau `learning`, `contest`, `community`, `ai`, `notification` chờ `submission-service` healthy.
- Nếu build báo `additional privileges requested ... fs.read` trên Windows, thêm `COMPOSE_BAKE=false` trước lệnh.

### Bộ nhớ

Cả stack có 17 container, riêng 10 JVM cần khoảng 3-4 GB khi chạy và nhiều hơn lúc khởi động. Máy dưới 12 GB RAM nên chỉ bật nhóm service đang cần:

```bash
docker compose -f infra/docker-compose.dev.yml --profile app up -d --wait frontend api-gateway auth-service ai-service problem-service submission-service
```

Compose tự bật kèm hạ tầng mà các service này cần. Không build trong lúc stack đang chạy: build Maven và Next.js cần nhiều RAM, có thể làm máy ảo WSL hết bộ nhớ và Docker sập.

### Lệnh thường dùng

| Việc | Lệnh (thêm `-f infra/docker-compose.dev.yml --profile app` sau `docker compose`) |
|---|---|
| Xem trạng thái | `docker compose ps` |
| Xem log một service | `docker compose logs -f --tail 100 submission-service` |
| Tắt một service | `docker compose stop contest-service` |
| Bật lại | `docker compose start contest-service` |
| Build lại một service | `docker compose up -d --build --wait ai-service` |
| Tắt cả stack | `docker compose down` |

Dữ liệu MySQL, Kafka, Redis nằm trong volume, không mất khi `down`.

## Kiểm thử

```bash
cd backend && ./mvnw verify                 # mọi module: Spotless, test, JaCoCo; integration test cần Docker
cd backend && ./mvnw -pl ai-service -am test
cd frontend && npm run format:check && npm run lint && npm run typecheck && npm run test
cd frontend && npm run test:e2e             # Playwright trên API giả
```

## Swagger

Mỗi service bật Swagger ở profile `dev`: `http://localhost:<cổng API>/swagger-ui.html`.
