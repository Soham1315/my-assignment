# SaaS Notes - Multi-tenant

This project contains a minimal production-style multi-tenant Notes SaaS.

Backend: Express + Prisma (PostgreSQL)
Frontend: Next.js + Tailwind

Multi-tenancy uses a shared schema with `tenantId` on every tenant-scoped table (User, Note).
This enforces strict isolation at the application layer—every request is checked against `req.user.tenantId`.

### Quick local steps

1. Create a PostgreSQL database and set `DATABASE_URL` in `backend/.env` (copy from .env.example).
2. From `backend`:
   - `npm install`
   - `npx prisma migrate dev --name init`
   - `npm run seed`
   - `npm run dev` (starts on port 4000)

3. From `frontend`:
   - `npm install`
   - `npm run dev` (starts on port 3000)

Pre-seeded users (password = "password"):
- admin@acme.test (Admin, Acme)
- user@acme.test (Member, Acme)
- admin@globex.test (Admin, Globex)
- user@globex.test (Member, Globex)

Health: GET /health

