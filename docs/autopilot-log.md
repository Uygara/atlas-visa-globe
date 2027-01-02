# Autopilot log

Newest run first. Each entry 10 lines or fewer. Playbook: `docs/AUTOPILOT.md`.

## Tried (what shipped and whether it moved the metric 4 weeks later)

| Date | Change | Target metric | Result after 4 weeks |
|------|--------|---------------|----------------------|
| 11-19 | /visa/<cc>/ destination pages | Google clicks | Weak: 14 clicks EN + 5 TR in 28 days on 65.9k impressions, mostly bot-like queries |
| 11-19 | Passport titles (EN + TR) | Google clicks | TR yes: 18 to 84 in 28 days. EN no: 18 to 14 |
| 11-23 | Embeddable checker + snippet | Sessions with utm_source=embed | No: 0 sessions |
| 12-01, 12-04 | Passport + destination pages (1.8k) | Google clicks | Some: 50 clicks in 28 days, 78% of the sample indexed; weekly 10, 23, 9, 7 |

## Runs

### 2026-12-28 · weekly run 8 (no subagents, ux-walker not run)
- Numbers (7 days to 12-27): GA users 4.7k (9.0k), engaged 2% (1%): Iran 2.4k, US 1.5k, direct, so bots. Cloudflare without bots: 472 visits
  (353), US 141, SG 70, TR 46. SC 28 days to 12-25: 223 clicks (215), 140.7k impr, pos 16.5. Weekly clicks are flat: 59, 59, 53, 33 (6 days).
- Walk 56 visits, after push 36: 0 errors. audit-data 0 failed, 20 strong source conflicts (81). experiences: 0. Waiting lists: 0.
- Shipped: ed036a8bd3 passport pages: list first, every country linked, dated changes (metric: clicks on /tr/passport/ 84 and /visa/ 69 per
  28 days) · cdae91a0f9 alerts link in 12 guides (R6 done; metric: /alerts/ visits) · 5986d8317c daily jobs now commit sitemap-pages.xml. Google
  reads only that sitemap, and the jobs updated only sitemap.xml, so it lagged between manual commits.
- Tools: 49a52205b5 audit-pages 13 s (was minutes), index-check 49 s, user-walk about 100 s (was 4 min; slow-looking pages are timed again alone).
- Worktree fix: `backend/node_modules` was a broken symlink; now a junction, so backend/test-changelog.js runs (9 passed).
- Left: 15 unused tr-strings; plus pages have no h1. ME→RU changes 30 Dec and several rules on 1 Jan (TODO): the rule-watch triage handles them.
- Owner: revenue-test decision is overdue; approve three Instagram posts (12-21, 12-28, 01-04).
- 2027-01-02 light run: clean. Walk 48 visits, 0 errors (known 3p-err on /passport-validity/; /itinerary/ desktop 6.5 s, once).
  Closed: plus pages do have an h1 (plus-page.js writes it; noindex). Kept: the unused tr-strings, mostly revenue-test copy, until the owner decides.

### 2026-12-21 · weekly run 7 (revenue test on; light run, no subagents)
- Numbers (7 days to 12-20): GA users 9.0k (2.8k), engaged 1%: Iran 4.3k, US 3.9k, SG 764, all direct and desktop, so bots. Cloudflare without
  bots: 353 visits (432), TR 141, US 107. SC 28 days to 12-19: 215 clicks (168), 134.9k impr, CTR 0.2%, pos 14.8.
- Revenue test, 27 Dec: Appointment-alert and Travel Pass waiting lists both 0 sign-ups, agency pilot 1 request (talk). Far below every "Bırak" bar,
  and traffic is far under the 300-view floor, so the doc's rule applies: the result is a traffic problem, not a verdict on the products. Owner decides.
