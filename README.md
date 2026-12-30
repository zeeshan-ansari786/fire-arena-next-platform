# Fire Arena Next Platform

| No. | Title | Description | Section |
|---:|---|---|---:|
| 1 | Overview | Product and status | 1 |
| 2 | Stack | Market-ready technology choices | 2 |
| 3 | Run locally | Setup commands | 3 |
| 4 | Architecture | Full-stack boundaries | 4 |
| 5 | Roadmap | Remaining migration work | 5 |

## 1. Overview
Fire Arena is a Free Fire custom-room tournament platform: discovery, registration, check-in, timed room release, teams, verified results, points tables and player performance. This repository is the new complete Next.js full-stack rebuild. Real-money features are disabled.

## 2. Stack
Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, Drizzle ORM, PostgreSQL/Neon, Better Auth database sessions, Zod 4, TanStack Query for live client state, Vitest and Playwright. Deployment target: Vercel + Neon Singapore. Planned scale services: Upstash Redis/QStash, Ably realtime, Sentry/OpenTelemetry.

## 3. Run locally
```bash
pnpm install
cp .env.example .env.local
pnpm dev
```
Without `DATABASE_URL`, public pages use clearly labelled demo tournaments. With a database: `pnpm db:migrate && pnpm db:seed`.

## 4. Architecture
Server Components read data directly. Server Actions handle first-party mutations. Route Handlers expose health, tournament and Better Auth APIs. PostgreSQL is the source of truth for slots, registrations, results and audit-sensitive state. No separate Express backend.

## 5. Roadmap
Complete auth UI wiring, OTP/email, organizer/admin, room operations, results verification, leaderboard, profile/statistics, notifications, uploads, realtime lobby, observability and production launch checks. See `docs/ARCHITECTURE.md`.
