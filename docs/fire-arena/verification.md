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

## ThemeKit local-equivalents QA (31 Dec 2026, uncommitted diff)

Environment: production build (`next build`, 31 routes) + `next start -p 3100`, `DEMO_MODE=true`, no `DATABASE_URL` (health: database not_configured, realMoneyEnabled false), Firefox headless via Playwright. Authenticated/DB flows could not run in this environment; they are marked BLOCKED below, not passed.

Package decision: `@truevalue-products/platform-shell` 1.2.0 is a local release candidate, unavailable/private to this project. It was NOT installed or imported: the name is absent from `package.json`, `pnpm-lock.yaml`, `src/` (except a negative assertion in `src/lib/theme.test.ts`) and the production bundle; no preview-host requests. All ThemeKit patterns are original local equivalents in `src/app/globals.css` (semantic tokens, status pairs, geometry/motion scale, tabs/menu/dialog/table/state classes) plus existing components. Register: `docs/fire-arena/themekit-register.md`, R001–R209 each once — Adopt 59 + Adapt 118 + Retain 8 + Exclude 24 = 209 (recounted by grep this run).

Evidence: `docs/fire-arena/screenshots/themekit-qa/` — 40 screenshots (home, tournaments, detail, dashboard, login × Purple/Emerald/White/Night via `fire-arena-theme` cookie × 390x844 + 1366x768, all HTTP 200, correct `data-theme`, zero overflow), `qa-report.json`, `extra-report.json`, `a21-320-rtl-hindi.png`, `a10-zoom200-home.png`. Responsive overflow sweep: 8 routes (home, tournaments, detail, dashboard, login, leaderboard, organizer, admin) × widths 320/390/768/1024/1366/1920 = 48 combos, all overflow 0px. Console/page errors: none in screenshot run.

Checks: typecheck PASS; Vitest 18/18 PASS (theme tokens 5); ESLint 0 errors, 3 pre-existing warnings; production build PASS; Playwright Firefox E2E 1/1 PASS; brand guard PASS. Bundle: `.next/static` 732K total, one CSS file 52,816 bytes, single React 19.1.0.

Defects found and fixed this run:
1. Cookie theme overwritten on hydration: `ThemeMenu` fell back to Purple when localStorage was empty, ignoring the server-rendered cookie theme — all four theme screenshots initially rendered Purple. Fixed to validate query/localStorage, then fall back to `document.documentElement.dataset.theme`. Re-shot: White/Emerald/Night now render correctly; `?theme=night` override also verified.
2. Theme menu `aria-label="Colour theme"` duplicated the button label and broke `getByLabel("Colour theme")` (strict-mode violation, would break the existing E2E). Renamed to "Theme options".
3. Escape closed the theme menu but focus-return reopened it (`onFocus` opened the menu). Removed focus-open; Escape now leaves menu closed (`aria-hidden=true`) with focus on the button. Click/hover/Enter still open it.
4. Mobile heading/stat word-breaks: "Tournaments"/"Leaderboard" h1 broke mid-word at 390px (now `text-4xl sm:text-5xl`), home hero stats "Timed"/"Public" broke mid-word (now `text-base sm:text-xl whitespace-nowrap`).
5. Emerald primary button contrast: white on `#10b981` = 2.54:1. Darkened `--primary` to `#0b7a55` (5.34:1). Other computed contrasts: text/bg 15.1–18.7, muted/bg 6.6–12.5, White button 5.7, Night button 14.9, status pairs 6.4–12.4; Purple button top-of-gradient 4.23:1 (gradient darkens to `#6d28d9`), left as brand colour and noted.

Tab/scroll/form: tournament tabs are client state + `history.replaceState` (code: `src/components/tournament-tabs.tsx`); registration form sits above the tablist and stays mounted. Runtime (demo has no join form — login-to-join only — so a probe input with value `123456789` was placed where the form sits): 5 cycles × 4 tabs via DOM clicks, window marker and probe value preserved, scrollY stayed 500, tab-strip document position moved 0.62px, URL updated per tab, deep link `?tab=rules` selects Rules. Playwright `framenavigated` fires on replaceState, so navigation absence is proven by marker/probe survival, not by that counter. Real registration-form preservation still needs an authenticated DB run.

Animation computed: `main.page-enter` = `page-in 0.38s`; tab panel = `page-in 0.22s` (motion-normal); shooting-stars children animate `star-twinkle`/`meteor-fall` (opacity sampled 0.848 → 0.622 over 900ms); hero grid `grid-drift`. Reduced-motion emulation: main animation `none`, shooting-stars `display:none`.

### A01–A24 results (definitions: Fire_Arena_ThemeKit_Final_v2.md)

Summary: PASS 2 · PARTIAL 15 · BLOCKED 5 · NOT TESTED 2. PARTIAL means the demo/no-DB subset ran and passed; the named remainder did not run.

