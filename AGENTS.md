# EduFlow

Multi-tenant WhatsApp CRM for tuition centers. Two services:

- `backend/` — NestJS 11 + Prisma 7 REST API backed by PostgreSQL. Runs on port 4000 under the `/api` global prefix.
- `frontend/` — Next.js 16 (App Router, Turbopack) dashboard. Runs on port 3000.

## Cursor Cloud specific instructions

### Running the services
- PostgreSQL 16 is installed as a system service but is not auto-started on boot. Start it before the backend: `sudo pg_ctlcluster 16 main start`.
- Backend (dev, watch mode): `cd backend && npm run start:dev` → http://localhost:4000/api
- Frontend (dev): `cd frontend && npm run dev` → http://localhost:3000
- Lint / test / build commands live in each package's `package.json` (`npm run lint`, `npm test`, `npm run build`).

### Environment files (gitignored — recreate if missing)
- `backend/.env`:
  - `DATABASE_URL="postgresql://postgres:postgres@localhost:5432/eduflow?schema=public"`
  - `PORT=4000`
  - `FRONTEND_URL="http://localhost:3000"`
- `frontend/.env.local`:
  - `NEXT_PUBLIC_API_URL="http://localhost:4000/api"`
- Optional backend WhatsApp vars: `USE_MOCK_WHATSAPP` defaults to mock (console log). Set `USE_MOCK_WHATSAPP=false` plus `WATI_API_URL` and `WATI_API_KEY` to send real WATI session messages. Keep it unset/`true` for local dev.

### Database
- Schema is applied with `npx prisma db push` from `backend/` (there is no `prisma/migrations` directory).
- There is no public sign-up flow and no seed script committed. Bootstrap a login by inserting an `Institute` + `INSTITUTE_ADMIN` `User` directly via Prisma (hash the password with `bcrypt`). A demo account is already seeded in the persisted DB: `admin@eduflow.test` / `password123`.

### Non-obvious gotchas
- Prisma 7 requires a driver adapter. `PrismaService` is constructed with `@prisma/adapter-pg` using `DATABASE_URL`; a bare `new PrismaClient()` throws `PrismaClientInitializationError` at boot.
- Do NOT set `JWT_SECRET` in `backend/.env`. `JwtModule.register()` reads `process.env.JWT_SECRET` at module-load time (before `ConfigModule` loads `.env`) and falls back to a hardcoded default, while `JwtStrategy` reads it after `.env` is loaded. Defining it in `.env` produces a sign/verify secret mismatch and every authenticated request returns 401. Leaving it unset makes both paths use the same fallback secret.
- `main.ts` enables `forbidNonWhitelisted`, so every field in a class-based `@Body()` DTO must carry a `class-validator` decorator or the request is rejected with 400. The domain DTOs (`CreateLeadDto`, `CreateStudentDto`, `CreateFeeRecordDto`, etc.) are now decorated; keep new DTO fields decorated when extending them.
- Backend `*.spec.ts` files are unmocked scaffolds (e.g. `providers: [FeesService]` with no `PrismaService`), so ~15 of 25 suites fail out of the box. This is pre-existing and unrelated to environment setup.
