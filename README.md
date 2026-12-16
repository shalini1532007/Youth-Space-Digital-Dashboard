# Youth Space Digital Dashboard — Youth Ownership of the Center

**Organization:** Dream a Dream Planning Center  
**Application:** Youth Space Digital Dashboard  
**Stack:** Next.js (App Router, TypeScript), Tailwind CSS, PostgreSQL (via Drizzle ORM + `pg` in production / persisted `PGlite` for zero-setup local runs), Zod validation, `scrypt` + HTTP-only DB session authentication.

---

## Five Connected Components

1. **Idea and Voice (`/submit`, `/ideas`, `/feedback`, `/vote`, and standalone `/qr-entry-demo.html`)** — QR-accessible mobile-first channel requiring no login, clearly labeled as a **TEST / LOCAL DEMO QR LINK** when running on non-production hosts, supporting anonymous or optional-nickname submissions, privacy notices, required-field validation without losing entered text, staff moderation, and privacy-preserving voting. See [TASK2_QR_CHANNEL.md](./TASK2_QR_CHANNEL.md) and [docs/qr-entry-demo.html](./docs/qr-entry-demo.html).
2. **Idea-to-Action Tracker (`/tracker`)** — Transparent 5-stage tracker (`Suggested` → `Under Discussion` → `Approved` → `In Progress` → `Done`) with responsible role labels and live progress comments.
3. **Space Management (`/spaces`, `/activities`, `/events`, `/clubs`, `/responsibilities`, `/proposals`)** — Centre schedule, upcoming events calendar, clubs & peer learning, non-scoring shared-responsibility rota, and before-and-after space-change proposals.
4. **Youth Leadership and Governance (`/leadership`, `/meetings`, `/charter`)** — Protected leadership dashboard, meeting agendas/decisions/follow-ups, editable Youth Space Charter with immutable revision history, and the Role Permissions Map.
5. **Digital Noticeboard & Statistics (`/noticeboard`, `/stats`, `/admin`)** — Read-only public noticeboard displaying approved information only, live aggregate statistics, and a full Staff Administration console.

---

## Local Setup & Database Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
- **Zero-Setup Local PostgreSQL (Default):** Leave `DATABASE_URL=` blank. The application automatically runs embedded persistent PostgreSQL (`PGlite`) stored in `./data/pgdata`, applies migrations, and seeds clearly labeled simulated sample records on first start.
- **External / Production PostgreSQL (Supabase, Neon, Docker, RDS):** Set `DATABASE_URL=postgresql://user:password@host:5432/youth_space` (or run `docker compose up -d` using the included `docker-compose.yml`).

### 3. Run Database Migrations & Seed (Optional Manual Step)
```bash
npm run db:migrate
npm run db:seed
```
Raw PostgreSQL migration SQL is also available at `drizzle/0001_initial.sql`.

### 4. Start the Application
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Internal Testing Accounts (Simulated Environment Only)

When `AUTO_SEED_SAMPLE_DATA=true` (local/testing), two clearly labeled **simulated test accounts** are seeded for internal testing:
- **Staff Administrator:** `staff.tester@dream-center.example` / `StaffTest#2026!` (sign in at `/staff-login`)
- **Youth Leader:** `leader.tester@dream-center.example` / `LeaderTest#2026!` (sign in at `/leader-login`)

> **Important Production Rule:** Set `AUTO_SEED_SAMPLE_DATA=false` in production, set strong random 32+ character `SESSION_SECRET` and `VOTE_SALT` environment variables, and create real Staff/Youth Leader accounts via Staff-issued invitation codes (`/admin` -> `Users & Invites` -> `/register`).

---

## Testing & Verification Commands

```bash
npm run typecheck
npm test
npm run build
```

---

## Production Deployment

1. Provision a PostgreSQL database (Supabase, Neon, Railway, Render, or managed RDS).
2. Run `drizzle/0001_initial.sql` (or `npm run db:migrate` with `DATABASE_URL` set).
3. Configure production environment variables (`DATABASE_URL`, `SESSION_SECRET`, `VOTE_SALT`, `NEXT_PUBLIC_APP_URL`, `AUTO_SEED_SAMPLE_DATA=false`).
4. Build and start:
```bash
npm run build
npm run start
```
5. Create your first real Staff Administrator account or use `SEED_STAFF_PASSWORD` during initial setup, then suspend/delete any simulated test accounts.