- Walk 56 visits, 0 errors (known 3p-err on 4 pages). audit-data 0 failed, 81 strong source conflicts left (93 on 12-18). experiences: 0.
- Shipped: nothing in code (freeze: accuracy and bug fixes only, none found). Queued social/queue/2026-12-28-week.
- Left: 15 unused tr-strings (build-tr --check warns, not fails); 24 passports to KR unverified; conflicts queue handled by the rule-watch triage.
- Owner: approve social/queue/2026-12-21-week and 2026-12-28-week; decide the revenue test on 27 Dec.

### 2026-12-14 · weekly run 6 (revenue test on: accuracy and bug fixes only; 3 subagents)
- Numbers (7 days to 12-13): GA users 2.8k (1.2k last run), engaged 2% (6%): US 1.8k and SG 722, direct, so bots. Cloudflare without
  bots: 432 visits (413), TR 129, US 91. SC 28 days to 12-11: 168 clicks (113), 118.2k impr, CTR 0.1%, pos 14.3.
- Walk 56 visits, 0 errors; after push 32, 0 errors. audit-data 0 failed. experiences: 0.
- Shipped: 507d8d70b2 Korea K-ETA exemption to 31 Dec 2027 (12 passports showed eVisa) · 4fdd7723db nomad table 30/34 (metric: /digital-nomad-visa/
  engagement) · c6d32a8f69 "An Australia passport" in descriptions (metric: /passport/ CTR) · 86aac7d4b8 Instagram renderer hang + 21 Dec post.
- Left: 24 passports outside Korea's 22 still show visa-free to KR (unverified against an official source); tr/schengen-dosyasi (hidden) buy link
  404s until a payment provider exists; 2 unused tr-strings (fa6dce39 2cdf8ff1); audit-pages takes several minutes.
- Owner: approve social/queue/2026-12-21-week. 27 Dec revenue-test decision is due at the next weekly run or before.

### 2026-12-07 · weekly run 5 (revenue test on: no new features; light run, no subagents)
- Numbers (7 days to 12-06): GA users 1.2k (413 last run), engaged 6% (10%): US 758 and SG 306, direct, so almost all automated.
  Cloudflare without bots: 413 visits, TR 146, US 146, JO 90. SC 28 days to 12-04: 113 clicks (68), 77.9k impr, CTR 0.1%, pos 13.5.
  /sitemap.xml still "read never" in SC (sitemap-pages.xml read 12-05).
- Walk: 56 visits, 0 errors; same 4 pages with the third-party 3p-err (/alerts/, /etias/, /passport-validity/, /about/).
- Shipped: nothing. Walk clean, no bug found, and the roadmap holds feature work until 27 Dec (D10 accuracy items need browser reads of official pages).
- Left: D10 (12 nomad programmes, ES amount, MY FAQ v11, KR page). Owner steps unchanged in TODO (AdSense before 14 Dec, Tradedoubler, Resend).
- 2026-12-10 mid-week: clean. Walk 48 visits, 0 errors (known 3p-err only); D10 is not a small step, nothing changed.

### 2026-11-23 · weekly run 3 (light: no subagents, token budget)
- Numbers (7 days to 11-22): GA users 124 (-28%), sessions 141, engaged 23% (was 12% on 11-17). SC 28 days: 49 clicks, 28.6k impr, CTR 0.2%, pos 13.9 (impr up from 17.4k). Metrics row added to `.autopilot/metrics.tsv`.
- Walk: 56 visits, 0 errors. audit-pages 0 errors (only og:image warnings on 5 static pages + TR twins, unchanged).
- Shipped: f7e83f91a embed-snippet block on /visa/<cc>/ (EN + TR, D6 step 2) → referral sessions `utm_source=embed`.
- Left: og:image on static pages; ux-walker not run; passport pages not regenerated (date-only churn, daily job does it).
- Owner: nothing new. 2026-12-17 measure of /visa/ pages still due (see 11-19 entry).

