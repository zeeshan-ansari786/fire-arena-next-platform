# Fire Arena Audit V4 ledger (31 Dec 2026, local demo Firefox)

Baseline: branch fire-arena/master-execution, bc19918. Environment: production build,
DEMO_MODE=true, no DATABASE_URL, Playwright Firefox emulation (not real device).
Live verification pending deploy. Real money disabled, staging noindex.

## B01–B06
| ID | Root cause | Fix | Evidence | Result |
|---|---|---|---|---|
| B01 Squad shows Solo | Detail derived Format from stored teamSize (stale DB default 1), not mode | modeInfo() in src/lib/domain.ts; detail/card/mapRow derive team size from mode; unknown mode = "Mode unavailable", never Solo | Unit B01; QA squad text "Squad · team of 4", 14/24-style unit text; screenshots/audit-v4/qa-report.json | PASS (local demo; live pending) |
| B02 Duo shows Solo | Same shared cause | Same fix | Unit B02; QA duo "Duo · team of 2", "14 of 24 duos filled" | PASS (local demo) |
| B03 Upcoming labelled Live | Home hardcoded "Live now", directory "Live rooms" | anyLive from status; statusLabel(); directory "Registration open" | Unit phase boundaries + labels; QA home hasLiveNow=false, chip "Upcoming" | PASS (local demo; DB clock transitions unit-tested) |
| B04 Internal copy | Hero "{source} data" rendered "database data" | joinableLabel() zero/one/many/error/demo truthful copy | Unit B04; QA hasDatabaseData=false | PASS (local demo) |
| B05 Inactive tabs missing panels | Only selected panel rendered | All 4 panels mounted, hidden+inert inactive, aria-controls/labelledby, URL preserves other params | QA: 4/4 targets resolve, 1 visible; 5 cycles scrollY 500→500, tab top 424.60→424.60 | PASS (guest demo; signed-in form PARTIAL) |
| B06 Progressbar unnamed | Detail progressbar had no accessible name; card only "%" | capacityText() aria-label+valuetext with unit on card+detail | Unit B06; QA progress labels Solo/Duo/Squad with units | PASS (local demo) |

## U01–U07
| ID | Change | Measured evidence | Result |
|---|---|---|---|
| U01 Home | Compact hero, featured match in hero, truthful count | 1363×936 featured action top 673.6px, first card top 892.3px (<936); 1366×768 featured 673.6px (<768); overflow 0 | PASS (demo Firefox) |
| U02 Detail | Compact header/stats/timeline spacing | Tab strip top 924.6px at 1363×936 (<936), was ~1099px audit / 963.8px pre-compaction | PASS (guest demo; long Squad form signed-in PARTIAL) |
| U03 Cards | Mode label+unit, status label, named progress, save separate control (existing) | QA card/detail agree mode/unit/status | PARTIAL (organizer identity/deadline fields not in data model) |
| U04 Density | Existing shared control geometry retained; no regression | Lint/typecheck/build pass; prior A19 measurement stands | PARTIAL |
| U05 Footer/nav | Removed Admin + Service health from guest footer; Host = host/guide/support; staging marker kept | Code src/components/footer.tsx | PASS (guest; role matrix PARTIAL) |
| U06 Preserve | Tabs/scroll/theme/search untouched except B05 panel mounting | Tab cycles scroll stable; unit 23/23 | PASS (demo) |
| U07 Protected coverage | No DB fixtures in this VM run | Blocked: no isolated Postgres/auth fixtures | BLOCKED |

## A01–A24 (totals = 24)
- PASS 2: A04 (0px tab-top delta, scroll 500 stable), A17 (prior package/CSS check).
- PARTIAL 17: A01 (build pass, fresh install unrun — pnpm not on PATH), A02, A03, A05, A06, A08 (resize sweep only), A09, A10, A11, A14, A15 (rollback worktree build attempted, failed on symlinked node_modules/Turbopack root — not proven), A16 (dev gallery added src/app/component-gallery, production 404; not all components inspected), A18, A19, A21, A22 (OG/Twitter metadata added; soft-404/print still partial), A24.
- BLOCKED 5: A07, A12, A13, A20, A23 (isolated Postgres + auth/role fixtures unavailable; smallest step: provision local Postgres, seed users/roles/registrations, rerun).
- UNRUN 0. Total 2+17+5 = 24.

## R001–R209
Reconciled, unchanged: Adopt 59, Adapt 118, Retain 8, Exclude 24 = 209 unique IDs,
121 plain + 88 query views. Register is decision accounting, not interaction proof.
No reclassification forced. See themekit-register.md.

## Commands (31 Dec 2026)
- vitest: 23/23 PASS (was 18; +5 B-series tests)
- tsc --noEmit: PASS; eslint: 0 errors, 3 pre-existing warnings; brand guard PASS
- next build (DEMO_MODE=true): PASS, 31 routes incl. component-gallery
- Firefox QA: home/detail/sweep 320–1920 overflow 0; screenshots/audit-v4/{home-1363x936,home-390x844,detail-squad-1363x936}.png + qa-report.json
- Chromium/WebKit/real device/Lighthouse: NOT RUN (unavailable in VM)

## Rollback
Revert this commit; prior bc19918 styling/code returns. No DB migration in this change,
no data mutation (mode-derived display only, stale rows not rewritten).
