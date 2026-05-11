# Email Campaign Platform

Production-grade full-stack Email Campaign Platform inspired by Mailchimp/Brevo/Zoho Campaigns.

## Phase 1 Delivered

- Monorepo scaffold with `backend` and `frontend`
- Clean architecture backend structure
- Full Prisma schema for core platform modules
- Auth and RBAC foundation:
  - Login/logout/me
  - Refresh token rotation with secure HTTP-only cookies
  - Forgot/reset password
  - Profile update
  - Role-based middleware
  - Login lockout policy
- Security middleware:
  - Helmet, CORS, rate limit, CSRF, input sanitization
- Next.js 15 frontend scaffold with:
  - Auth store (Zustand)
  - Query provider (TanStack Query)
  - Login page and role-based sidebar shell

## Local Setup

### 1) Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Default seeded user in development:

- email: `admin@example.com`
- password: `Admin@12345`

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Open:

- frontend: `http://localhost:3000`
- backend: `http://localhost:4000`

## Notes

- Update secrets in `.env` before production.
- Next phases add contacts, imports, segmentation, templates, campaigns, sending, tracking, analytics, and DevOps.
