## Prerequisites

- Docker Desktop installed
- Node.js 22+ (for local development)

## Quick Start (Docker)

### 1. Configure Environment

Create environment files from examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update the `.env` files with your configuration values.

### 2. Start Services

```bash
docker compose up -d --build
```

### 3. Stop Services

```bash
docker compose down
```

To remove all data and start fresh:

```bash
docker compose down -v
```

---

## Local Development

### Backend

1. **Install dependencies:**

```bash
cd backend
npm install
```

2. **Configure environment:**

```bash
cp .env.example .env
```

Edit `backend/.env` and update the values as needed (including database connection details).

3. **Start backend:**

```bash
npm run start:dev
```

### 4. Seed Database

```bash
docker compose exec -T mysql mysql -uusenet -pusenet usenet < seed.sql
```

Backend will be available at: http://localhost:8000

---

### Frontend

1. **Install dependencies:**

```bash
cd frontend
npm install
```

2. **Configure environment:**

```bash
cp .env.example .env
```

Edit `frontend/.env` if you need to change the API URLs.

3. **Start frontend:**

```bash
npm run dev
```

Frontend will be available at: http://localhost:5173

---

## Service Ports

- **Frontend**: 5173
- **Backend**: 8000
- **MySQL**: 3308 (Docker) / 3306 (Local)
- **Redis**: 6381 (Docker) / 6379 (Local)

---

## API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/api/v1/docs
