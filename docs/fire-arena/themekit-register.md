# Fire Arena × TrueValue ThemeKit — Reference Coverage Register (R001–R209)

Status: accounting register only. This file records a decision for every reference destination in the appendix of `Fire_Arena_ThemeKit_Final_v2.md`. It does not claim any Fire Arena screen was redesigned, any component was imported, or any A-test passed. No `src/` file was edited to produce it.

## Package decision (read first)

- Reference package: `@truevalue-products/platform-shell` **1.2.0**, identified in the brief as a **local release candidate**. It is **unavailable/private** to this project: no authorized registry release, workspace dependency or supplied archive is present, and no permission/provenance/checksum/license evidence is on file.
- **No import:** the package name does not appear in `package.json`, `pnpm-lock.yaml` or `src/` (checked for this register). Nothing was installed, pinned, hotlinked, iframed or scraped from the preview host. No private package, token or proprietary source may enter this repository.
- **Local original equivalents:** every Adopt/Adapt decision below means *implement the pattern originally with the existing stack* (Next.js 16.5.3, React 19.1.0, Tailwind CSS 4.2.1, `lucide-react`), reusing existing Fire Arena components/CSS first. A local visual implementation is not a package install and must never be reported as one.
- **Future adapter seam:** keep local equivalents behind small Fire Arena-owned components (planned `src/components/ui/*`) so an official authorized package, if it ever becomes available, can replace them without rewriting screens. Unblock condition: authorized artifact + version/provenance/checksum/license + declared exports/peers + a passing isolated tournament-detail pilot (form, tabs, status, overlay, theme switch, slow data) before any bulk migration.
- **Reference overview, verified 31 Dec 2026: 72 compiled, 0 verified/docs.** "Compiled" is not "verified", importable or tested in Fire Arena; the 72 must not be imported to satisfy a count. The appendix separately records 212 sidebar links / 209 distinct destinations (121 plain paths + 88 query-specific views), all 209 opened with headings checked on 31 Dec 2026, the Tabs example switched to Activity, and the preview compatibility view showing 0 of 5 framework fixtures built. A heading check is a navigation inventory, not an interaction pass and not compatibility evidence.

## How to read this register

| Decision | Meaning here |
|---|---|
| Adopt | Pattern transfers directly; build/keep an original local equivalent with the same behaviour contract. |
| Adapt | Translate the pattern to Fire Arena's domain (matches, rosters, IST scheduling, organizer exceptions); never copy CRM/demo content, logos, product text or private implementation. |
| Retain | An existing Fire Arena equivalent/identity already covers it; the reference is only a check. |
| Exclude | Out of scope, irrelevant, or would imply using the unavailable package; reason stated per row. Revisit only on an explicit owner decision. |

Every row's review status is **Reviewed — heading checked 31 Dec 2026** (per the brief appendix). Interaction, boundary and recovery testing still has to happen on Fire Arena's own routes with synthetic data under the A-tests mapped per category; no row below earns an interaction pass from the heading check alone. If reference navigation has changed since, add new R-IDs rather than renumbering.

## Counts

| Decision | Count | Share of 209 |
|---|---:|---:|
| Adopt | 59 | 28.2% |
| Adapt | 118 | 56.5% |
| Retain | 8 | 3.8% |
| Exclude | 24 | 11.5% |
| **Total accounted** | **209** | **100%** |

| # | Category | Rows | Adopt | Adapt | Retain | Exclude |
|---:|---|---:|---:|---:|---:|---:|
| 1 | Overview and documentation | 6 | 0 | 6 | 0 | 0 |
| 2 | Foundations | 15 | 8 | 5 | 1 | 1 |
| 3 | Components • actions | 6 | 3 | 2 | 0 | 1 |
| 4 | Components • forms | 17 | 5 | 9 | 0 | 3 |
| 5 | Components • navigation | 8 | 2 | 5 | 1 | 0 |
| 6 | Components • data-display | 12 | 4 | 7 | 0 | 1 |
| 7 | Components • feedback | 10 | 5 | 4 | 0 | 1 |
| 8 | Components • overlays | 7 | 1 | 5 | 0 | 1 |
| 9 | Components • productivity | 7 | 1 | 5 | 0 | 1 |
| 10 | Components • communication | 6 | 0 | 4 | 0 | 2 |
| 11 | Components • layout | 8 | 5 | 3 | 0 | 0 |
| 12 | Layouts and patterns | 23 | 5 | 17 | 0 | 1 |
| 13 | Experience states | 12 | 11 | 1 | 0 | 0 |
| 14 | Workflows | 6 | 0 | 6 | 0 | 0 |
| 15 | Responsive | 7 | 2 | 3 | 1 | 1 |
| 16 | Public | 7 | 1 | 4 | 0 | 2 |
| 17 | Themes | 6 | 0 | 6 | 0 | 0 |
| 18 | Component-Consistency | 5 | 0 | 5 | 0 | 0 |
| 19 | Accessibility | 6 | 5 | 1 | 0 | 0 |
| 20 | Performance | 6 | 1 | 4 | 0 | 1 |
| 21 | Installation | 18 | 0 | 11 | 0 | 7 |
| 22 | Management review | 11 | 0 | 5 | 5 | 1 |
| | **Total** | **209** | **59** | **118** | **8** | **24** |

## Fire Arena mapping by category

Routes/files are the current repository state unless marked *planned*. Planned files are the local-equivalent home to create during implementation — they do not exist yet and this register does not create them. A-test IDs are from §7 of the brief; mapping a category to an A-test is a test obligation, not a result.

