# Blue Resilience API

REST API for Blue Resilience OS: map layers (H3 cells), rankings, operations (campaigns, interventions, assignments), and reporting. Read-heavy; heavy operations (recalculations, report generation) are delegated to workers via SQS.

## Requirements

- **Node.js** >= 18
- **PostgreSQL** with PostGIS (for map/rankings and ops data)
- **Redis** (cache for map/rankings, rate limiting)
- Optional: **Auth Service (M2)** for JWT validation (JWKS)

## Setup

```bash
cp .env.example .env
# Edit .env with your DATABASE_URL, REDIS_URL, JWKS_URI
npm install
npm run build
```

## Scripts

- `npm run dev` — development with hot reload
- `npm run build` — compile TypeScript
- `npm start` — run production build
- `npm test` — run tests

## Environment variables

See [.env.example](.env.example). Main ones: `DATABASE_URL`, `REDIS_URL`, `JWKS_URI`, `SQS_QUEUE_REPORT_JOBS`, `SQS_QUEUE_OPS_EVENTS`, `S3_BUCKET`, `TTL_MAP_CACHE_SEC`, `TTL_RANKINGS_CACHE_SEC`.

### AWS integration modes (SQS/S3)

The API can run with three AWS integration modes via env:

- **`AWS_MODE=aws`**: Use real AWS SQS/S3 (typical for test/staging). Set `AWS_REGION` and real queue URLs/names and bucket.
- **`AWS_MODE=localstack`**: Use LocalStack for SQS/S3 in local development. Set endpoints (`AWS_ENDPOINT_URL` or `SQS_ENDPOINT_URL` / `S3_ENDPOINT_URL`) and dummy credentials (`AWS_ACCESS_KEY_ID=test`, `AWS_SECRET_ACCESS_KEY=test`).
- **`AWS_MODE=mock`**: Do not call AWS SDK. Publishing functions become no-ops and emit structured logs instead (useful for dev without AWS/LocalStack).

**SQS queue config**: `SQS_QUEUE_REPORT_JOBS` and `SQS_QUEUE_OPS_EVENTS` can be either:\n- a full **QueueUrl** (starts with `http`), or\n- a **QueueName** (the API will resolve it via `GetQueueUrl`).\n\n**LocalStack defaults**: when `AWS_MODE=localstack` and the queue vars are not set, defaults are `report-jobs` and `ops-events`.\n
**Cache (Redis):** The **map** (`GET /v1/map`) and **rankings** (`GET /v1/rankings`) responses are cached in Redis. Keys include tenant and request params (e.g. bbox, window). TTL is configurable: `TTL_MAP_CACHE_SEC` (default 60), `TTL_RANKINGS_CACHE_SEC` (default 300).

## Endpoints (v1)

- `GET /v1/map` — map cells (GeoJSON) with query params: bbox, window (daily|weekly|monthly), resolution, layer
- `GET /v1/rankings` — top cells, regions, or portfolio (query: region, limit, type)
- `GET|POST|PATCH /v1/ops/campaigns`, `/v1/ops/interventions`, `/v1/ops/assignments` — CRUD ops
- `GET|POST /v1/reporting`, `GET /v1/reporting/:id/download` — request report job, list, download URL

All `/v1/*` routes require `Authorization: Bearer <jwt>`.

## Docker (local stack)

From the repo root:

```bash
npm run build
docker compose build
docker compose up -d
```

### Docker + LocalStack (SQS/S3)

LocalStack is available as an optional compose profile. Start it like this:

```bash
cd blue-resilience-api
cp .env.example .env
# Edit .env:
# AWS_MODE=localstack
# AWS_ACCESS_KEY_ID=test
# AWS_SECRET_ACCESS_KEY=test
# AWS_ENDPOINT_URL=http://localstack:4566
# S3_PRESIGN_ENDPOINT_URL=http://localhost:4566   # for download URLs reachable from host
# (optional) S3_BUCKET=blue-resilience-local
docker compose --profile localstack up -d
```

LocalStack init will create queues `ops-events` and `report-jobs` and a bucket (default `blue-resilience-local`).

Run migrations (requires Node and DATABASE_URL pointing at the postgres service):

```bash
DATABASE_URL=postgres://postgres:postgres@localhost:5432/blue_resilience npm run migrate:up
```

Check health and map (use a valid JWT or `Bearer test-token` for local testing):

```bash
curl -s http://localhost:3000/health
curl -s -H "Authorization: Bearer test-token" "http://localhost:3000/v1/map?bbox=-1,-1,1,1&window=weekly"
```

Stop: `docker compose down`.

## Module reference

- [M01 API Service](../../docs/modulos/M01-api-service.md)
