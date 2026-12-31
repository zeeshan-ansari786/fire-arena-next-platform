# Fire Arena — Button / Form / Link Audit

Date: 2026-12-31 (IST). Scope: every button, form, link, `details/summary`
and interactive component in `src/app` + `src/components`, **excluding**
tournament detail (`src/app/tournaments/[slug]`, incl. `tournament-tabs.tsx`
which only renders there), `src/app/my-matches`, `src/app/profile/**` and
`src/components/header.tsx` (owned by others). `src/app/actions.ts` was read
to confirm server behaviour but not edited. Files that appeared during the
audit from concurrent work (`src/app/__profile-harness`, `avatar.tsx`,
`hero-tilt.tsx`) are profile/header-owned and excluded.

Status key: **PASS** = works with feedback as found · **FIXED** = was dead,
no-feedback, double-submittable or misleading, fixed in this audit ·
**BLOCKED** = cannot/should not be made live here, reason given.

## Method / grep inventory

```sh
grep -RInE '<(button|a|Link|form|input|select|textarea)([ >]|$)|onClick|onSubmit|href=|action=|type="(submit|button)"|SubmitButton|FilterForm' \
  src/app src/components --include='*.tsx' \
  | grep -vE 'src/app/(tournaments/\[slug\]|my-matches|profile)/|src/components/header\.tsx'
# 304 matching lines; tag-occurrence count below. Also checked: details/summary,
# onChange/onInput/onKeyDown, href="#"/empty, button-without-type, form-without-action,
# every literal href target against the route table, search-API result hrefs.
```

Tag occurrences in scope, before → after fixes:

| Tag | Before | After |
| --- | ---: | ---: |
| `Link` | 94 | 103 |
| `button` (raw) | 38 | 29 |
| `form` | 36 | 33 |
| `SubmitButton` | 19 | 29 |
| `FilterForm` | 2 | 5 |
| `CopyButton` (new) | 0 | 1 |
| `a` | 1 | 0 in audited files |

Findings from grep: no `href="#"`, no empty href, no `<a>` without href.
15 raw buttons had no `type` and no `onClick` (implicit submit, no pending
state); 3 forms were plain `method="get"` (full reload, no feedback); OTP /
forgot / reset submits had no busy state or double-submit lock; 3 admin
overview cards linked back to the page already open. All fixed below.
Remaining raw `type="submit"` buttons are the 5 `FilterForm` apply buttons
(spinner + `aria-busy` + busy styling), the 3 auth submits (busy/disabled),
and `SubmitButton` itself.

Feedback patterns relied on: `SubmitButton` (`useFormStatus` → disabled,
`aria-busy`, pending text), `FilterForm` (partial `router.replace`, spinner,
"Updating…", form opacity; now also busy styling on its submit button via
`form[aria-busy="true"] button[type="submit"]` in `globals.css`, and its
debounce timer is cleaned up on unmount), server-action revalidation /
redirect, `role="alert|status"` messages, native `details` toggling.

## Route-by-route

### `/` home (`src/app/page.tsx`, `tournament-card.tsx`)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Browse tournaments (hero + FAQ section) | → `/tournaments` | Navigation | PASS |
| Create account (hero + FAQ section) | → `/register` | Navigation | PASS |
| Open match (featured) | → `/tournaments/[slug]` | Navigation | PASS |
| View all | → `/tournaments` | Navigation | PASS |
| TournamentCard View tournament (×N) | → `/tournaments/[slug]` | Navigation | PASS |
| TournamentCard Save/Saved (signed-in, `/tournaments`) | `toggleSave` server action | Was raw submit, no pending, double-clickable → `SubmitButton` "Saving…/Removing…", disabled, `aria-pressed` kept | FIXED |
| Solo / Duo / Squad mode cards | → `/tournaments?mode=…` | Navigation, filter applied | PASS |
| See features / Read guides / Leaderboard | → `/features`, `/guides`, `/leaderboard` | Navigation | PASS |
| Organizer page | → `/organizers` | Navigation | PASS |
| Looking for Team / Teams | → `/looking-for-team`, `/teams` | Navigation | PASS |
| FAQ questions (×4 `details/summary`) | Expand/collapse answer | Native toggle | PASS |