| Category | Fire Arena route(s) | File(s) / local equivalent | A-test(s) |
|---|---|---|---|
| Overview and documentation | All routes (decision record) | `docs/fire-arena/*.md`, `package.json`, `pnpm-lock.yaml` | A01, A17, A24 |
| Foundations | All routes, all four themes | `src/app/globals.css` (semantic variables), `src/components/theme-menu.tsx`, `src/lib/theme.test.ts` | A02, A09, A10, A18, A19, A21 |
| Components • actions | `/`, `/tournaments`, `/tournaments/[slug]`, `/dashboard`, `/organizer`, `/admin` | `src/components/submit-button.tsx`, `src/components/tournament-card.tsx`, `.btn`/`.btn2` in `src/app/globals.css`; planned `src/components/ui/*` local equivalents | A07, A11, A16, A19, A20 |
| Components • forms | `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`, `/tournaments/[slug]`, `/teams`, `/support`, `/organizer` | `src/components/auth-form.tsx`, `src/components/filter-form.tsx`, `src/app/actions.ts`; planned `src/components/ui/*` field equivalents | A03, A08, A11, A16, A20, A21 |
| Components • navigation | All routes; `/tournaments/[slug]` tabs; `/leaderboard` paging | `src/components/header.tsx`, `src/components/mobile-nav.tsx`, `src/components/tournament-tabs.tsx`, `src/components/search-dialog.tsx` | A03, A04, A05, A11, A16 |
| Components • data-display | `/tournaments`, `/tournaments/[slug]`, `/leaderboard`, `/statistics`, `/teams`, `/profile`, `/my-matches` | `src/components/tournament-card.tsx`, `src/components/dashboard-arena.tsx`, `.chip`/`.slot-bar` in `src/app/globals.css`; planned table/badge/status equivalents | A10, A13, A16, A19, A21 |
| Components • feedback | All routes; `/notifications`, `/my-matches`, `/support` | `src/app/**/loading.tsx`, `src/app/**/error.tsx`, `src/components/submit-button.tsx`, `.skeleton` in `src/app/globals.css`; planned alert/toast/empty equivalents | A06, A07, A12, A16, A23 |
| Components • overlays | Header (theme/search) on all routes; `/tournaments/[slug]` registration; `/organizer` confirmations | `src/components/theme-menu.tsx`, `src/components/search-dialog.tsx`; planned dialog/drawer/confirmation equivalents | A02, A08, A11, A16, A18 |
| Components • productivity | `/tournaments` filters, `/organizer`, `/admin`, global search | `src/components/filter-form.tsx`, `src/components/search-dialog.tsx`, `src/app/api/search/route.ts`; planned filter-bar/bulk-review equivalents | A06, A13, A16, A19 |
| Components • communication | `/support`, `/notifications`, `/teams`, `/looking-for-team` | `src/app/support/page.tsx`, `src/app/notifications/page.tsx`, `src/app/teams/page.tsx`; planned thread/inbox equivalents | A12, A13, A16, A23 |
| Components • layout | All routes | `src/app/layout.tsx`, `src/components/footer.tsx`, `.wrap`/`.panel`/`.card` in `src/app/globals.css` | A10, A16, A19, A21 |
| Layouts and patterns | Public `/` + `/tournaments`; player `/dashboard` + `/my-matches`; detail `/tournaments/[slug]`; auth `/login`/`/register`; tools `/organizer`/`/admin`; mobile all routes | `src/app/layout.tsx`, `src/components/dashboard-arena.tsx`, `src/components/header.tsx`, `src/components/footer.tsx`, `src/components/mobile-nav.tsx` | A03, A10, A13, A21, A22 |
| Experience states | All routes, scoped to the affected region; full-page only when the route is unavailable | `src/app/**/loading.tsx`, `src/app/**/error.tsx`, `src/app/not-found.tsx`; planned state components in `src/components/ui/*` | A06, A12, A23 |
| Workflows | `/dashboard`, `/my-matches`, `/teams`, `/organizer`, `/tournaments`, `/notifications` | `src/components/dashboard-arena.tsx`, `src/app/my-matches/page.tsx`, `src/app/organizer/page.tsx`, `src/lib/recommendations.ts` | A07, A12, A13, A20, A23 |
| Responsive | All routes, 320–2560 CSS px plus 200% zoom | `src/components/mobile-nav.tsx`, `src/app/globals.css`, `docs/fire-arena/screenshots/responsive/` | A09, A10, A19, A21 |
| Public | `/`, `/tournaments`, `/tournaments/[slug]`, `/guides`, `/guides/[slug]`, `/leaderboard` | `src/app/page.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/components/tournament-card.tsx` | A10, A21, A22 |
| Themes | All routes in Purple, Emerald, White and Night | `src/app/globals.css` (`[data-theme]` variables), `src/components/theme-menu.tsx`, `src/lib/theme.test.ts` | A02, A18, A21 |
| Component-Consistency | Component gallery/test harness (planned) plus key routes | `docs/fire-arena/verification.md`, `tests/e2e/home.spec.ts`, planned gallery under `src/components/ui/*` | A16, A19, A24 |
| Accessibility | All routes, all themes, keyboard/touch/zoom | `src/app/globals.css` (`:focus-visible`), `src/components/tournament-tabs.tsx`, `src/components/theme-menu.tsx`, `src/components/search-dialog.tsx` | A10, A11, A18, A21 |
| Performance | All routes, production build | `package.json`, `next.config.ts`, `docs/fire-arena/verification.md` | A01, A14, A17 |
| Installation | No route — build/CI only | `package.json`, `pnpm-lock.yaml`, `docs/fire-arena/themekit-register.md` (this file) | A01, A15, A17, A24 |
| Management review | No route — owner decisions; brand visible on all routes | `src/components/header.tsx`, `src/components/footer.tsx`, `docs/fire-arena/progress.md` | A15, A18, A24 |

## Register

### Overview and documentation (6)

Confirm adoption, architecture, theming boundaries and migration guidance.

