# Fire Arena research

Date: 2026-12-31 IST. Fresh public-web research; no accounts, joins, payments, or logged-in testing. Labels: observed/documented/claim/user-reported/unavailable/unknown.

## Findings
- India direct set (OP Arena, YodhaPlay, PlayerZon, IndicEsports, ApnaJeet, Gamerji, BattleXO): standard flow register -> IGN/UID -> slot -> Room ID shortly before start -> screenshot/host verify -> leaderboard. Check-in, delay state, structured dispute and waitlist replacement are weak/undocumented in most. Room timing claims: YodhaPlay 5 min, OP Arena 10-15, ApnaJeet reminder 15 + live room, BattleXO check-in 15 / credentials 10.
- Organizer set (Toornament, Battlefy, start.gg, Challengermode, Challonge): strong registration/check-in/match pages/score dispute, weak/no native Free Fire room release, UID roster, placement+kill operations.
- Differentiation chosen: one next action, check-in+waitlist+no-show replacement, room-release audit + replacement/delay state machine, explain every point with correction history, structured dispute, small-organizer mode, Hinglish match-day UX, trust from records with sample size, persistent squad/LFT, anti-scam defaults.
- Rejected/deferred: per-kill cash, deposit wallet/entry prize pool, redeemable coins, redeem-code core loop, NFT, Discord-only, generic bracket-only, anti-cheat client, scraping/unofficial APIs, Garena art/logo, AI final judge, APK-only. Reasons: India money-game/legal, Garena licence/IP, trust/fraud, feasibility.
- Garena: no public Free Fire community licence found; Toornament Nov 2024 list says contact publisher local representative. Independent community language only; no affiliation/assets/password/OTP requests.
- India law note (not legal advice): secondary summaries say Online Gaming Act 2025 in force 1 May 2026 bans online money games; e-sports structure fact-specific. Safe default free entry, no wallet/prizes until qualified legal review.

## Capability matrix summary
| Capability | India direct | Organizer platforms | Fire Arena decision |
|---|---|---|---|
| Slot + UID | claim/documented | documented generic | restore with transaction |
| Check-in/waitlist | mostly unknown | documented | differentiator |
| Room release | claim, timed | unavailable native | differentiator + audit |
| Delay/replacement | unknown | unknown | differentiator |
| Score explanation | claim/partial | documented reporting | differentiator |
| Dispute | unknown/thin | Battlefy documented | restore structured |
| Organizer self-serve | unavailable | documented | small-organizer mode |
| Cash/rewards | conflicting claims | varies | disabled |

## Sources accessed 2026-12-31
OP Arena https://www.oparenaesports.com/ ; YodhaPlay https://play.google.com/store/apps/details?id=com.yodhaverse.yodhaplay&hl=en_US , https://yodhaplay.in/free-fire-battle-royale-tournament.html ; PlayerZon https://playerzon.com/sitemap.html , https://playerzon.com/about-us.php ; IndicEsports https://www.indicesports.com/ , https://www.indicesports.com/terms ; ApnaJeet https://play.google.com/store/apps/details?id=com.appnajeet.user&hl=en&gl=in , https://apnajeet.web.app/en/how-it-works , https://apnajeet.web.app/en/guides/room-id , https://apnajeet.web.app/en/guides/submit-result ; Gamerji https://www.gamerji.com/ ; BattleXO https://www.battlexo.com/tournaments/637f69c4d0ebef66466223fb ; Toornament https://blog.toornament.com/2026/03/new-plans-and-pricing/ , https://blog.toornament.com/2024/11/how-to-get-your-community-tournament-license/ ; Battlefy https://help.battlefy.com/epl/en/articles/12704181-reporting-a-match-issue ; start.gg https://help.start.gg/en/articles/13766335-online-event-check-in ; Challengermode https://support.challengermode.com/en/participate-in-a-tournament/how-to-join-a-tournament ; Challonge https://challonge.com/features/tournaments.html ; Garena https://content.garena.com/legal/tos/india_tos_en.html , https://content.garena.com/legal/ugc/ugc-EN.html ; India law summaries https://india.gg/law/ , https://www.taxmann.com/post/blog/online-gaming-act-2025 .
Official tech: Next https://nextjs.org/blog/next-16 ; Better Auth https://better-auth.com/docs/plugins/email-otp , https://better-auth.com/docs/authentication/email-password , https://better-auth.com/docs/concepts/session-management ; Drizzle https://orm.drizzle.team/docs/transactions ; WCAG https://www.w3.org/WAI/standards-guidelines/wcag/ ; Google https://developers.google.com/search/docs/fundamentals/get-started-developers ; Brevo https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan , https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP ; Neon https://neon.com/pricing ; Vercel https://vercel.com/pricing ; QStash https://upstash.com/pricing/qstash ; Ably https://ably.com/docs/platform/pricing/free.md?source=llms.txt ; Sentry https://sentry.io/pricing/ .
Key limits: Brevo free 300/day, QStash 1000/day incl retries, Ably 500 MAU, Neon 1GB/5GB egress/100 CU-hr, Sentry 5k errors. Local mail catcher + isolated DB mandatory.