### `/tournaments` (+ `tournaments/error.tsx`, `loading.tsx`)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Filter form (search/mode/map/status/sort) | `FilterForm`: select auto-apply, search debounced 350 ms, URL params | Spinner + "Updating…", `aria-busy`, partial update, scroll preserved | PASS |
| Apply filters | Submit filter form | Was clickable with no button-level feedback during pending → busy submit styling (opacity/wait/no pointer events) | FIXED |
| Clear all / Clear filters (empty state) | → `/tournaments` | Navigation, filters reset | PASS |
| Retry (load-error state) | → same page href | Navigation/reload of list | PASS |
| Previous / Next pagination | → `?page=±1`, filters preserved | Navigation, `scroll={false}` | PASS |
| Error boundary Try again | `reset()` | Was no `type`, no pending → `type="button"`, disabled + "Retrying…" via `useTransition` | FIXED |
| Error boundary All tournaments | Was raw `<a>` (full reload, lint warning) → `Link` | Partial navigation | FIXED |

### `/leaderboard`

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Mode filter + Apply / Clear | `FilterForm` → `?mode=` | Spinner/"Updating…", busy submit styling | FIXED (styling) |
| Player name link (public profile) | → `/profile/[username]` | Navigation | PASS |
| Follow / Following (×N) | `toggleFollow` server action | Was raw submit, no pending → `SubmitButton` "Updating…", `aria-pressed` kept | FIXED |
| "Login to follow" / "—" text | Not a control (signed-out/self/private) | Explains why no button | PASS |
| Browse demo / Retry / Find a tournament (empty/error/demo) | → `/tournaments` / same href | Navigation | PASS |
| Previous / Next pagination | → `?page=±1` | Navigation | PASS |

### Auth: `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password` (`auth-form.tsx`)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Login submit | POST `/api/auth/sign-in/email` → `returnTo` | Busy text + disabled existed; added explicit `type="submit"` + `aria-busy`; error `role="alert"` | FIXED |
| Create account submit | POST `/api/auth/sign-up/email` → `/verify-otp` | Same as login; password rules live region | FIXED |
| Forgot password? / Register / Login cross-links | → `/forgot-password`, `/register`, `/login` | Navigation | PASS |
| Verify email (OTP) | POST verify-email → `returnTo` | Was no busy/disabled → "Verifying…", disabled, lock, success status message, `type="submit"` | FIXED |
| Resend code | POST send-verification-otp, 60 s cooldown | Was no in-flight state, success shown as warning alert → "Sending new code…", disabled while busy, success `role="status"`/`alert-success` | FIXED |
| Wrong-email escape links on `/verify-otp` | → `/register`, `/login` | Page was a dead end if email was wrong; links added | FIXED |
| Send reset link (forgot) | POST forget-password | Was no busy/lock (double-send possible) → "Sending…", disabled, lock, `type="submit"`; confirmation message | FIXED |
| Update password (reset) | POST reset-password → `/login` | Same busy/lock fix; missing-token link now disables submit and offers "Request a new reset link" instead of failing on submit | FIXED |
| Back to login links (forgot/reset) | → `/login` | Dead ends removed | FIXED |

### `/dashboard`

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Browse demo tournaments / Leaderboard (demo mode) | → `/tournaments`, `/leaderboard` | Navigation | PASS |
| Open tournament / My Matches / Find a tournament | → detail, `/my-matches`, `/tournaments` | Navigation | PASS |
| My-matches list title links, All my matches | → detail, `/my-matches` | Navigation | PASS |
| Notification Open (×N) | → stored `href` | Was rendered unchecked → now only internal `/…` (not `//…`) hrefs render, matching `/notifications` | FIXED |
| Mark all read | `markNotificationsRead` | `SubmitButton` "Marking read…" | PASS |
| Statistics / Profile / Leaderboard | → respective routes | Navigation | PASS |

