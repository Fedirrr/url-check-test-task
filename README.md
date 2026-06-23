# URL Checker

Async URL health-check service. Submit a list of URLs, monitor progress in real time, and cancel jobs at any time.

## Stack

| Layer    | Technology                                                        |
|----------|-------------------------------------------------------------------|
| Backend  | Node.js, TypeScript, Express                                      |
| Frontend | React 19, TypeScript, Vite, Zustand, TanStack Query, Tailwind CSS |
| Infra    | Docker, docker-compose, nginx                                     |

## Running with Docker (recommended)

**Prerequisites:** Docker Desktop installed and running.

```bash
docker compose up --build
```

| Service | URL                       |
|---------|---------------------------|
| App     | http://localhost          |
| API     | http://localhost/api/jobs |

To stop:

```bash
docker compose down
```

## Running locally (without Docker)

**Prerequisites:** Node.js 22+

### Backend

```bash
cd apps/backend
npm install
npm run dev
```

Runs on `http://localhost:3000`.

### Frontend

```bash
cd apps/frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`. Vite proxies `/api` requests to the backend automatically.

## API

### `POST /api/jobs`

Create a new job.

```json
{ "urls": ["https://example.com", "https://github.com"] }
```

Response: `{ "jobId": "..." }`

### `GET /api/jobs`

List all jobs with summary stats.

### `GET /api/jobs/:id`

Get full job details including per-URL results.

### `DELETE /api/jobs/:id`

Cancel a job. Pending URLs are marked as cancelled immediately.

## How it works

- Each URL is checked with an HTTP `HEAD` request
- Max **5 concurrent** requests per job
- A random delay of **0–10 seconds** is applied before saving each result
- Multiple jobs can run in parallel
- All data is stored **in memory** — restarting the server clears all jobs