Mapping: routes All routes (decision record) · files `docs/fire-arena/*.md`, `package.json`, `pnpm-lock.yaml` · tests A01, A17, A24.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R001 | [`/overview`](https://truevalue-themekit.devops-in1.workers.dev/overview) | Adapt | Translate the reference pattern to readiness, architecture and migration decisions recorded locally; do not copy CRM/demo content, logos or private implementation. |
| R002 | [`/documentation`](https://truevalue-themekit.devops-in1.workers.dev/documentation) | Adapt | Translate the reference pattern to readiness, architecture and migration decisions recorded locally; do not copy CRM/demo content, logos or private implementation. |
| R003 | [`/documentation/getting-started`](https://truevalue-themekit.devops-in1.workers.dev/documentation/getting-started) | Adapt | Translate the reference pattern to readiness, architecture and migration decisions recorded locally; do not copy CRM/demo content, logos or private implementation. |
| R004 | [`/documentation/architecture`](https://truevalue-themekit.devops-in1.workers.dev/documentation/architecture) | Adapt | Translate the reference pattern to readiness, architecture and migration decisions recorded locally; do not copy CRM/demo content, logos or private implementation. |
| R005 | [`/documentation/usage-guidelines`](https://truevalue-themekit.devops-in1.workers.dev/documentation/usage-guidelines) | Adapt | Translate the reference pattern to readiness, architecture and migration decisions recorded locally; do not copy CRM/demo content, logos or private implementation. |
| R006 | [`/documentation/developer-guide`](https://truevalue-themekit.devops-in1.workers.dev/documentation/developer-guide) | Adapt | Translate the reference pattern to readiness, architecture and migration decisions recorded locally; do not copy CRM/demo content, logos or private implementation. |

### Foundations (15)

Map approved colors, text, geometry and motion to Fire Arena variables.

Mapping: routes All routes, all four themes · files `src/app/globals.css` (semantic variables), `src/components/theme-menu.tsx`, `src/lib/theme.test.ts` · tests A02, A09, A10, A18, A19, A21.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R007 | [`/foundations/colors`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R008 | [`/foundations/colors/brand-reference`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/brand-reference) | Adapt | Comparison only (e.g. Quiet Ledger / Harbour Teal hierarchy and contrast); Fire Arena brand values stay local. |
| R009 | [`/foundations/colors/semantic-surfaces`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/semantic-surfaces) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R010 | [`/foundations/colors/text-borders`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/text-borders) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R011 | [`/foundations/colors/component-states`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/component-states) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R012 | [`/foundations/colors/contrast-checker`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/contrast-checker) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R013 | [`/foundations/colors/token-reference`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/token-reference) | Adapt | Token names/roles are mapped to Fire Arena semantic variables; reference token values are not copied wholesale. |
| R014 | [`/foundations/colors/platform-brand`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/platform-brand) | Exclude | TrueValue platform brand identity; Fire Arena keeps the FA Apex mark and its own spelling/identity. |
| R015 | [`/foundations/colors/guidelines`](https://truevalue-themekit.devops-in1.workers.dev/foundations/colors/guidelines) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R016 | [`/foundations/typography`](https://truevalue-themekit.devops-in1.workers.dev/foundations/typography) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R017 | [`/foundations/spacing`](https://truevalue-themekit.devops-in1.workers.dev/foundations/spacing) | Adopt | Pattern transfers directly to the semantic token layer in Purple, Emerald, White and Night; implement as an original local equivalent — no package import. |
| R018 | [`/foundations/sizing`](https://truevalue-themekit.devops-in1.workers.dev/foundations/sizing) | Adapt | Compact desktop geometry is a starting point only; mobile controls keep at least 44×44 CSS px touch areas and never clip text. |
| R019 | [`/foundations/icons`](https://truevalue-themekit.devops-in1.workers.dev/foundations/icons) | Retain | Keep the existing single icon family (`lucide-react`) and consistent stroke weight; do not add a second icon set. |
| R020 | [`/foundations/shadows`](https://truevalue-themekit.devops-in1.workers.dev/foundations/shadows) | Adapt | Layered elevation fits Fire Arena surfaces, kept restrained — no excessive blur/shadow to separate adjacent layers. |
| R021 | [`/foundations/motion`](https://truevalue-themekit.devops-in1.workers.dev/foundations/motion) | Adapt | Control timings adapted (quick/normal/sheet/exit); ambient shooting stars keep their own cadence and reduced-motion stops unnecessary motion. |

### Components • actions (6)

Distinguish navigation from mutations. Guard repeated actions.

Mapping: routes `/`, `/tournaments`, `/tournaments/[slug]`, `/dashboard`, `/organizer`, `/admin` · files `src/components/submit-button.tsx`, `src/components/tournament-card.tsx`, `.btn`/`.btn2` in `src/app/globals.css`; planned `src/components/ui/*` local equivalents · tests A07, A11, A16, A19, A20.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R022 | [`/components/actions`](https://truevalue-themekit.devops-in1.workers.dev/components/actions) | Adapt | Translate the reference pattern to Join, check-in, save, copy, retry and destructive actions; do not copy CRM/demo content, logos or private implementation. |
| R023 | [`/components/actions/button`](https://truevalue-themekit.devops-in1.workers.dev/components/actions/button) | Adopt | Pattern transfers directly to Join, check-in, save, copy, retry and destructive actions; implement as an original local equivalent — no package import. |
| R024 | [`/components/actions/icon-button`](https://truevalue-themekit.devops-in1.workers.dev/components/actions/icon-button) | Adopt | Pattern transfers directly to Join, check-in, save, copy, retry and destructive actions; implement as an original local equivalent — no package import. |
| R025 | [`/components/actions/split-button`](https://truevalue-themekit.devops-in1.workers.dev/components/actions/split-button) | Exclude | No Fire Arena action needs a split primary/secondary pair; one clear next action per card/screen avoids hidden choices. |
| R026 | [`/components/actions/button-group`](https://truevalue-themekit.devops-in1.workers.dev/components/actions/button-group) | Adapt | Grouped choices fit Solo/Duo/Squad and filter toggles, with one selected state and keyboard support. |
| R027 | [`/components/actions/link`](https://truevalue-themekit.devops-in1.workers.dev/components/actions/link) | Adopt | Pattern transfers directly to Join, check-in, save, copy, retry and destructive actions; implement as an original local equivalent — no package import. |

### Components • forms (17)

Verify field behavior, mobile keyboard, time zone, upload recovery and error summary. Do not collect unnecessary personal data.

Mapping: routes `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`, `/tournaments/[slug]`, `/teams`, `/support`, `/organizer` · files `src/components/auth-form.tsx`, `src/components/filter-form.tsx`, `src/app/actions.ts`; planned `src/components/ui/*` field equivalents · tests A03, A08, A11, A16, A20, A21.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R028 | [`/components/forms`](https://truevalue-themekit.devops-in1.workers.dev/components/forms) | Adapt | Translate the reference pattern to UID, nickname, OTP, teammate, filter and organizer fields; do not copy CRM/demo content, logos or private implementation. |
| R029 | [`/components/forms/input`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/input) | Adopt | Pattern transfers directly to UID, nickname, OTP, teammate, filter and organizer fields; implement as an original local equivalent — no package import. |
| R030 | [`/components/forms/textarea`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/textarea) | Adapt | Translate the reference pattern to UID, nickname, OTP, teammate, filter and organizer fields; do not copy CRM/demo content, logos or private implementation. |
| R031 | [`/components/forms/select`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/select) | Adopt | Pattern transfers directly to UID, nickname, OTP, teammate, filter and organizer fields; implement as an original local equivalent — no package import. |
| R032 | [`/components/forms/multi-select`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/multi-select) | Adapt | Only where multi-value filtering/teammate selection is real; keep the short Solo path free of it. |
| R033 | [`/components/forms/checkbox`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/checkbox) | Adopt | Pattern transfers directly to UID, nickname, OTP, teammate, filter and organizer fields; implement as an original local equivalent — no package import. |
| R034 | [`/components/forms/radio`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/radio) | Adapt | Translate the reference pattern to UID, nickname, OTP, teammate, filter and organizer fields; do not copy CRM/demo content, logos or private implementation. |
| R035 | [`/components/forms/switch`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/switch) | Adapt | Translate the reference pattern to UID, nickname, OTP, teammate, filter and organizer fields; do not copy CRM/demo content, logos or private implementation. |
| R036 | [`/components/forms/search-input`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/search-input) | Adopt | Pattern transfers directly to UID, nickname, OTP, teammate, filter and organizer fields; implement as an original local equivalent — no package import. |
| R037 | [`/components/forms/date-picker`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/date-picker) | Adapt | Organizer scheduling only, shown and entered in IST with the date stated in words beside the control. |
| R038 | [`/components/forms/time-picker`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/time-picker) | Adapt | Organizer scheduling only, IST-labelled; players see a stated start time, not a picker. |
| R039 | [`/components/forms/date-range-picker`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/date-range-picker) | Exclude | No reporting range is needed; single-date/status filters cover discovery and organizer work with less error surface. |
| R040 | [`/components/forms/phone-input`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/phone-input) | Exclude | No phone number is collected (email OTP auth); do not collect unnecessary personal data. |
| R041 | [`/components/forms/file-upload`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/file-upload) | Adapt | Avatar/result-proof/support uploads only, with type/size limits, progress, failure recovery and no fake success. |
| R042 | [`/components/forms/rich-text-editor`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/rich-text-editor) | Exclude | Plain text covers support/profile needs; a rich-text editor adds XSS, sanitisation and mobile cost for no product gain. |
| R043 | [`/components/forms/autocomplete`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/autocomplete) | Adapt | Translate the reference pattern to UID, nickname, OTP, teammate, filter and organizer fields; do not copy CRM/demo content, logos or private implementation. |
| R044 | [`/components/forms/form-validation`](https://truevalue-themekit.devops-in1.workers.dev/components/forms/form-validation) | Adopt | Pattern transfers directly to UID, nickname, OTP, teammate, filter and organizer fields; implement as an original local equivalent — no package import. |

### Components • navigation (8)

Match URL, keyboard focus and active state. Maintain touch access.

Mapping: routes All routes; `/tournaments/[slug]` tabs; `/leaderboard` paging · files `src/components/header.tsx`, `src/components/mobile-nav.tsx`, `src/components/tournament-tabs.tsx`, `src/components/search-dialog.tsx` · tests A03, A04, A05, A11, A16.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R045 | [`/components/navigation`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation) | Adapt | Translate the reference pattern to header, mobile navigation, tournament tabs and paging; do not copy CRM/demo content, logos or private implementation. |
| R046 | [`/components/navigation/tabs`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation/tabs) | Adopt | Pattern transfers directly to header, mobile navigation, tournament tabs and paging; implement as an original local equivalent — no package import. |
| R047 | [`/components/navigation/breadcrumb`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation/breadcrumb) | Adapt | Detail/guide pages only where depth is real; top-level routes keep header/mobile navigation instead. |
| R048 | [`/components/navigation/pagination`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation/pagination) | Adapt | Translate the reference pattern to header, mobile navigation, tournament tabs and paging; do not copy CRM/demo content, logos or private implementation. |
| R049 | [`/components/navigation/dropdown-menu`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation/dropdown-menu) | Adopt | Pattern transfers directly to header, mobile navigation, tournament tabs and paging; implement as an original local equivalent — no package import. |
| R050 | [`/components/navigation/stepper`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation/stepper) | Adapt | Used as the match timeline (registration → check-in → room → results) and genuine sequences only, not as decoration. |
| R051 | [`/components/navigation/segmented-control`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation/segmented-control) | Adapt | Translate the reference pattern to header, mobile navigation, tournament tabs and paging; do not copy CRM/demo content, logos or private implementation. |
| R052 | [`/components/navigation/bottom-navigation`](https://truevalue-themekit.devops-in1.workers.dev/components/navigation/bottom-navigation) | Retain | Keep the existing `MobileNav` bottom navigation; reference guidance only checks active state and touch access. |

### Components • data-display (12)

Explain slots, waitlists, points and rankings. Provide text equivalents for visuals.

Mapping: routes `/tournaments`, `/tournaments/[slug]`, `/leaderboard`, `/statistics`, `/teams`, `/profile`, `/my-matches` · files `src/components/tournament-card.tsx`, `src/components/dashboard-arena.tsx`, `.chip`/`.slot-bar` in `src/app/globals.css`; planned table/badge/status equivalents · tests A10, A13, A16, A19, A21.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R053 | [`/components/data-display`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display) | Adapt | Translate the reference pattern to tournament cards, slots, roster, points, rankings and statistics; do not copy CRM/demo content, logos or private implementation. |
| R054 | [`/components/data-display/table`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/table) | Adapt | Translate the reference pattern to tournament cards, slots, roster, points, rankings and statistics; do not copy CRM/demo content, logos or private implementation. |
| R055 | [`/components/data-display/data-grid`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/data-grid) | Exclude | A heavy CRM data grid is out of scope; labelled tables/summaries cover roster, points and organizer rows. |
| R056 | [`/components/data-display/card`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/card) | Adopt | Pattern transfers directly to tournament cards, slots, roster, points, rankings and statistics; implement as an original local equivalent — no package import. |
| R057 | [`/components/data-display/badge`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/badge) | Adopt | Pattern transfers directly to tournament cards, slots, roster, points, rankings and statistics; implement as an original local equivalent — no package import. |
| R058 | [`/components/data-display/avatar`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/avatar) | Adapt | Player/team identity with initials fallback, privacy-respecting sizes and a text name beside it. |
| R059 | [`/components/data-display/chip`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/chip) | Adapt | Translate the reference pattern to tournament cards, slots, roster, points, rankings and statistics; do not copy CRM/demo content, logos or private implementation. |
| R060 | [`/components/data-display/status-indicator`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/status-indicator) | Adopt | Pattern transfers directly to tournament cards, slots, roster, points, rankings and statistics; implement as an original local equivalent — no package import. |
| R061 | [`/components/data-display/timeline`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/timeline) | Adapt | Translate the reference pattern to tournament cards, slots, roster, points, rankings and statistics; do not copy CRM/demo content, logos or private implementation. |
| R062 | [`/components/data-display/analytics-card`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/analytics-card) | Adapt | Translate the reference pattern to tournament cards, slots, roster, points, rankings and statistics; do not copy CRM/demo content, logos or private implementation. |
| R063 | [`/components/data-display/chart`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/chart) | Adapt | Statistics only, always with a labelled table/text equivalent; never chart-only points or rankings. |
| R064 | [`/components/data-display/progress`](https://truevalue-themekit.devops-in1.workers.dev/components/data-display/progress) | Adopt | Pattern transfers directly to tournament cards, slots, roster, points, rankings and statistics; implement as an original local equivalent — no package import. |

### Components • feedback (10)

Use the smallest possible loading scope and an actionable next step.

Mapping: routes All routes; `/notifications`, `/my-matches`, `/support` · files `src/app/**/loading.tsx`, `src/app/**/error.tsx`, `src/components/submit-button.tsx`, `.skeleton` in `src/app/globals.css`; planned alert/toast/empty equivalents · tests A06, A07, A12, A16, A23.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R065 | [`/components/feedback`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback) | Adapt | Translate the reference pattern to local loading, validation, empty, error and recovery feedback; do not copy CRM/demo content, logos or private implementation. |
| R066 | [`/components/feedback/alert`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/alert) | Adopt | Pattern transfers directly to local loading, validation, empty, error and recovery feedback; implement as an original local equivalent — no package import. |
| R067 | [`/components/feedback/toast`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/toast) | Adapt | Translate the reference pattern to local loading, validation, empty, error and recovery feedback; do not copy CRM/demo content, logos or private implementation. |
| R068 | [`/components/feedback/notification`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/notification) | Adapt | Translate the reference pattern to local loading, validation, empty, error and recovery feedback; do not copy CRM/demo content, logos or private implementation. |
| R069 | [`/components/feedback/skeleton`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/skeleton) | Adopt | Pattern transfers directly to local loading, validation, empty, error and recovery feedback; implement as an original local equivalent — no package import. |
| R070 | [`/components/feedback/spinner`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/spinner) | Adapt | Local inline feedback only; content regions use skeletons that reserve real space. |
| R071 | [`/components/feedback/page-loader`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/page-loader) | Exclude | Full-page loaders contradict smallest-region feedback; reserve full-page treatment for a wholly unavailable route. |
| R072 | [`/components/feedback/button-loader`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/button-loader) | Adopt | Pattern transfers directly to local loading, validation, empty, error and recovery feedback; implement as an original local equivalent — no package import. |
| R073 | [`/components/feedback/empty-state`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/empty-state) | Adopt | Pattern transfers directly to local loading, validation, empty, error and recovery feedback; implement as an original local equivalent — no package import. |
| R074 | [`/components/feedback/error-state`](https://truevalue-themekit.devops-in1.workers.dev/components/feedback/error-state) | Adopt | Pattern transfers directly to local loading, validation, empty, error and recovery feedback; implement as an original local equivalent — no package import. |

### Components • overlays (7)

Exercise every input method and protect dirty forms.

Mapping: routes Header (theme/search) on all routes; `/tournaments/[slug]` registration; `/organizer` confirmations · files `src/components/theme-menu.tsx`, `src/components/search-dialog.tsx`; planned dialog/drawer/confirmation equivalents · tests A02, A08, A11, A16, A18.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R075 | [`/components/overlays`](https://truevalue-themekit.devops-in1.workers.dev/components/overlays) | Adapt | Translate the reference pattern to theme menu, search, registration sheet and confirmations; do not copy CRM/demo content, logos or private implementation. |
| R076 | [`/components/overlays/modal`](https://truevalue-themekit.devops-in1.workers.dev/components/overlays/modal) | Adapt | Translate the reference pattern to theme menu, search, registration sheet and confirmations; do not copy CRM/demo content, logos or private implementation. |
| R077 | [`/components/overlays/drawer`](https://truevalue-themekit.devops-in1.workers.dev/components/overlays/drawer) | Adapt | Translate the reference pattern to theme menu, search, registration sheet and confirmations; do not copy CRM/demo content, logos or private implementation. |
| R078 | [`/components/overlays/tooltip`](https://truevalue-themekit.devops-in1.workers.dev/components/overlays/tooltip) | Adapt | Non-essential hints only; nothing required to join/check in may hide behind hover or a tooltip. |
| R079 | [`/components/overlays/popover`](https://truevalue-themekit.devops-in1.workers.dev/components/overlays/popover) | Adapt | Translate the reference pattern to theme menu, search, registration sheet and confirmations; do not copy CRM/demo content, logos or private implementation. |
| R080 | [`/components/overlays/confirmation-dialog`](https://truevalue-themekit.devops-in1.workers.dev/components/overlays/confirmation-dialog) | Adopt | Pattern transfers directly to theme menu, search, registration sheet and confirmations; implement as an original local equivalent — no package import. |
| R081 | [`/components/overlays/context-menu`](https://truevalue-themekit.devops-in1.workers.dev/components/overlays/context-menu) | Exclude | Hidden context menus are poor on touch/keyboard; row actions stay explicit and labelled. |

### Components • productivity (7)

Prioritize search, filters and organizer tasks. Exclude unused formats.

Mapping: routes `/tournaments` filters, `/organizer`, `/admin`, global search · files `src/components/filter-form.tsx`, `src/components/search-dialog.tsx`, `src/app/api/search/route.ts`; planned filter-bar/bulk-review equivalents · tests A06, A13, A16, A19.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R082 | [`/components/productivity`](https://truevalue-themekit.devops-in1.workers.dev/components/productivity) | Adapt | Translate the reference pattern to discovery filters and organizer roster/result work; do not copy CRM/demo content, logos or private implementation. |
| R083 | [`/components/productivity/calendar`](https://truevalue-themekit.devops-in1.workers.dev/components/productivity/calendar) | Adapt | Match schedule in IST as a list/calendar view of real fixtures, not a generic productivity calendar. |
| R084 | [`/components/productivity/kanban`](https://truevalue-themekit.devops-in1.workers.dev/components/productivity/kanban) | Exclude | Kanban is a CRM pipeline; roster/match states are clearer as labelled lists/tables with one next action. |
| R085 | [`/components/productivity/filter-bar`](https://truevalue-themekit.devops-in1.workers.dev/components/productivity/filter-bar) | Adopt | Pattern transfers directly to discovery filters and organizer roster/result work; implement as an original local equivalent — no package import. |
| R086 | [`/components/productivity/bulk-actions`](https://truevalue-themekit.devops-in1.workers.dev/components/productivity/bulk-actions) | Adapt | Translate the reference pattern to discovery filters and organizer roster/result work; do not copy CRM/demo content, logos or private implementation. |
| R087 | [`/components/productivity/saved-views`](https://truevalue-themekit.devops-in1.workers.dev/components/productivity/saved-views) | Adapt | Saved discovery views only as URL-backed filter state; no separate saved-view subsystem until demand is proven. |
| R088 | [`/components/productivity/command-palette`](https://truevalue-themekit.devops-in1.workers.dev/components/productivity/command-palette) | Adapt | Keyboard search over tournaments/teams/guides via the existing search dialog; no command actions that mutate data. |

### Components • communication (6)

Protect audience boundaries in support and announcements.

Mapping: routes `/support`, `/notifications`, `/teams`, `/looking-for-team` · files `src/app/support/page.tsx`, `src/app/notifications/page.tsx`, `src/app/teams/page.tsx`; planned thread/inbox equivalents · tests A12, A13, A16, A23.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R089 | [`/components/communication`](https://truevalue-themekit.devops-in1.workers.dev/components/communication) | Adapt | Translate the reference pattern to support threads, invitations and match notifications; do not copy CRM/demo content, logos or private implementation. |
| R090 | [`/components/communication/message-bubble`](https://truevalue-themekit.devops-in1.workers.dev/components/communication/message-bubble) | Adapt | Translate the reference pattern to support threads, invitations and match notifications; do not copy CRM/demo content, logos or private implementation. |
| R091 | [`/components/communication/comment`](https://truevalue-themekit.devops-in1.workers.dev/components/communication/comment) | Exclude | No public comments in scope (moderation/abuse surface); support threads cover player communication. |
| R092 | [`/components/communication/mention`](https://truevalue-themekit.devops-in1.workers.dev/components/communication/mention) | Exclude | No social mentions in scope; invitations/notifications address players directly. |
| R093 | [`/components/communication/activity-feed`](https://truevalue-themekit.devops-in1.workers.dev/components/communication/activity-feed) | Adapt | Match updates and notification inbox only, audience-scoped; no public social feed. |
| R094 | [`/components/communication/attachment`](https://truevalue-themekit.devops-in1.workers.dev/components/communication/attachment) | Adapt | Translate the reference pattern to support threads, invitations and match notifications; do not copy CRM/demo content, logos or private implementation. |

### Components • layout (8)

Create consistent headings, grouping, collapse and reflow.

Mapping: routes All routes · files `src/app/layout.tsx`, `src/components/footer.tsx`, `.wrap`/`.panel`/`.card` in `src/app/globals.css` · tests A10, A16, A19, A21.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R095 | [`/components/layout`](https://truevalue-themekit.devops-in1.workers.dev/components/layout) | Adapt | Translate the reference pattern to page/section headings, containers and responsive grouping; do not copy CRM/demo content, logos or private implementation. |
| R096 | [`/components/layout/page-header`](https://truevalue-themekit.devops-in1.workers.dev/components/layout/page-header) | Adopt | Pattern transfers directly to page/section headings, containers and responsive grouping; implement as an original local equivalent — no package import. |
| R097 | [`/components/layout/section-header`](https://truevalue-themekit.devops-in1.workers.dev/components/layout/section-header) | Adopt | Pattern transfers directly to page/section headings, containers and responsive grouping; implement as an original local equivalent — no package import. |
| R098 | [`/components/layout/container`](https://truevalue-themekit.devops-in1.workers.dev/components/layout/container) | Adopt | Pattern transfers directly to page/section headings, containers and responsive grouping; implement as an original local equivalent — no package import. |
| R099 | [`/components/layout/divider`](https://truevalue-themekit.devops-in1.workers.dev/components/layout/divider) | Adopt | Pattern transfers directly to page/section headings, containers and responsive grouping; implement as an original local equivalent — no package import. |
| R100 | [`/components/layout/accordion`](https://truevalue-themekit.devops-in1.workers.dev/components/layout/accordion) | Adapt | Guides/rules disclosure where content is long; registration and next action never hide inside an accordion. |
| R101 | [`/components/layout/split-panel`](https://truevalue-themekit.devops-in1.workers.dev/components/layout/split-panel) | Adapt | Wide tournament-detail/organizer split only; phones stack with next action and deadlines first. |
| R102 | [`/components/layout/responsive-grid`](https://truevalue-themekit.devops-in1.workers.dev/components/layout/responsive-grid) | Adopt | Pattern transfers directly to page/section headings, containers and responsive grouping; implement as an original local equivalent — no package import. |

### Layouts and patterns (23)

Select per route. Use application and workspace for tools, public and full width for discovery, split views only where space permits.

Mapping: routes Public `/` + `/tournaments`; player `/dashboard` + `/my-matches`; detail `/tournaments/[slug]`; auth `/login`/`/register`; tools `/organizer`/`/admin`; mobile all routes · files `src/app/layout.tsx`, `src/components/dashboard-arena.tsx`, `src/components/header.tsx`, `src/components/footer.tsx`, `src/components/mobile-nav.tsx` · tests A03, A10, A13, A21, A22.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R103 | [`/layouts`](https://truevalue-themekit.devops-in1.workers.dev/layouts) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R104 | [`/layouts?tab=layouts`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R105 | [`/layouts?tab=layouts&item=layout-application`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-application) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R106 | [`/layouts?tab=layouts&item=layout-dashboard`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-dashboard) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R107 | [`/layouts?tab=layouts&item=layout-workspace`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-workspace) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R108 | [`/layouts?tab=layouts&item=layout-split-view`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-split-view) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R109 | [`/layouts?tab=layouts&item=layout-full-width`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-full-width) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R110 | [`/layouts?tab=layouts&item=layout-authentication`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-authentication) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R111 | [`/layouts?tab=layouts&item=layout-public`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-public) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R112 | [`/layouts?tab=layouts&item=layout-mobile`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=layouts&item=layout-mobile) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R113 | [`/layouts?tab=patterns`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R114 | [`/layouts?tab=patterns&item=pattern-authentication`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-authentication) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R115 | [`/layouts?tab=patterns&item=pattern-onboarding`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-onboarding) | Exclude | No multi-step onboarding; keep the short Solo path and ask only for what registration needs. |
| R116 | [`/layouts?tab=patterns&item=pattern-dashboard`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-dashboard) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R117 | [`/layouts?tab=patterns&item=pattern-list-page`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-list-page) | Adopt | Pattern transfers directly to the simplest layout per route family (public, player, organizer, auth, mobile); implement as an original local equivalent — no package import. |
| R118 | [`/layouts?tab=patterns&item=pattern-detail-page`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-detail-page) | Adopt | Pattern transfers directly to the simplest layout per route family (public, player, organizer, auth, mobile); implement as an original local equivalent — no package import. |
| R119 | [`/layouts?tab=patterns&item=pattern-settings`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-settings) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R120 | [`/layouts?tab=patterns&item=pattern-search`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-search) | Adopt | Pattern transfers directly to the simplest layout per route family (public, player, organizer, auth, mobile); implement as an original local equivalent — no package import. |
| R121 | [`/layouts?tab=patterns&item=pattern-filters`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-filters) | Adopt | Pattern transfers directly to the simplest layout per route family (public, player, organizer, auth, mobile); implement as an original local equivalent — no package import. |
| R122 | [`/layouts?tab=patterns&item=pattern-bulk-actions`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-bulk-actions) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R123 | [`/layouts?tab=patterns&item=pattern-permissions`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-permissions) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |
| R124 | [`/layouts?tab=patterns&item=pattern-confirmation`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-confirmation) | Adopt | Pattern transfers directly to the simplest layout per route family (public, player, organizer, auth, mobile); implement as an original local equivalent — no package import. |
| R125 | [`/layouts?tab=patterns&item=pattern-multi-step-forms`](https://truevalue-themekit.devops-in1.workers.dev/layouts?tab=patterns&item=pattern-multi-step-forms) | Adapt | Translate the reference pattern to the simplest layout per route family (public, player, organizer, auth, mobile); do not copy CRM/demo content, logos or private implementation. |

### Experience states (12)

Verify entry, recovery and exit for each supported state.

Mapping: routes All routes, scoped to the affected region; full-page only when the route is unavailable · files `src/app/**/loading.tsx`, `src/app/**/error.tsx`, `src/app/not-found.tsx`; planned state components in `src/components/ui/*` · tests A06, A12, A23.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R126 | [`/loading-states`](https://truevalue-themekit.devops-in1.workers.dev/loading-states) | Adapt | Index of the eleven states; each state below is applied to the smallest affected region. |
| R127 | [`/loading-states?state=state-loading`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-loading) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R128 | [`/loading-states?state=state-skeleton`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-skeleton) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R129 | [`/loading-states?state=state-empty`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-empty) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R130 | [`/loading-states?state=state-error`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-error) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R131 | [`/loading-states?state=state-success`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-success) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R132 | [`/loading-states?state=state-warning`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-warning) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R133 | [`/loading-states?state=state-offline`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-offline) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R134 | [`/loading-states?state=state-reconnecting`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-reconnecting) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R135 | [`/loading-states?state=state-permission-denied`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-permission-denied) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R136 | [`/loading-states?state=state-session-expired`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-session-expired) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |
| R137 | [`/loading-states?state=state-maintenance`](https://truevalue-themekit.devops-in1.workers.dev/loading-states?state=state-maintenance) | Adopt | Pattern transfers directly to the smallest-region state with a truthful next step and recovery; implement as an original local equivalent — no package import. |

### Workflows (6)

Translate CRM follow-ups to reminders, Task to work queues, Recruit to roster progression, Appointments to IST scheduling, Marketing to discovery and Mobile CRM to offline recovery. Do not copy sample content.

Mapping: routes `/dashboard`, `/my-matches`, `/teams`, `/organizer`, `/tournaments`, `/notifications` · files `src/components/dashboard-arena.tsx`, `src/app/my-matches/page.tsx`, `src/app/organizer/page.tsx`, `src/lib/recommendations.ts` · tests A07, A12, A13, A20, A23.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R138 | [`/workflows/crm`](https://truevalue-themekit.devops-in1.workers.dev/workflows/crm) | Adapt | CRM follow-ups translate to match reminders/next-action prompts only; no CRM records or sample content. |
| R139 | [`/workflows/task`](https://truevalue-themekit.devops-in1.workers.dev/workflows/task) | Adapt | Task queues translate to organizer exception queues only; no generic task product. |
| R140 | [`/workflows/recruit`](https://truevalue-themekit.devops-in1.workers.dev/workflows/recruit) | Adapt | Recruit progression translates to roster/team-readiness progression only. |
| R141 | [`/workflows/appointments`](https://truevalue-themekit.devops-in1.workers.dev/workflows/appointments) | Adapt | Appointments translate to IST match scheduling/check-in windows only. |
| R142 | [`/workflows/marketing`](https://truevalue-themekit.devops-in1.workers.dev/workflows/marketing) | Adapt | Marketing translates to tournament discovery only; no fake counters or promotional repetition. |
| R143 | [`/workflows/mobile-crm`](https://truevalue-themekit.devops-in1.workers.dev/workflows/mobile-crm) | Adapt | Mobile CRM translates to offline/reconnect recovery on match day only. |

### Responsive (7)

Test web behavior directly. Native examples are guidance only for this Next.js project.

Mapping: routes All routes, 320–2560 CSS px plus 200% zoom · files `src/components/mobile-nav.tsx`, `src/app/globals.css`, `docs/fire-arena/screenshots/responsive/` · tests A09, A10, A19, A21.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R144 | [`/responsive`](https://truevalue-themekit.devops-in1.workers.dev/responsive) | Adopt | Pattern transfers directly to phone-first match-day use through laptop and zoom widths; implement as an original local equivalent — no package import. |
| R145 | [`/responsive?section=device-playground#device-playground`](https://truevalue-themekit.devops-in1.workers.dev/responsive?section=device-playground#device-playground) | Adapt | Device playground becomes the Fire Arena width/zoom test matrix; emulation is labelled, not claimed as physical devices. |
| R146 | [`/responsive?section=breakpoints-grid#breakpoints-grid`](https://truevalue-themekit.devops-in1.workers.dev/responsive?section=breakpoints-grid#breakpoints-grid) | Adopt | Pattern transfers directly to phone-first match-day use through laptop and zoom widths; implement as an original local equivalent — no package import. |
| R147 | [`/responsive?section=mobile-nav-components#mobile-nav-components`](https://truevalue-themekit.devops-in1.workers.dev/responsive?section=mobile-nav-components#mobile-nav-components) | Retain | Keep the existing `MobileNav`; reference mobile-nav guidance only checks touch targets and active state. |
| R148 | [`/responsive?section=native-adapters#native-adapters`](https://truevalue-themekit.devops-in1.workers.dev/responsive?section=native-adapters#native-adapters) | Exclude | Native adapters are guidance only for this Next.js web project; no native app is in scope. |
| R149 | [`/responsive?section=offline-lab#offline-lab`](https://truevalue-themekit.devops-in1.workers.dev/responsive?section=offline-lab#offline-lab) | Adapt | Offline lab becomes disconnect/reconnect and stale-room-data clearing tests on real routes. |
| R150 | [`/responsive?section=verification-dashboard#verification-dashboard`](https://truevalue-themekit.devops-in1.workers.dev/responsive?section=verification-dashboard#verification-dashboard) | Adapt | Verification dashboard becomes retained local evidence (docs/tests); preview claims are not Fire Arena results. |

### Public (7)

Adapt booking steps to free registration. Evaluate isolation, consent and print only where applicable.

Mapping: routes `/`, `/tournaments`, `/tournaments/[slug]`, `/guides`, `/guides/[slug]`, `/leaderboard` · files `src/app/page.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/components/tournament-card.tsx` · tests A10, A21, A22.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R151 | [`/public`](https://truevalue-themekit.devops-in1.workers.dev/public) | Adapt | Translate the reference pattern to public discovery and free registration with server-rendered content; do not copy CRM/demo content, logos or private implementation. |
| R152 | [`/public?surface=marketing`](https://truevalue-themekit.devops-in1.workers.dev/public?surface=marketing) | Adapt | Translate the reference pattern to public discovery and free registration with server-rendered content; do not copy CRM/demo content, logos or private implementation. |
| R153 | [`/public?surface=booking`](https://truevalue-themekit.devops-in1.workers.dev/public?surface=booking) | Adapt | Booking steps translate to free registration; real-money restrictions stay intact and no payment step is added. |
| R154 | [`/public?surface=widgets`](https://truevalue-themekit.devops-in1.workers.dev/public?surface=widgets) | Exclude | No embeddable third-party widgets; style isolation is achieved inside the app, not via embeds. |
| R155 | [`/public?surface=print`](https://truevalue-themekit.devops-in1.workers.dev/public?surface=print) | Exclude | No print surface is supported today; revisit only if a real print need (e.g. results sheet) is approved. |
| R156 | [`/public?surface=consent`](https://truevalue-themekit.devops-in1.workers.dev/public?surface=consent) | Adapt | Consent patterns only where a real consent exists, with no dark patterns and a clear decline path. |
| R157 | [`/public?section=seo-accessibility#seo-accessibility`](https://truevalue-themekit.devops-in1.workers.dev/public?section=seo-accessibility#seo-accessibility) | Adopt | Pattern transfers directly to public discovery and free registration with server-rendered content; implement as an original local equivalent — no package import. |

### Themes (6)

Compare identical data, state and density across all themes.

Mapping: routes All routes in Purple, Emerald, White and Night · files `src/app/globals.css` (`[data-theme]` variables), `src/components/theme-menu.tsx`, `src/lib/theme.test.ts` · tests A02, A18, A21.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R158 | [`/theme-comparison`](https://truevalue-themekit.devops-in1.workers.dev/theme-comparison) | Adapt | Translate the reference pattern to identical data/state compared across the four Fire Arena themes; do not copy CRM/demo content, logos or private implementation. |
| R159 | [`/theme-comparison?tab=live`](https://truevalue-themekit.devops-in1.workers.dev/theme-comparison?tab=live) | Adapt | Translate the reference pattern to identical data/state compared across the four Fire Arena themes; do not copy CRM/demo content, logos or private implementation. |
| R160 | [`/theme-comparison?tab=components`](https://truevalue-themekit.devops-in1.workers.dev/theme-comparison?tab=components) | Adapt | Translate the reference pattern to identical data/state compared across the four Fire Arena themes; do not copy CRM/demo content, logos or private implementation. |
| R161 | [`/theme-comparison?tab=workflows`](https://truevalue-themekit.devops-in1.workers.dev/theme-comparison?tab=workflows) | Adapt | Translate the reference pattern to identical data/state compared across the four Fire Arena themes; do not copy CRM/demo content, logos or private implementation. |
| R162 | [`/theme-comparison?tab=tokens`](https://truevalue-themekit.devops-in1.workers.dev/theme-comparison?tab=tokens) | Adapt | Translate the reference pattern to identical data/state compared across the four Fire Arena themes; do not copy CRM/demo content, logos or private implementation. |
| R163 | [`/theme-comparison?tab=verification`](https://truevalue-themekit.devops-in1.workers.dev/theme-comparison?tab=verification) | Adapt | Translate the reference pattern to identical data/state compared across the four Fire Arena themes; do not copy CRM/demo content, logos or private implementation. |

### Component-Consistency (5)

Reproduce checks in Fire Arena and retain evidence. Preview claims are not application test results.

Mapping: routes Component gallery/test harness (planned) plus key routes · files `docs/fire-arena/verification.md`, `tests/e2e/home.spec.ts`, planned gallery under `src/components/ui/*` · tests A16, A19, A24.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R164 | [`/component-consistency`](https://truevalue-themekit.devops-in1.workers.dev/component-consistency) | Adapt | Consistency method reproduced locally; preview results do not count as Fire Arena evidence. |
| R165 | [`/component-consistency?section=cc-sec-comparison#cc-sec-comparison`](https://truevalue-themekit.devops-in1.workers.dev/component-consistency?section=cc-sec-comparison#cc-sec-comparison) | Adapt | Translate the reference pattern to checks reproduced in Fire Arena with retained evidence; do not copy CRM/demo content, logos or private implementation. |
| R166 | [`/component-consistency?section=cc-sec-products#cc-sec-products`](https://truevalue-themekit.devops-in1.workers.dev/component-consistency?section=cc-sec-products#cc-sec-products) | Adapt | Translate the reference pattern to checks reproduced in Fire Arena with retained evidence; do not copy CRM/demo content, logos or private implementation. |
| R167 | [`/component-consistency?section=cc-sec-sizing#cc-sec-sizing`](https://truevalue-themekit.devops-in1.workers.dev/component-consistency?section=cc-sec-sizing#cc-sec-sizing) | Adapt | Translate the reference pattern to checks reproduced in Fire Arena with retained evidence; do not copy CRM/demo content, logos or private implementation. |
| R168 | [`/component-consistency?section=cc-sec-results#cc-sec-results`](https://truevalue-themekit.devops-in1.workers.dev/component-consistency?section=cc-sec-results#cc-sec-results) | Adapt | Translate the reference pattern to checks reproduced in Fire Arena with retained evidence; do not copy CRM/demo content, logos or private implementation. |

### Accessibility (6)

Reproduce checks in Fire Arena and retain evidence. Preview claims are not application test results.

Mapping: routes All routes, all themes, keyboard/touch/zoom · files `src/app/globals.css` (`:focus-visible`), `src/components/tournament-tabs.tsx`, `src/components/theme-menu.tsx`, `src/components/search-dialog.tsx` · tests A10, A11, A18, A21.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R169 | [`/accessibility`](https://truevalue-themekit.devops-in1.workers.dev/accessibility) | Adopt | Pattern transfers directly to contrast, keyboard, scale and motion checks on the real app; implement as an original local equivalent — no package import. |
| R170 | [`/accessibility?section=a11y-sec-contrast#a11y-sec-contrast`](https://truevalue-themekit.devops-in1.workers.dev/accessibility?section=a11y-sec-contrast#a11y-sec-contrast) | Adopt | Pattern transfers directly to contrast, keyboard, scale and motion checks on the real app; implement as an original local equivalent — no package import. |
| R171 | [`/accessibility?section=a11y-sec-keyboard#a11y-sec-keyboard`](https://truevalue-themekit.devops-in1.workers.dev/accessibility?section=a11y-sec-keyboard#a11y-sec-keyboard) | Adopt | Pattern transfers directly to contrast, keyboard, scale and motion checks on the real app; implement as an original local equivalent — no package import. |
| R172 | [`/accessibility?section=a11y-sec-scale#a11y-sec-scale`](https://truevalue-themekit.devops-in1.workers.dev/accessibility?section=a11y-sec-scale#a11y-sec-scale) | Adopt | Pattern transfers directly to contrast, keyboard, scale and motion checks on the real app; implement as an original local equivalent — no package import. |
| R173 | [`/accessibility?section=a11y-sec-motion#a11y-sec-motion`](https://truevalue-themekit.devops-in1.workers.dev/accessibility?section=a11y-sec-motion#a11y-sec-motion) | Adopt | Pattern transfers directly to contrast, keyboard, scale and motion checks on the real app; implement as an original local equivalent — no package import. |
| R174 | [`/accessibility?section=a11y-sec-results#a11y-sec-results`](https://truevalue-themekit.devops-in1.workers.dev/accessibility?section=a11y-sec-results#a11y-sec-results) | Adapt | Accessibility results must be Fire Arena's own scan/manual evidence, not the preview's claims. |

### Performance (6)

Reproduce checks in Fire Arena and retain evidence. Preview claims are not application test results.

Mapping: routes All routes, production build · files `package.json`, `next.config.ts`, `docs/fire-arena/verification.md` · tests A01, A14, A17.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R175 | [`/performance`](https://truevalue-themekit.devops-in1.workers.dev/performance) | Adapt | Translate the reference pattern to payload, rendering and regression budgets on the real app; do not copy CRM/demo content, logos or private implementation. |
| R176 | [`/performance?section=pf-sec-budgets#pf-sec-budgets`](https://truevalue-themekit.devops-in1.workers.dev/performance?section=pf-sec-budgets#pf-sec-budgets) | Adopt | Pattern transfers directly to payload, rendering and regression budgets on the real app; implement as an original local equivalent — no package import. |
| R177 | [`/performance?section=pf-sec-bundle#pf-sec-bundle`](https://truevalue-themekit.devops-in1.workers.dev/performance?section=pf-sec-bundle#pf-sec-bundle) | Adapt | Translate the reference pattern to payload, rendering and regression budgets on the real app; do not copy CRM/demo content, logos or private implementation. |
| R178 | [`/performance?section=pf-sec-rendering#pf-sec-rendering`](https://truevalue-themekit.devops-in1.workers.dev/performance?section=pf-sec-rendering#pf-sec-rendering) | Adapt | Translate the reference pattern to payload, rendering and regression budgets on the real app; do not copy CRM/demo content, logos or private implementation. |
| R179 | [`/performance?section=pf-sec-frameworks#pf-sec-frameworks`](https://truevalue-themekit.devops-in1.workers.dev/performance?section=pf-sec-frameworks#pf-sec-frameworks) | Exclude | Other-framework fixtures are irrelevant (preview showed 0 of 5 built); only the Next.js consumer is verified. |
| R180 | [`/performance?section=pf-sec-regressions#pf-sec-regressions`](https://truevalue-themekit.devops-in1.workers.dev/performance?section=pf-sec-regressions#pf-sec-regressions) | Adapt | Translate the reference pattern to payload, rendering and regression budgets on the real app; do not copy CRM/demo content, logos or private implementation. |

### Installation (18)

Prioritize existing-web and public-web. Inspect provenance, upgrade, rollback, exports, peer requirements and troubleshooting.

Mapping: routes No route — build/CI only · files `package.json`, `pnpm-lock.yaml`, `docs/fire-arena/themekit-register.md` (this file) · tests A01, A15, A17, A24.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R181 | [`/installation`](https://truevalue-themekit.devops-in1.workers.dev/installation) | Adapt | Installation guidance informs the decision record only — the package itself is unavailable/private (see package decision). |
| R182 | [`/installation/adapters`](https://truevalue-themekit.devops-in1.workers.dev/installation/adapters) | Exclude | No package exists to adapt; keep only a local adapter seam so a future official package could replace local equivalents. |
| R183 | [`/installation/releases`](https://truevalue-themekit.devops-in1.workers.dev/installation/releases) | Adapt | Release notes are monitored for an authorized, importable release; nothing is pinned or installed now. |
| R184 | [`/installation/contributing`](https://truevalue-themekit.devops-in1.workers.dev/installation/contributing) | Exclude | Fire Arena is not a contributor to the reference package; contribution process is out of scope. |
| R185 | [`/installation?section=inst-sec-quickstart#inst-sec-quickstart`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-quickstart#inst-sec-quickstart) | Exclude | Quickstart would imply installing an unavailable/private package; following it would break a reproducible build. |
| R186 | [`/installation?section=inst-sec-integration&guide=new-web#inst-sec-integration`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-integration&guide=new-web#inst-sec-integration) | Exclude | Fire Arena is an existing app, not a new-web scaffold. |
| R187 | [`/installation?section=inst-sec-integration&guide=existing-web#inst-sec-integration`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-integration&guide=existing-web#inst-sec-integration) | Adapt | Existing-web path is the only future route if an authorized package appears; until then local equivalents stand. |
| R188 | [`/installation?section=inst-sec-integration&guide=mobile-native#inst-sec-integration`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-integration&guide=mobile-native#inst-sec-integration) | Exclude | No native mobile app is in scope for this Next.js project. |
| R189 | [`/installation?section=inst-sec-integration&guide=public-web#inst-sec-integration`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-integration&guide=public-web#inst-sec-integration) | Adapt | Public-web guidance applies to discovery/registration if a package ever becomes available; today it informs local equivalents. |
| R190 | [`/installation?section=inst-sec-integration&guide=booking#inst-sec-integration`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-integration&guide=booking#inst-sec-integration) | Adapt | Booking guidance translates to free registration only, with real-money restrictions intact. |
| R191 | [`/installation?section=inst-sec-integration&guide=widgets#inst-sec-integration`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-integration&guide=widgets#inst-sec-integration) | Exclude | No embeddable widgets are in scope (see R154). |
| R192 | [`/installation?section=inst-sec-integration&guide=print#inst-sec-integration`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-integration&guide=print#inst-sec-integration) | Exclude | No print surface is supported today (see R155). |
| R193 | [`/installation?section=inst-sec-exports#inst-sec-exports`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-exports#inst-sec-exports) | Adapt | Exports must be verified from an authorized artifact before any import; none is available, so nothing is imported. |
| R194 | [`/installation?section=inst-sec-deps#inst-sec-deps`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-deps#inst-sec-deps) | Adapt | Peer/dependency requirements are recorded as an unblock checklist; no forced installs or duplicate React. |
| R195 | [`/installation?section=inst-sec-adoption#inst-sec-adoption`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-adoption#inst-sec-adoption) | Adapt | Adoption guidance becomes the pilot-first, reversible-batch plan; no bulk replacement of shared controls. |
| R196 | [`/installation?section=inst-sec-compat#inst-sec-compat`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-compat#inst-sec-compat) | Adapt | Compatibility is unverified (0 of 5 framework fixtures built in the preview); the Next.js consumer must be proven independently. |
| R197 | [`/installation?section=inst-sec-version#inst-sec-version`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-version#inst-sec-version) | Adapt | Version pinning applies only if an authorized release appears; 1.2.0 is a local RC, not an installable pin. |
| R198 | [`/installation?section=inst-sec-trouble#inst-sec-trouble`](https://truevalue-themekit.devops-in1.workers.dev/installation?section=inst-sec-trouble#inst-sec-trouble) | Adapt | Troubleshooting notes inform the local fallback and rollback plan; they do not unblock the private package. |

### Management review (11)

Review the identity color, primary action color, theme scope, public and product accent decisions and release risks. Preserve Fire Arena identity. Do not submit decisions or modify the reference.

Mapping: routes No route — owner decisions; brand visible on all routes · files `src/components/header.tsx`, `src/components/footer.tsx`, `docs/fire-arena/progress.md` · tests A15, A18, A24.

| R-ID | Reference destination | Decision | Reason |
|---|---|---|---|
| R199 | [`/management-review`](https://truevalue-themekit.devops-in1.workers.dev/management-review) | Adapt | Translate the reference pattern to brand, gate and release-risk decisions without changing the reference; do not copy CRM/demo content, logos or private implementation. |
| R200 | [`/management-review?tab=summary`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=summary) | Adapt | Translate the reference pattern to brand, gate and release-risk decisions without changing the reference; do not copy CRM/demo content, logos or private implementation. |
| R201 | [`/management-review?tab=brand`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=brand) | Retain | Preserve Fire Arena identity (FA Apex, spelling, four themes); reference brand decisions do not override it. |
| R202 | [`/management-review?tab=brand&decision=BRAND-01`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=brand&decision=BRAND-01) | Retain | Brand decision reviewed for risk only; Fire Arena identity/primary-action choices are retained. |
| R203 | [`/management-review?tab=brand&decision=BRAND-02`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=brand&decision=BRAND-02) | Retain | Brand decision reviewed for risk only; Fire Arena identity/primary-action choices are retained. |
| R204 | [`/management-review?tab=brand&decision=BRAND-03`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=brand&decision=BRAND-03) | Retain | Brand decision reviewed for risk only; Fire Arena theme scope is retained. |
| R205 | [`/management-review?tab=brand&decision=BRAND-04`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=brand&decision=BRAND-04) | Retain | Brand decision reviewed for risk only; Fire Arena public/product accent choices are retained. |
| R206 | [`/management-review?tab=gates`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=gates) | Adapt | Translate the reference pattern to brand, gate and release-risk decisions without changing the reference; do not copy CRM/demo content, logos or private implementation. |
| R207 | [`/management-review?tab=release`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=release) | Adapt | Release gates inform the owner handover; no deployment, DNS, indexing or production change is made from this register. |
| R208 | [`/management-review?tab=products`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=products) | Exclude | TrueValue product portfolio is not Fire Arena scope; only transferable patterns above are used. |
| R209 | [`/management-review?tab=risks`](https://truevalue-themekit.devops-in1.workers.dev/management-review?tab=risks) | Adapt | Translate the reference pattern to brand, gate and release-risk decisions without changing the reference; do not copy CRM/demo content, logos or private implementation. |

## Reconciliation

- R001–R209 each appear exactly once above: Adopt 59 + Adapt 118 + Retain 8 + Exclude 24 = 209. Category row counts match the appendix headings.
- Adopted/adapted items link to a Fire Arena route, file (existing or planned local equivalent) and A-test through the category mapping table; per-row mapping repetition is deliberately avoided so the mapping has one source of truth.
- Nothing in this register is evidence that a redesign, import or A-test has happened. Implementation order stays: baseline + package decision, one tournament-detail journey end to end, remaining route families in small reversible groups, then the full A01–A24 suite against the resulting revision.
- Standing constraints carried into every decision: real money disabled, staging noindex, no secrets in git, server authority over capacity/check-in/eligibility/time, no fake working controls, and no production deployment from this work.