### `/notifications` (+ error boundary)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Mark all N read | `markNotificationsRead` | `SubmitButton` "Marking read…" | PASS |
| Open (per notification, internal href only) | → stored href | Navigation | PASS |
| Mark read (per notification) | Inline server action | `SubmitButton` "Marking…" | PASS |
| Login (signed out) / Find a tournament (empty) | → `/login?returnTo=/notifications`, `/tournaments` | Navigation | PASS |
| Error Try again / Open support | `reset()` / → `/support` | Retry busy fix (see error boundaries) | FIXED |

### `/teams` (+ error boundary)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Create team | `createTeam` | `SubmitButton` "Creating team…" | PASS |
| Join team (accept invite) | `acceptInvite` | `SubmitButton` "Joining…" | PASS |
| Login to continue (signed out) | → `/login?returnTo=/teams` | Navigation | PASS |
| Post on Looking for Team / Looking for Team links | → `/looking-for-team` | Navigation | PASS |
| Make captain / Remove member (×N) | `teamMemberAction` | `SubmitButton` "Saving…/Removing…" | PASS |
| Create invite link | `createInvite` → `?invite=` banner | `SubmitButton` "Creating invite…" | PASS |
| Invite link field | Read-only input, manual select only | Added `CopyButton` (new `src/components/copy-button.tsx`): "Copied" + status text, clipboard fallback, failure message | FIXED |
| Save team details | Inline `updateTeam` | `SubmitButton` "Saving…" | PASS |
| Leave team | `teamMemberAction` | `SubmitButton` "Leaving…" | PASS |
| Browse-teams Search | Was `method="get"` full reload, no feedback, no clear → `FilterForm` (debounced `q`, partial, spinner), `type="submit"`, Clear link added, `invite` param preserved | FIXED |
| Error Try again / Open support | `reset()` / → `/support` | Retry busy fix | FIXED |

### `/looking-for-team` (+ error boundary)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Post for 7 days | `createLft` | `SubmitButton` "Posting…" | PASS |
| Login to post | → `/login?returnTo=/looking-for-team` | Navigation | PASS |
| Teams page / teammate guide links | → `/teams`, `/guides/find-teammates-looking-for-team` (slug verified) | Navigation | PASS |
| Mode/language Filter | Was `method="get"` full reload → `FilterForm` (select auto-apply, spinner), `type="submit"` | FIXED |
| Clear filters | → `/looking-for-team` | Navigation | PASS |
| Delete my post (×N, own posts) | Inline `deletePost` | `SubmitButton` "Deleting…" | PASS |
| Error Try again / Open support | `reset()` / → `/support` | Retry busy fix | FIXED |

### `/support` (+ error boundary)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Admin support queue link (admins) | → `/admin?tab=support` | Navigation | PASS |
| Login / read the guides (signed out) | → `/login?returnTo=/support`, `/guides` | Navigation | PASS |
| Send ticket | `createSupport` | Was implicit submit, no pending → `SubmitButton` "Sending ticket…" | FIXED |
| Ticket list links (×N) | → `/support?ticket=id`, `aria-current` on selected | Partial navigation | PASS |
| Send reply (+ status select) | `replySupport` | Was implicit submit, no pending → `SubmitButton` "Sending reply…" | FIXED |
| Error Try again / Open support | `reset()` / → `/support` | Retry busy fix | FIXED |

### `/organizer` (+ error boundary)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Login (signed out) | → `/login?returnTo=/organizer` | Navigation | PASS |
| Ask via support / hosting checklist (non-organizer) | → `/support`, `/guides/organizer-hosting-checklist` (slug verified) | Navigation | PASS |
| Create tournament | Inline `createTournament` | `SubmitButton` "Creating tournament…" | PASS |
| Organizer hosting checklist link | → guide | Navigation | PASS |
| Public page (×N) | → `/tournaments/[slug]` | Navigation | PASS |
| Publish (drafts) | `organizerUpdate` publish | `SubmitButton` "Publishing…" | PASS |
| Room, delay and cancel / Edit details / Roster summaries (×3 per tournament) | Expand/collapse | Native `details` toggle | PASS |
| Save room | `organizerUpdate` room | `SubmitButton` "Saving room…"; stays enabled for finished tournaments because the server action explicitly permits room updates then | PASS |
| Delay / Cancel tournament | `organizerUpdate` delay/cancel, cancel needs confirm checkbox | `SubmitButton` pending; disabled with explanation when not manageable | PASS |
| Save changes (edit) | Inline `editTournament` | `SubmitButton` "Saving changes…"; non-manageable shows explanation instead of form | PASS |
| Delete draft (+ confirm checkbox) | Inline `deleteTournament` | `SubmitButton` "Deleting…" | PASS |
| Error Try again / Open support | `reset()` / → `/support` | Retry busy fix | FIXED |