### 2026-11-30 · weekly run 4 (revenue test on: accuracy and bug fixes only)
- Numbers (7 days to 11-29): GA users 413 (124 on 11-23), engaged 10% (was 23%): 391 sessions are direct, US 220 and SG 87, so much looks
  automated. Cloudflare without bots: 350 visits, TR 241; referrers include eksisozluk 8. SC 28 days: 68 clicks (49), 44.1k impr, pos 13.3.
- Finding: "<place> visa requirements" impressions look like rank trackers: 33.1k of 44.1k impr, 0 clicks, desktop, mostly BR, RU, US.
  Without them: 11.0k impr, CTR 0.6%, pos 25.5. The report now prints this line. Read the 17 Dec /visa/ measure without these queries.
- Shipped: 692cf4204 VG link in reports + report line (broken links 2 to 0); 3d0794b04 nomad table from official pages, 22 of 34 read,
  12 show no figures (D10); d97298e58 Canada green card note (issue 2) + English card notes in es/de/fr/ar; 45a15c9de Instagram 12-07.
- Walk after push: 32 visits, 0 errors. 4 subagent calls (2 nomad checks, 2 page reads; ux-walker not run). Local preview not run
  (server start declined); table checked in Node. Turkish copy not seen in a browser.
- Left: 12 nomad programmes (GR HU IS AL CY NA PA BR EC CO CV JP); ES consulate says EUR 2,442, the 14-payment reading of the SMI gives 2,849;
  MY FAQ v11 and a newer KR page unread. Issues 2 and 3 not commented on or closed. R5: 0 experiences.
- 2026-12-03 mid-week light run: clean. Walk 48 visits, 0 errors (same third-party `appendChild` on 4 pages). Nothing small pending.
- audit-pages: 0 errors, 2 warnings (404 description; new duplicate title on go/axa-schengen and go/axa-schengen-tr redirects). Left for the weekly run.

### 2026-11-26 · mid-week light run
- Walk: 48 visits, 0 errors (third-party `appendChild` of null on /alerts/, /etias/, /passport-validity/, /about/). Shipped 07ddb04a9: default og:image on about/contact/privacy/terms/passport dir (EN + TR); audit-pages warnings 10 → 1 (404 description).
- Worktree fix: `tools/node_modules` was a broken symlink; now a junction to the main checkout's (walk and build-tr need it).

### 2026-11-23 · weekly run 3 (light: no subagents, token budget)
- Numbers (7 days to 11-22): GA users 124 (-28%), sessions 141, engaged 23% (was 12% on 11-17). SC 28 days: 49 clicks, 28.6k impr, CTR 0.2%, pos 13.9 (impr up from 17.4k). Metrics row added to `.autopilot/metrics.tsv`.
- Walk: 56 visits, 0 errors. audit-pages 0 errors (only og:image warnings on 5 static pages + TR twins, unchanged).
- Shipped: f7e83f91a embed-snippet block on /visa/<cc>/ (EN + TR, D6 step 2) → referral sessions `utm_source=embed`.
- Left: og:image on static pages; ux-walker not run; passport pages not regenerated (date-only churn, daily job does it).
- Owner: nothing new. 2026-12-17 measure of /visa/ pages still due (see 11-19 entry).

### 2026-11-20 · weekly run 2 (new Mac checkout, no `.secrets/`, no push access)
- Numbers: skipped (no `.secrets/` on this machine); `.autopilot/metrics.tsv` not started.
- Walk: 56 visits, 0 errors. audit-pages 0 errors / 10 warnings (og:image, unchanged).
- Shipped: 3ed2eecf8 phone tap targets on country lists (/visa/<cc>/ 204 → 4, /passport/ 200 → 0;
  site.css + stamp 20261120a) → metric: phone engaged %. D6 step 1 `/embed/` + `/open-data/` snippet (next commit)
  → referral sessions with `utm_source=embed` (9fa94d0c9). ec883fb57: Workers Builds had failed since 20defbb87
  ("Asset too large", .git pack read as an asset); `.assetsignore` now skips .git/node_modules. Live again, walk clean.
  After each push, check the "Workers Builds" check run, not only the site.