| ID | Test | Result | Evidence / limitation |
|---|---|---|---|
| A01 | Clean install + build, fresh copy | PARTIAL | Prod build PASS in existing copy, single React, no hydration errors in console; fresh `pnpm install` in a clean copy not run. |
| A02 | Theme change, dialog open, navigate, reload, switch accounts | PARTIAL | Dialog-open switch, menu choose → localStorage+cookie, reload and navigate keep Emerald; account switch BLOCKED (no DB/auth). |
| A03 | Registration data, scroll, cycle tabs ×5 | PARTIAL | Probe input + marker + scroll preserved over 20 tab switches; real join form absent in demo, needs authenticated DB run. |
| A04 | Tab strip position before/after | PASS | Document-top delta 0.62px (< 4px), scrollY unchanged at 500. |
| A05 | Deep-link Rules, tab change, back/forward | PARTIAL | Deep link selects Rules; tab change uses replaceState (no new history entry by design), Back returns to prior entry, Forward restores `?tab=results`. |
| A06 | Throttle/reorder/fail filtering, search, paging | PARTIAL | Filter `q=squad` latest result shown, URL updated; throttle/failure/reorder simulation not run. |
| A07 | Save/unsave/join/retry lost response | BLOCKED | No database/auth in this environment. |
| A08 | App switch, background refresh, resize/rotate, return | NOT TESTED | Resize covered by overflow sweep only; draft/modal survival not exercised. |
| A09 | Motion on/off, laptop/phone, route return | PARTIAL | Computed animations + two time samples; reduced-motion removes animation/stars; both sizes screenshotted; duplicate-loop check is code-level only. |
| A10 | Long names, Hindi, zoom, short screens, tables, keyboards | PARTIAL | 48 overflow combos 0px, 200%-zoom simulation 0px, Hindi/RTL sample at 320px 0px; real long-name data and full table/keyboard sweep not run. |
| A11 | Keyboard: tabs, search, theme, dialogs, forms | PARTIAL | Tab Arrow/Home/End + focus follows, theme menu ArrowDown + Escape/focus-return (after fix), Ctrl+K open/Escape; form error association not runtime-tested. |
| A12 | All eleven states incl. revoked/session expiry | BLOCKED | Demo empty/demo states visible; revoked-access and session-expiry need auth fixtures. |
| A13 | Guest/player/captain/organizer/admin fixtures | BLOCKED | Guest/demo only; role fixtures need DB. |
| A14 | Payload/timing/CLS/animation comparison | PARTIAL | Static 732K, CSS 52.8KB measured; no before/after median trials or CLS trace. |
| A15 | Rollback rehearsal, isolated copy | NOT TESTED | Diff is uncommitted and revertible file-by-file; rehearsal not performed. |
| A16 | Adopted components in gallery/harness | PARTIAL | No gallery/`src/components/ui/*` harness exists yet; components inspected on real routes + code. |
| A17 | Package/CSS in production build | PASS | No platform-shell/preview-host strings in src/package/lock/bundle (negative test only), one CSS file, single React 19.1.0. |
| A18 | Purple→White→Emerald→Night with menu/dialog visible | PARTIAL | With search dialog open, computed dialog background correct per theme, focus stayed in dialog; contrast ratios computed (see above); notification-visible switch not run. Body text colour lags ~0.35s due to colour transition. |
| A19 | Density sizes list/detail/organizer/mobile | PARTIAL | Computed: desktop btn h36, input/select h38, badge h22; mobile btn2/input h44, select h45, `--control-h` 36/44px, `--badge-h` 22px, `--row-h` 40px. Exception: chip renders h25 (min-height + padding/border). |
| A20 | Mode switch, invalid registration, slow retry, account change | BLOCKED | Needs DB/auth registration. |
| A21 | 320px + 200% zoom, Hindi/English, RTL | PARTIAL | 320px overflow 0 with injected Hindi/RTL/long-word sample, zoom simulation 0; layout only — no translation/RTL support claimed. |
| A22 | Public HTML, metadata, indexing, print | PARTIAL | No-JS home renders real h1/content, robots `noindex, nofollow` + robots.txt disallow, description present; no OpenGraph tags, unknown tournament slug returns soft-404 (200 with not-found UI, streaming shell), print CSS code-only. |
| A23 | Check-in background/restore, disconnect, server removal | BLOCKED | Needs DB/auth check-in. |
| A24 | Reconcile inventory, mapping, diff, report | PARTIAL | Register recounted 209 (59/118/8/24), package decision recorded, limitations named here; not every route visually reviewed (8 routes overflow-swept, 5 screenshotted ×4 themes). |

## Audit V4 verification (31 Dec 2026)
Unit 23/23, typecheck PASS, lint 0 errors, build PASS. Firefox demo QA screenshots/audit-v4 + qa-report.json: featured 673.6px, first card 892.3px @1363x936, detail tab strip 924.6px, tab cycles scroll 500 stable, overflow 0 (320-1920). Chromium/WebKit/real-device/Lighthouse not run.