### `/admin` (+ error boundary)

| Control | Action | Feedback | Status |
| --- | --- | --- | --- |
| Login (signed out) | → `/login?returnTo=/admin` | Navigation | PASS |
| Open support / Back to dashboard (non-admin) | → `/support`, `/dashboard` | Navigation | PASS |
| Section tabs (×6) | → `/admin?tab=…`, `aria-current="page"` | Partial navigation | PASS |
| Overview cards: Users / Provisional / Disputes / Support | → matching tab | Navigation | PASS |
| Overview cards: Tournaments / Teams | Linked to `?tab=overview` (the page already open — dead) → now `/organizer` (admin sees all tournaments) and `/teams` | Navigation | FIXED |
| Overview card: Registrations | Linked to itself (dead); no admin registrations route exists → now a static stat card, not a fake link | No dead control; a real target needs a new route (out of scope) | BLOCKED |
| Users Search | Was `method="get"` full reload → `FilterForm` (debounced, spinner, `tab=users` preserved), `type="submit"`, Clear added | FIXED |
| Save role (×N) | `adminAction` role | Was implicit submit, no pending → `SubmitButton` "Saving role…" | FIXED |
| Ban / Unban account (×N) | `adminAction` ban/unban | → `SubmitButton` "Banning…/Unbanning…" | FIXED |
| Own-account row | No role/ban controls, explanation text | Prevents self-lockout | PASS |
| Results All / Provisional / Verified filters | → `?tab=results&status=…` | Had no active indication → `aria-current` + border highlight | FIXED |
| Verify result (×N) | `adminAction` verify-result | → `SubmitButton` "Verifying…" | FIXED |
| Correct this result summary + Save correction | Expand form; `adminAction` correct-result | Native toggle; → `SubmitButton` "Saving correction…" | FIXED |
| Resolve dispute (×N) | `adminAction` resolve-dispute | → `SubmitButton` "Resolving…" | FIXED |
| Support queue ticket links (×N) | → `/admin?tab=support&ticket=id` | Added `aria-current` on selected (border already shown) | FIXED |
| Send reply (+ status select) | `replySupport` | → `SubmitButton` "Sending reply…" | FIXED |
| Audit log | Read-only, no controls | Stated on page | PASS |
| Error Try again / Open support | `reset()` / → `/support` | Retry busy fix | FIXED |

### Static / content routes

| Route | Controls | Status |
| --- | --- | --- |
| `/about`, `/features` | Browse tournaments → `/tournaments`; Read guides → `/guides` | PASS |
| `/organizers` | Browse/Guides worked but the page for organizers had no path to actually host (footer only) → added primary "Host a tournament" → `/organizer`, Browse demoted to secondary | FIXED |
| `/guides` | Read guide (×N) → `/guides/[slug]`; category chips are labels, not controls | PASS |
| `/guides/[slug]` | All guides, Previous guide, Next guide → guide routes | PASS |
| `/statistics` | Browse demo / Find a tournament → `/tournaments`; recent-match titles → detail `?tab=results` | PASS |
| 404 (`not-found.tsx`) | Find a tournament / Home / Guides / Support | PASS |
| `/component-gallery` | Primary / Secondary / Disabled / Joining… demo buttons are intentionally inert state specimens; route `notFound()`s in production | BLOCKED (by design; wiring fake actions would misrepresent the harness) |

### Shared components (all routes)

