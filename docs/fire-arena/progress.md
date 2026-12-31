# Fire Arena progress

Updated: 2026-12-31 IST. Branch: `fire-arena/master-execution`. No remote push/deploy/DNS/indexing/real money.

## Baseline verified
- HEAD before work: 476136c design polish; working tree clean; no local git remote configured.
- Routes present: home, tournaments, detail, login, register, dashboard shell; API health/tournaments/auth.
- Baseline: typecheck PASS, Vitest 1/1 PASS.
- Historical doc discrepancy: new DB/auth are foundation only; demo fallback can mask DB errors in listTournaments (to fix); dashboard/login/register shells.

## Active
- Phase 1 fresh competitor + official-docs research; Phase 2 audit/coverage.
- Next: schema/domain expansion, auth+OTP local mail catcher, tournament join/checkin/room/results, community/support/admin, QA E01-E14.

## Rollback
- Each batch local commit; revert batch commit. Old repo read-only.

## Batch update 31 Dec 2026
- Commits: b55744d research/coverage, 1031039 schema/domain, 9207da6 auth/actions, 1a00865 complete modules.
- Implemented: auth OTP/reset UI, tournaments filters/detail/join/check-in/room, dashboard, my-matches, leaderboard, profile, statistics, teams/invites, LFT, notifications, support, 8 guides, organizer, admin, search Ctrl+K, mobile nav, health/cron/search APIs, robots/sitemap/manifest, upload local private.
- Verified local DB/auth/race/build/lint/unit/E2E Firefox. Remaining: live Brevo, production DB/storage/realtime/monitoring, legal, deploy/domain/indexing (not authorized), deeper E02-E14 browser scenarios, Chromium/WebKit/Lighthouse/load.
- Rollback: branch fire-arena/master-execution, base 476136c; revert batch commits. No remote push/deploy.

## Free SMTP mail update 31 Dec 2026
- Brevo asked for payment, so production mail no longer defaults to Brevo. `src/lib/mail.ts` now defaults to generic SMTP via nodemailer in production (`MAIL_MODE=smtp`, `SMTP_HOST/PORT/USER/PASS/FROM`, implicit TLS on port 465, STARTTLS on 587). Local catcher stays the non-production default. `MAIL_MODE=brevo` remains optional legacy only.
- Free preset documented in `.env.example`: Mailjet free plan — host `in-v3.mailjet.com`, port 587, 6,000 emails/month, 200/day, no card. Owner action: create free Mailjet account, verify sender, put API key/secret + verified sender into Vercel env (never in chat/git), then real inbox OTP test. Any other free SMTP provider works with the same variables.
- Remaining live-mail blocker is now free Mailjet account/sender setup + deploy approval, not Brevo payment.

## Partial-update batch (31 Dec 2026)
- FIXED tournament tabs/filters/leaderboard scroll reset, auth full reload, same-page link scroll, pending submit states, responsive overflow sampled routes.
- Remaining: deploy approval, Chromium/WebKit/Lighthouse/real-device QA.

## ThemeKit local-equivalents QA (31 Dec 2026)
- Package decision unchanged: `@truevalue-products/platform-shell` 1.2.0 unavailable/private, NOT installed/imported; original local equivalents only (globals.css tokens/components). Register R001–R209: Adopt 59 + Adapt 118 + Retain 8 + Exclude 24 = 209.
- QA run on uncommitted diff, prod build + demo/no-DB, Firefox headless: 40 theme screenshots (5 routes × 4 themes × 390x844/1366x768), 48 overflow combos all 0px, typecheck/Vitest 18/18/lint 0 errors/build/E2E 1/1 PASS. Evidence `docs/fire-arena/screenshots/themekit-qa/` (+ qa-report.json, extra-report.json).
- Fixed 5 defects: cookie theme overwritten by hydration fallback; duplicate theme-menu aria-label breaking getByLabel/E2E; Escape reopening theme menu via focus-open; mobile h1/stat mid-word breaks; Emerald button contrast 2.54→5.34:1.
- A01–A24: PASS 2 (A04, A17), PARTIAL 15, BLOCKED 5 (A07, A12, A13, A20, A23 — need DB/auth fixtures), NOT TESTED 2 (A08, A15). Full table in verification.md. Remaining: authenticated DB run for registration/tab form preservation and role/state tests, fresh-copy install, rollback rehearsal, Chromium/WebKit, real devices.

## Audit V4 (31 Dec 2026)
B01-B06 fixed local demo, U01/U02 measured pass, U05 footer fixed, U03/U04 partial, U07 blocked (no DB fixtures). A: 2 PASS / 17 PARTIAL / 5 BLOCKED / 0 UNRUN. R: 59/118/8/24=209 unchanged. Ledger: audit-v4-ledger.md. Live verification pending deploy.
