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