| Component | Controls | Status |
| --- | --- | --- |
| `footer.tsx` | Play column: Tournaments, Leaderboard, Teams, Looking for Team, Guides. Account: Dashboard, My Matches, Profile, Statistics, Notifications, Support, Login, Register. Host: About, Features, For organizers, Host a tournament, Organizer guide, Support. Legal: Fair play guides, Support, Tournaments. All hrefs resolve to real routes | PASS, except "Organizer guide" pointed at generic `/guides` → now `/guides/organizer-hosting-checklist` (FIXED) |
| `footer.tsx` Back to top | Smooth scroll (reduced-motion aware); added `type="button"` | FIXED |
| `mobile-nav.tsx` | Menu toggle (`aria-expanded/controls`, Esc/outside close, focus return), nav links (targets supplied by excluded header), Sign out (busy "Signing out…", disabled, error alert, partial navigation) | PASS (link targets are header-owned, excluded) |
| `search-dialog.tsx` | Search trigger (Ctrl+K), close, result buttons (Enter/arrows/Esc, focus trap), loading/error/degraded/empty states; result hrefs from `/api/search` all resolve | PASS |
| `submit-button.tsx` | Pending text, disabled, `aria-busy`, wait cursor | PASS |
| `filter-form.tsx` | See patterns above; timer cleanup + busy submit styling added | FIXED |
| `copy-button.tsx` (new) | Copy invite link with copied/failed feedback | FIXED (new) |
| `dashboard-arena.tsx`, `reveal.tsx`, `motion-init.tsx`, `shooting-stars.tsx`, loading pages | No controls | PASS |
| `tournament-tabs.tsx` | Tab buttons with keyboard support — renders only inside excluded tournament detail | BLOCKED (excluded, owner: detail) |

### Error boundaries (all)

`admin`, `looking-for-team`, `notifications`, `organizer`, `support`,
`teams` share one template; `tournaments` has its own. Every "Try again"
was a plain button with no `type` and no in-flight feedback → all now
`type="button"`, disabled + `aria-busy` + "Retrying…" while `reset()` runs
in a transition. "Open support" / "All tournaments" links PASS (the latter
converted from raw `<a>` to `Link`). **FIXED.**

## Verification

- Re-ran grep inventory: no `href="#"`/empty, no `method="get"` forms, no
  button without `type` in audited files (one regex false positive in
  excluded `tournament-tabs.tsx`, which does set `type="button"`), no raw
  server-action submits left — every mutation submit is a `SubmitButton`
  or a busy-state auth/`FilterForm` submit.
- Every literal href checked against the route table; guide slugs
  (`find-teammates-looking-for-team`, `organizer-hosting-checklist`) verified
  in `src/app/guides/data.ts`.
- `npx tsc --noEmit` — clean (an interim failure was in excluded
  `actions.ts` concurrent work, since resolved by its owner).
- `npx eslint` on all touched files — 0 errors, 0 warnings after the
  `<a>` → `Link` fix.
- `npm test` — 31/31 passed. `npm run build` — passed, all routes listed.
- Not done: live click-through in a browser (no browser in this subagent);
  signed-in flows (Save, Follow, admin/organizer actions) verified by code
  path + build only, not against a live database session.

## Files changed

`src/components/auth-form.tsx`, `copy-button.tsx` (new), `filter-form.tsx`,
`footer.tsx`, `tournament-card.tsx`; `src/app/admin/page.tsx` + `error.tsx`,
`dashboard/page.tsx`, `forgot-password/page.tsx`, `globals.css`,
`leaderboard/page.tsx`, `looking-for-team/page.tsx` + `error.tsx`,
`notifications/error.tsx`, `organizer/error.tsx`, `organizers/page.tsx`,
`reset-password/page.tsx`, `support/page.tsx` + `error.tsx`,
`teams/page.tsx` + `error.tsx`, `tournaments/error.tsx`,
`verify-otp/page.tsx`; this doc. No edits to `actions.ts`, profile, header,
tournament detail or my-matches. Note: other agents were editing the same
tree concurrently (incl. `globals.css`/`tournament-card.tsx`/`mobile-nav.tsx`),
so `git diff` contains their changes too.
