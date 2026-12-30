# Architecture and Research Decision

| No. | Title | Description | Section |
|---:|---|---|---:|
| 1 | Decision | Chosen complete stack | 1 |
| 2 | Matrix | Alternatives considered | 2 |
| 3 | Design layers | Non-flat colour system | 3 |
| 4 | Remaining work | Honest migration list | 4 |

## 1. Decision
Researched 30 Dec 2026. Chosen: Next.js 16 App Router modular monolith, TypeScript, Tailwind 4, Drizzle + Neon Postgres, Better Auth, Zod 4, TanStack Query selectively, Vitest/Playwright, Vercel. Scale path: Upstash Redis/QStash, Ably, Sentry/OpenTelemetry.

## 2. Matrix
| Area | Choose | Why / alternative |
|---|---|---|
| Backend | Next Server Actions + Route Handlers | No Express leftover, one deployable, RSC data reads |
| ORM | Drizzle | SQL-close, serverless, readable SQL migrations; Prisma deferred |
| Auth | Better Auth | Database sessions/revocation; Auth.js maintenance mode for new apps |
| Client data | RSC first, TanStack Query for live UI | Avoid query-everywhere complexity |
| Queue/realtime | QStash + Ably later | Postgres outbox remains truth |
| Observability | Sentry + OpenTelemetry | Errors, traces, alerts |

Sources: nextjs.org/docs, better-auth.com/docs, orm.drizzle.team/docs, zod.dev/v4, neon.com/docs, upstash.com, ably.com/docs, docs.sentry.io.

## 3. Design layers
TrueValue public structure was inspected as inspiration only; no code/text/assets copied. Difference comes from layered tones: page base -> panel -> card -> inner well -> chip/button, hairline borders, inset highlight, hover lift and a separate giant footer/legal layer. Purple, Emerald, White and Night each keep those layers distinct; adjacent layers never share one flat colour.

## 4. Remaining work
Auth form wiring + OTP/email delivery, full registration transaction, check-in/room release, organizer/admin, teams/invites, results/leaderboard/profile/stats, notifications, uploads/object storage, realtime, rate limiting, Sentry, SEO launch, load/accessibility QA and production deployment.
