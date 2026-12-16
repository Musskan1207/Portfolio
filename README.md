# Muskan Kumari — AI & Data Systems Developer Portfolio

Full-stack portfolio & Admin CMS built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Prisma + PostgreSQL** (with automatic local SQLite fallback via Node's built-in `node:sqlite`), and **Live GitHub REST API Sync**.

## Core Features

- **Editorial Light-Mode Public Portfolio:** Crisp gallery-white default UI (`#FAFAFA` / `#FFFFFF` / `#0F172A`), animated hero role badge, live GitHub telemetry card, filterable/searchable project showcase, experience timeline, categorized skills matrix, education, certifications, leadership highlights, and printable CV (`/resume` & `/api/resume`).
- **Admin CMS (`/admin`):** Protected by scrypt-hashed credentials and HMAC-SHA256 HTTP-only signed session cookies (`/admin/login`):
  - **Dashboard Overview:** Live metrics for published projects, synced GitHub repos, unread inbox messages, active theme, and sync status.
  - **Theme & Appearance Studio:** Switch between *Crisp Light (Default)*, *Soft Warm Ivory*, *Cool Arctic Blue*, and *Midnight Dark*, customize hex colors, card styles (`bordered`, `elevated`, `glass`), font pairings, and toggle visibility of any portfolio section with live preview.
  - **GitHub Live Sync Manager:** Configure username (`Musskan1207`), auto-sync interval, fork/exclusion filters, and trigger one-click **Sync GitHub Repos Now** with real-time diff logs while preserving custom Admin edits.
  - **Projects & CV Content Managers:** Full CRUD across Projects, Profile/Resume URL, Experience, Skills, Education, Certifications, and Leadership.
  - **CMS Inbox (`/admin/inbox`):** View, search, filter (`All`, `Unread`, `Read`, `Starred`, `Archived`), star, mark read/unread, copy email, reply via `mailto:`, and delete contact form submissions.

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Configure variables in `.env`:
   - `DATABASE_URL`: PostgreSQL connection string (Supabase, Neon, or Vercel Postgres). *If omitted during local development, the app automatically initializes a local SQLite database at `prisma/local-dev.db`.*
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Credentials for `/admin/login`.
   - `SESSION_SECRET`: 32+ byte random secret for signing HTTP-only admin cookies.
   - `GITHUB_USERNAME`: Defaults to `Musskan1207`.
   - `GITHUB_TOKEN`: Optional GitHub Personal Access Token for 5,000 req/hr API rate limits.

## Local Development & Database Commands

```bash
npm install
npx prisma generate
npx prisma db push   # when DATABASE_URL points to PostgreSQL
npm run db:seed      # seeds Muskan Kumari's CV data & admin account
npm run dev
```

## Vercel Deployment

1. Connect `Musskan1207/Portfolio` to Vercel.
2. Add environment variables (`DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_USERNAME`, `GITHUB_TOKEN`) in Vercel Project Settings.
3. Build command is configured as `prisma generate && next build`.
4. After first deploy, run `npx prisma db push && npm run db:seed` against your production PostgreSQL URL (or visit `/` once — the app also auto-seeds an empty PostgreSQL database on first request).