- Found, left: on macOS the walk's `--lang en-US` is ignored (system locale wins), so EN pages rendered Turkish; set
  `navigator.language` + Accept-Language in `tools/user-walk.js`. ux-walker doubts to verify with `visa-data-auditor`:
  CY→TR eVisa, IN→MV 90 days visa-free. Three UX ideas added to ROADMAP "Değerlendirilecek".
- Owner: copy `.secrets/` to this Mac; set git name/email (`docs/ONBOARDING.md`); push the local commits.

### 2026-11-19 · manual growth session (not an autopilot run)
- Shipped: /visa/<cc>/ (2e353afe1), passport titles (8ce7a3ffe), /reports/, /open-data/, country-card recent
  changes (493be8162), advisory snapshots (3081d892d), Maldives fix (bc897c2c9), scraper eVisa fix (5d853b274).
- Measure on 2026-12-17 with `node tools/gsc-deep.js`: clicks for '<country> visa requirements' (was 0 on 13k
  impr/90d) and CTR of /passport/ pages. Add rows to the Tried table.
- The walk's 'appendChild' js-err is AdSense (adsbygoogle.js) on pages translated in place after a /tr/ visit;
  user-walk now lists it as 3p-err. Not ours to fix.
- Next: D3 Schengen 'when can I return', D6 embeddable checker, D8 remaining per-passport checks, R1 once Resend.
- 2026-11-19 light run: clean (48 visits, 0 errors). Warn only: phone /visa/<cc>/ and /tr/passport/ show ~207
  small-taps (country link lists); weekly run may enlarge them. Worktree walk needs NODE_PATH=../../../tools/node_modules.

### 2026-11-17 · weekly run 1 (no code shipped)
- Numbers unchanged from the setup entry below (same day): GA users 154, engaged 12%, SC 47 clicks / 17.4k impr.
  `.autopilot/metrics.tsv` did not exist; not created in the worktree (local history lives in the main checkout).
- Checked the walk findings. The `appendChild` JS error did not reproduce with plain headless Chrome on
  /alerts/, /about/, /etias/, /passport-validity/ (no pageerror), so it is probably from the walk tool's setup.
  "No h1" on the SPA shells is only the rendered DOM: `index.html` has a static `<h1>` inside `#root`. Both left.
- `audit-pages.js`: 0 errors, 10 warnings (404.html short description; no og:image on about, contact, passport,
  privacy, terms and TR twins). Small, left for a later run.
- Not done: ux-walker and a new walk (token budget; the first run mostly confirmed the setup findings).
- Next run: check /passport/cy/ and /passport/tz/ titles for CTR, og:image on the 5 static pages, and why the
  walk sees the `appendChild` error (compare with its flags in `tools/user-walk.js`).

### 2026-11-17 · setup (no changes shipped)
- Numbers (7 days to 11-16): GA users 154 (-26%), sessions 166, engaged 12%. Singapore 66 users with ~0 s
  sessions looks like a bot. Search Console 28 days: 47 clicks, 17.4k impressions, CTR 0.3%, avg position 17.2.
  `/sitemap.xml` still "read never".
- First walk found, for the first real run:
  - JS error `Cannot read properties of null (reading 'appendChild')` on /alerts/, /etias/, /passport-validity/, /about/.
  - No `<h1>` on `/`, `/tr/`, `/itinerary/`, `/transit-map/`, `/safety-map/` (SPA shells).
  - /etias/ served with an English `<title>` but the rendered title was Turkish in headless Chrome with an
    English browser language: check what switches it.
  - /passport/ on phones: ~200 tap targets under 32 px.
  - Lowest CTR with most impressions: `/` (504), `/passport/cy/` (175), `/tr/passport/ua/` (108).

- 2026-12-17 mid-week: clean. Walk 48 visits, 0 errors (known 3p-err only); no pending small item, nothing changed.
