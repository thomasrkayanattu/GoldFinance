# GoldDB Backend (Express + TypeScript + MongoDB Atlas)

## Quick Start

1. Install deps
```bash
npm install
```

2. Create an `.env` (copy from `.env.example`)
```bash
cp .env.example .env
# On Windows PowerShell
# Copy-Item .env.example .env
```

3. Update `.env` with your MongoDB URI and JWT secret

4. Run in dev
```bash
npm run dev
```

Server will start on `http://localhost:5000`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (customer/staff)
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (protected)

### Health Check
- `GET /api/health` - Server health check

### KYC Management
- `POST /api/kyc/submit` - Submit KYC (customer)
- `GET /api/kyc/me` - Get own KYC (customer)
- `GET /api/kyc` - List all KYC (staff)
- `POST /api/kyc/:id/approve` - Approve KYC (staff)
- `POST /api/kyc/:id/reject` - Reject KYC (staff)

### Loan Management
- `POST /api/loans/submit` - Submit loan application (customer)
- `GET /api/loans/me` - Get own loans (customer)
- `GET /api/loans` - List all loans (staff)
- `POST /api/loans/:id/approve` - Approve loan (staff)
- `POST /api/loans/:id/reject` - Reject loan (staff)

## Scripts
- `npm run dev` — Start with ts-node-dev (watch)
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled JS from `dist/`

## Env Vars
- `PORT` — HTTP port (default 5000)
- `MONGODB_URI` — MongoDB Atlas connection string

## Project Structure
```
backend/
  src/
    app.ts
    server.ts
    config/db.ts
    routes/
      index.ts
      health.route.ts
    controllers/
      health.controller.ts
  package.json
  tsconfig.json
  .env.example
  .gitignore
  README.md
```

## Notes
- The provided `.env.example` includes a ready-to-use Atlas URI targeting DB `golddb`.
- If your password contains special characters, ensure it is URL-encoded in the URI.
