# Verification

Environment: local VM, Node/pnpm lockfile, no DATABASE_URL baseline, synthetic only. Revision baseline 476136c.
- typecheck PASS; Vitest 1/1 PASS (tautology noted); Next build PASS 10 dynamic routes (audit); lint BROKEN next lint removed; runtime smoke public pages 200, leaderboard/robots/sitemap 404, auth session 503 no DB, soft-404 detail.
- Screenshots: docs/screenshots existing design shots.
- Failures to fix: silent demo fallback, dead auth forms, public dashboard, dead leaderboard/mobile nav, theme focus/Escape, env flags unread, health always ok.

## Master execution verification (31 Dec 2026)
- Isolated Postgres 19 beta binaries in /tmp, port 55433, db firearena_local. Migrations 0000+0001 applied from empty: 28 tables. Seed run twice: repeatable.
- Auth E01 partial: register player1/player2 synthetic, OTP mail local catcher exactly 1 mail after sendOnSignUp fix, verify-email success, get-session success, sign-in success. Reset/history/provider delivery not live-tested.
- Slot race: 2 concurrent joins, slots=1 => 1 confirmed + 1 waitlisted. Room credentials exist in matches; checked-in confirmed count 0 before check-in, UI selects credentials only after confirmed+checked-in+release window.
- API: health database up realMoney false; tournaments DB rows; search results; cron secret transitions 0/0/0 idempotent shape; leaderboard 200.
- Typecheck pass, ESLint 0 errors 6 warnings, Vitest 5/5, Next build pass 30 routes, brand guard pass.
- Playwright Firefox E2E 1/1 pass: home, theme hover, Ctrl+K, guides, tournament filter, mobile 390 no overflow after overflow-x clip fix.
- Screenshots: docs/fire-arena/screenshots/ home/tournaments/guides/leaderboard desktop + home mobile.
- Not run/blocked: Chromium/WebKit, Lighthouse, load test, Brevo live delivery, Neon/Vercel deploy, object storage, Ably/QStash/Sentry live, legal/Garena review. Real money disabled.

## Free SMTP mail verification (31 Dec 2026)
- Config-selection unit tests (`src/lib/mail.test.ts`, no secrets): local default outside production, smtp default in production, Mailjet preset 587 STARTTLS, 465 implicit TLS, default port 587, missing-variable errors name variables without leaking values, invalid port rejected, brevo explicit legacy opt-in, unknown mode rejected.
- Live provider delivery NOT tested: no Mailjet account/sender credentials yet. Local catcher path unchanged from earlier OTP verification.

## Partial updates / scroll / animation / responsive (31 Dec 2026)
- Root cause: tournament tabs were searchParams Links and filters were GET forms, causing server navigation + scroll-to-top; auth used location.href full reloads.
- Fixed: client TournamentTabs (history.replaceState, no nav, form/scroll preserved), FilterForm (router.replace scroll:false, useTransition pending, debounced search, select auto-apply), pagination/clear/admin/support same-page links scroll={false}, auth router.push, SubmitButton pending state on mutation forms, scrollbar-gutter stable, responsive/animation CSS audit.
- Tests: typecheck PASS, unit 14/14 PASS, build PASS 30 routes. Firefox overflow check 27 route-width combos (320-1920, home/tournaments/leaderboard) all overflow 0. Screenshots docs/fire-arena/screenshots/responsive/.
- Not tested: Chromium/WebKit, real devices, Lighthouse, authenticated E2E all roles.
