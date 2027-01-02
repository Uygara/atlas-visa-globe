# Atlas / travelnow.info — Session handoff (current state)

> **Updated:** 2026-09-24 · (start sessions from `TODO.md`; this file is history — grep it, don't read it whole) · **Live:** <https://travelnow.info> · **Repo:** <https://github.com/Uygara/atlas-visa-globe>
> Cloudflare Pages auto-deploys every push to `main` (~30 s).
> Working language with the owner: **Turkish.** Code comments: English.
> Hard rule: **never invent visa data.** No fake fees/rules/numbers — if a fact
> can't be sourced, say so and leave it out.

---

## What the site is
A static site: a client-rendered React SPA homepage (UMD React, JSX precompiled
by `tools/build.js` into `build/*.js` — see Round 10) + ~200 static SEO pages. Pick your passport → an interactive
D3 globe paints every country by visa status (visa-free / eVisa / visa-on-arrival
/ visa required / no-entry-allowed). Visa data re-scraped daily from public sources via a GitHub
Actions cron. Monetisation: Google AdSense (was REJECTED "needs improvement" —
see below) + empty affiliate slots. There is NO live payment (Premium UI was
removed; backend code is dormant).

---

## Current state — what's live right now

**Four globe experiences** (all reuse `components/globe.jsx`):
1. **Home `/`** — visa globe + side panel. Pick passport, tap a country for a
   detail card (status, fee, visa shortcuts, passport-validity, transit note
   for THIS destination, Schengen 90/180 + checklist links, news). Side panel
   order: passport picker → direction → tally (tapping a row lists its
   countries) → search → compare/group modes → collapsible **"For you"** block
   (weekly digest, passport pulse, watchlist, travel-planner CTA, news feed for
   the passport). Opens straight onto the map — no intro/welcome/geolocation
   popups; new visitors get a time-zone passport guess marked inline.
2. **`/transit-map/`** — transit-visa globe. Whole world: green = airside
   transit open (most countries), red = transit visa required (Schengen ATV /
   UK DATV / US C-1 …), amber = time-limited TWOV. Click a country = its
   transit detail.
3. **`/safety-map/`** (beta) — travel-safety globe: every country coloured by
   government advisories (UK FCDO + U.S. State Dept + Government of Canada,
   strictest of the three, 1–4) in its OWN ink ramp (`--risk1…4`; the visa
   green must never read as "safe" here). Pick a country and its provinces are
   drawn from `data/admin1/<ISO2>.json` and shaded by the advisory that names
   them. Detail card: per-source level + how old it is, regional warnings,
   areas that exist only as words, GDACS disaster alerts, and the FCDO change
   history ("what changed, when"). Data: `backend/fetch-advisories.js` →
   `data/travel-advisories.js` (daily cron); boundaries built once by
   `tools/build-admin1.js` (Natural Earth 10m, public domain).
4. **`/itinerary/`** — full SPA "Travel planner" (globe-left / panel-right).
   Tap countries to add stops; route draws as numbered markers + dashed
   great-circle arcs; panel shows per-stop visa+fee, total cost, application
   order, apply-by reminders, **.ics download**, share URL, and **Print/PDF**.

**Tools (static pages):** schengen-calculator (90/180 + Article-24 cascade),
etias, digital-nomad-visa, citizenship-by-investment, alerts (free, 3-country),
about, privacy. visa-shortcuts + passport-validity + esta-rules pages still
exist (SEO) but are **de-tabbed** — their info now surfaces in the home detail
card. `/transit-visa/` 301-redirects to `/transit-map/` (via `_redirects`).

**Top nav (every page, one list):** Visa map · Transit map · Safety map · Travel planner ·
Schengen calc · ETIAS 2026 · Passports · Guides · Nomad visas · Second passport ·
Alerts · About — defined once in `assets/site-nav.js`. Links that don't fit fold
into **More ▾** from the end (priority+). Always-visible controls: 3D/2D (globe
apps), light/dark, language, Support. `?` reopens the intro (home, desktop).

**i18n:** 6 languages (en/tr/es/de/fr/ar). SPA uses `window.t()` (`data/i18n.js`).
Static pages use `data/static-i18n.js` — a DOM text-node walker keyed on the
English source string, with: a MutationObserver (translates JS-rendered content
live), `data-i18n-html` (whole-paragraph innerHTML for sentences split by
`<strong>`/`<a>`), and whitespace-normalised lookup (matches multi-line
paragraphs). **TR is complete across all pages** (verified by audit). es/de/fr/ar
have the highest-visibility body copy; long legal/FAQ prose still falls back to
EN in those four (engine ready — just add dict entries).

---

## What we did this arc, and how

**2 January 2027: page statistics (owner's ask).** `assets/page-stats.js` records each page view without cookies or ids: seconds per
section, scroll depth, links and buttons used, clicks on things that do nothing, country and passport chosen on the map. It writes to
Firestore `pagestats` (create only, 90 days); `tools/behaviour-report.js --rollup` in the daily report job makes `pagestats_daily`
totals and the draft release "behaviour-report". Gotchas: GA4 shows almost nothing for Turkey and the EU (no consent banner, by the
owner's choice), so these numbers come from our own records; text/plain body avoids a CORS preflight, which a closing page cannot finish;
Playwright's request interception loses requests sent on close, so the test uses a local HTTPS server.

- **Round 66 (2027-01-02: rule watch triage #163):** TG to MA is visa-free, 90 days (Embassy of Togo in Morocco). JP, KR, NZ and PE to CN carry
  a C-ETA note and switch to ETA by themselves on 1 Apr 2027 (Chinese embassies). Mongolia's exemption for 34 countries runs to 31 Dec 2028 and
  Korea's to 31 Dec 2027: no data change, both are in the expiry audit. Bahrain's policy page was only reworded.
- **Round 65 (2027-01-01: rule watch triage #161):** Chad is visa-free for 43 African passports (decree 2249 of 29 Sep 2026, confirmed on
  evisa.td), 30 days, with an online travel declaration. From the same portal list: BB, DM, FM, KW, VC and SR visa-free, HK eVisa. KM, SZ, MU,
  ST and SC wait because the portal does not list them. atpe.td and evisa.td open from a GitHub runner; presidence.td answers 403.
- **Round 64 (2027-01-01: rule watch triage #158):** KW, SA and QA to AL moved from visa-free to eVisa (Albanian government). 47 African passports
  to CG moved to ETA (law 23-2026). North Macedonia's US/UK/CA rule extended to 31 Dec 2027, Ireland's UK-visa waiver to 31 Mar 2027. AG to BJ
  closed. Open: TG to MA, TM to TN; Chad for Africans waits for a legal text. The merge of #159 was not deployed at first (see RULE-WATCH.md step 6).
- **Round 63 (2026-12-31: rule watch triage #154):** ML to MA is visa-free (Malian government: no AEVM since 27 Apr 2026). UZ to TM, AE to GQ
  and SZ to KI closed as "ours right". Open: TG to MA, AG to BJ, TM to TN, XK to EC. gouvernement.ml now opens with WebFetch.
- **Round 62 (2026-12-30: rule watch triage #152):** CU to MN now needs a visa: the exemption covers diplomatic and official passports only.
  MN to CU stays visa-free (Mongolian and Cuban foreign ministry lists). AE to CU already matched the UAE ministry's page.
- **Round 61 (2026-12-30: rule watch triage #150):** AZ, NR and IS to SZ visa-free, TV to RS visa-free, BS, GD, VA and ER to MN eVisa,
  TW and TL to MO on arrival (Macao has no e-visa). UA to MN confirmed as visa required. Five queue pairs stay open, listed in TODO.md.
- **Round 60 (2026-12-30: rule watch triage #148):** ME to RU needs a visa from 30 Dec (Russian embassy in Podgorica, all passport types).
  IN to MY switches to eVisa by itself on 1 Jan 2027 (Malaysian High Commission notice). Cuba, Rwanda and Mongolia items: no data change.
- **Round 59 (2026-12-29: rule watch triage #146):** no data change. Mali and Niger edits match what we publish. Congo (law 23-2026, ETA for
  Africans) and Chad (visa waiver for Africans) both start on 1 Jan 2027 and wait in TODO.md for an official text.
- **Round 58 (2026-12-29: rule watch triage #144):** Togo is visa-free for all African passports since 18 May 2026 (decree of 26 May,
  republiquetogolaise.tg): 36 answers moved from eVisa or on arrival to visa-free, 30 days, with a travel declaration 24 hours ahead. We had
  missed it for seven months because most of Wikipedia's passport pages were not updated. RW→BW visa-free (gov.bw). XK, PS, TW→JM on arrival.
- **Round 57 (2026-12-28: autopilot run 8):** passport pages show the country list right after the numbers, each country links to its
  page, and the last rule changes appear with dates. Guides link to alerts. The daily jobs committed only sitemap.xml while Google
  reads only sitemap-pages.xml; both are committed now. Generated passport pages need the pair list first (scripts/pair-pages.js pairList).
- **Round 54 (2026-12-25: saved permit notice):** owner saw Europe green for a TR passport and feared a data error. The
  data was right; a Schengen permit saved in the browser had repainted the map. The panel now names the saved permit next
  to the count with a one-click remove. Also fixed: on load the count ignored saved permits (90) while the map used them
  (125), because the global was filled in an effect after the first render.
- **Round 57 (2026-12-28: rule watch triage #142):** 13 answers corrected from official lists. Grenada (embassy in Washington, April
  2024): NI, PW visa-free; AZ, BA, EG, KG, KZ, TM visa on arrival; BJ visa required. LI, MW→SZ and TW→XK visa-free (Kosovo wants
  two weeks' notice from Taiwanese). CM→VU eVisa. MZ→VU confirmed. Grenada's London list (2019) is older and disagrees.
- **Round 56 (2026-12-27: rule watch triage #137):** Cape Verde rebuilt from the government's two lists (gov.cv: 67 visa-free
  countries with their days, 91 that need a visa before travel since 1 Jan 2026). 73 answers changed, 60 of them from visa on
  arrival to visa required. MU and MH→UA visa-free (treaty texts), IN→UZ confirmed as eVisa. Wikipedia's Cape Verde page
  still says visa on arrival for many of the 91, so the overrides must stay.
- **Round 55 (2026-12-27: rule watch triage #135):** NR/KI→BZ corrected to visa-free and ZW→BZ to visa required from the
  Belize Immigration table (immigration.gov.bz/visa/visa-who-qualify), compared with every passport we publish. The table has
  no row for SS, TL or XN, so those stay as they were.
- **Round 54 (2026-12-26: rule watch triage #132):** 13 conflicts corrected to visa-free (BZ/GY/WS→TZ, BH/KW/OM/GY/TL→XK,
  GQ/MC/VA/WS→AO, BF→MR) plus GW→MR from the same ministry list; 8 settled as ours-right (VN/NI→CO, BG/HR/LT/SK→ZA, CN→MO,
  CN→TG). One official list often settles several queue pairs, so check the whole destination. Open: AG→BJ, AZ→SZ.
- **Round 53 (2026-12-24: rule watch triage #122):** CN→UY had gone visa-free from Wikipedia nine days early; the override
  now checks the date itself and switches on 1 Jan 2027. ST/DJ/FM→BB, ST→AO and UA→RU corrected to visa-free. TH/TW→CO and
  TG→KI settled as ours-right. Open: KG/SB/TJ→TN and CH→LA (both need the owner's Chrome, which was offline).
- **Round 52 (2026-12-23: rule watch triage #119):** four corrections from official pages: BA→AZ visa-free 30 days (until
  1 Aug 2027), ME→AZ eVisa (was wrongly visa-free), SR→CL and LC→VE visa-free 90 days. Three conflicts settled as
  ours-right (KN→GE, RO→ZA, SL→BR). Open: KG/SB→TN (Tunisian list is a scanned PDF) and CH→LA (list loads by script);
  both need the owner's Chrome, which was offline. The Azerbaijani MFA page lists both directions: group III is for
  Azerbaijanis travelling out, group IV for foreigners coming in.
- **Round 51 (2026-12-22: rule watch triage #115):** PA→RS and LC→RS corrected to visa-free, 90 days in 180 (Serbian
  MFA per-country visa regime pages, which are readable at mfa.gov.rs/en/citizens/travel-serbia/visa-regime/<slug>).
  Settled ours-right: GT/HN/MX→GY (Guyana MFA list), MM→CO (resolution 12189/2026), MO→TN (groups of five only),
  NI→CU (Cuban MFA list of agreements). Left open: KG→TN, LC→VE, ML→MA (no readable official page).
  Gotcha: a changelog entry for an override-only pair fails the audit; playbook step 5 corrected.

- **Round 50 (2026-12-22: rule watch triage #109):** VU→MW corrected to visa-free (visitmalawi.mw list plus
  the High Commission reciprocity rule). Settled ours-right: LV/MK→RU (Russian e-visa list), KH→CO (resolution
  12189/2026), TR→SR (icf.sr: entry fee, no visa). No rule change in force: Egypt↔Iraq still not in force,
  KZ↔HK/MO 30 days signed without a date, Saudi↔Serbia covers diplomatic passports only, the Egypt/Qatar
  headline is a 2017 story. Gotcha: run `npm ci` in tools/ on a fresh container before the rebuild order.

- **Round 49 (2026-12-19: rule watch triage #106):** 4 source conflicts settled as ours-right (CN/IN→CO on
  Colombian resolution 12189/2026, DE→ZA on DIRCO, EE→RU on the Russian e-visa list). Daily refresh had put
  Ireland back on the CN and DO service-passport maps through a flat "diplomatic or service" list on the
  passport page; fetch-variants.js now drops IE from every service map (Irish Visas Order art. 3(f): only with
  a minister). AZ↔CO/DO ratified by Azerbaijan, not yet in force; East Libya's waiver for Turks not applied.

- **Round 48 (2026-12-18: passport-type data from the Turkish MFA):** owner found TR green passport → Ireland
  "visa-free". Cause: the TR green/grey/black maps were a hand-written list from 23 May 2026 ("Schengen + EU",
  source URL that does not exist), never checked; every audit covered ordinary passports only. Now
  `backend/fetch-tr-mfa.js` (daily step) parses the ministry list per passport type (`backend/tr-mfa-parse.js`)
  into `data/tr-passport-types.js`; hand lists deleted. fetch-variants.js drops conditional clauses ("travelling
  with a minister"), which had put IE on 15 service-passport maps. Cyprus: Schengen permit now gives 90 days
  except TR/AZ (TR answer was already right). audit-data.js section 5: no hand-typed variant rows, every map
  sourced, MFA file fresh, known answers, TR ordinary vs MFA column (6 open conflicts warn, new ones fail).
  Gotchas: MFA reachable from runners and Chrome only; `node backend/test-tr-mfa.js` covers the parser.
  Later same day: conflicts found by cross-check were reported once and then forgotten (93 strong ones open).
  Now the rule-change issue lists the oldest ten every day until each is settled (override, or verdict in
  data/conflict-reviews.json); where an official source is stricter, backend/source-conflicts.js makes the
  map show the stricter answer with a note. Wikipedia-only conflicts never repaint (they are misread too often).

- **Round 47 (2026-12-17 night: Plus review fixes):** offer window opens after value (map action, 2nd page, 60% scroll,
  40 s), never on the landing screen; non-Turkish visitors no longer see the TR-only file. One-time Schengen file 149 TL
  (Gumroad, key in localStorage atlas.dosya; builder gate accepts it). Alerts for your own passport are free
  (freeProfile in dispatch-push); Plus adds watched countries, trip safety, reminders. Travel Pass and appointment
  waitlists removed from nav, footer and pages. atlas.plus/atlas.dosya sync with the account. Plus page FAQ.
  Daily report "Satış hunisi" line. Gotcha: /tr/plus/ is written by make-plus-pages.py, so site-nav special-cases it.

- **Round 46 (2026-12-17: business review + redesign H):** honest review: ~50 human visits/day, revenue 0; owner chose a
  30-day money test (Gumroad checkout, then a small ad test, decision ~17 Jan). Shipped: country search folds Turkish
  i/İ/ı, accents and aliases (ABD, UK, BAE) with prefix ranking (`window.searchCountries` in data/country-names.js, used
  by every picker); white theme (tokens only: white paper, blue #1A5FD0 actions, sans headings); Compare/Combine moved
  under the passport picker and always visible; `assets/plus-offer.js` (Plus window + "Plus" tags), loaded by
  analytics.js, PREVIEW ONLY (`?plus=preview` / `?plus=off`) until CHECKOUT_URL + LIVE are set.
  Gotchas: unpkg is blocked in the cloud container; UI tests route unpkg to a local npm copy.
  Later same day: Gumroad "travelnow Plus" published (uygar5.gumroad.com/l/plus, EUR 4.99/mo or 29/yr, 7-day trial),
  offer LIVE with in-page Gumroad overlay checkout, /plus/ activation page. Alerts are enforced server-side:
  dispatch-push.js verifies the synced atlas.plus license with Gumroad. Dossier builder and trip sync stay client-gated
  (repo is public, so builder code is readable anyway). AXA removed.

- **Round 45 (2026-12-14: autopilot run 6):** Korea's K-ETA exemption (22 countries, to 31 Dec 2027) now overrides 12
  passports that showed eVisa; nomad table 30/34; "An Australia passport" in descriptions; 21 Dec Instagram post queued.
  Gotchas: headless Chrome can hang on `browser.close()` on Windows (card scripts now time out and exit); `gh` is not
  on this machine (use the public GitHub API); generate-seo + stamp bump commits touch ~2,700 files and take minutes.
- **Round 44 (2026-12-01: traffic plan, pair pages batch 1):** `docs/TRAFFIC-PLAN.md` holds the measured baseline,
  weekly targets and two decision gates. Search Console report now runs daily and stores its summary (weekly
  clicks/impressions + an indexing sample from `tools/index-check.js`) in a draft release "search-report" that cloud
  sessions read with gh api. New `scripts/pair-pages.js` (called from generate-seo.js) writes 606 English pages
  `/visa/<dest>/<passport>/` for IN, PH, NG. Gates: no page for pairs in conflict or "no entry"; each page states how
  many sources agree; the official portal is linked only when its mechanism (eTA/eVisa/visa) matches the answer.
  Gotcha: `.facts` is a global grid class (do not reuse it for lists). Next batch only if the indexing rate >= 40%.

- **Round 43 (2026-12-01: AdSense rejection, more original content):** AdSense rejected the first application with no
  listed reason (console shows only "account wasn't approved" + Resubmit). ads.txt, the loader, privacy, about/contact
  were all fine, so the cause is content judgement (templated pages, young site). Added 6 sourced guides (Schengen
  application, Schengen refusal, EES, UK ETA, UK Standard Visitor visa, Canada eTA; EN + TR) and hand-written,
  sourced "What visitors should know" notes on /visa/gb|ca|au|kr|th|cy|ie/ from `data/destination-notes.js`.
  Gotchas: travel.state.gov and irishimmigration.ie sit behind a bot check, so no US/IE visa facts were read; the NZ
  immigration site moved its NZeTA pages. Resubmit planned for 18 Dec 2026 (scheduled check-in).

- **Round 42 (2026-11-30: rule changes in hours, not days):** Jordan ↔ Azerbaijan (in force 22 Nov) reached the site
  29 Nov 19:58 UTC, 7.8 days late: Wikipedia was edited on 29 Nov, news was only in AZ/RU/AR, GitHub ran the 11:41 job at
  19:33. Now: hourly `fast-refresh.yml` (`backend/wiki-watch.js` → `scraper.js --only`), Wikipedia edit → site ~1-2 h;
  `backend/fetch-pending.js` reads "Future changes" tables into `data/pending-changes.json` (55 pages, 136 agreements);
  `rule-watch.yml` every 2 h searches news for every pending pair in both countries' languages (`backend/pair-news.js`)
  and more general queries in 8 languages; triage task runs 08:13/13:13/19:13. Provenance: `data/source-revisions.json`
  (revision read per passport), changelog timing fields, open-data `sources.csv` / `pending-agreements.csv` + row columns.
  `tools/latency-report.js` + a line in the morning email. Alert emails now go out per detection time (`ALERTS_SINCE`).
  Gotchas: Google News answers 429 to fast series from runners (5 s spacing); Actions logs are unreadable from the cloud,
  so network code was tested with a temporary branch-only workflow that committed its output back.
  Cross-check (second half of the round): `backend/fetch-destination-lists.js` (190 "Visa policy of X" lists),
  `backend/official-pages.js` + `data/official-pages.json` (103 government pages, 67 readable from runners, 36 marked
  `blocked`, 7 read as lists), `backend/cross-check.js` (confidence per pair; quality gate drops destination pages that
  agree <85%: 92 of 190 on day one, nearly all misparses). Rule watch diffs every policy page against its last version.
  First real fix from it: HK and Macao official lists (`DEST_ENTRY` in visa-overrides): 109/126 passports had no Wikipedia
  row there and fell back to defaults; 31 pairs changed (e.g. PH, TH, ID → Macao/HK visa-free).

- **Round 41 (2026-11-30: daily morning report):** `tools/daily-report.js` writes yesterday vs the 7-day average in
  Turkish (GA4 users/returning/engagement time/views, partner and waiting-list clicks, Firestore sign-ups, optional
  Cloudflare). `.github/workflows/daily-report.yml` (04:23 UTC) stores it in one draft release "daily-report" (drafts are
  private on a public repo; Actions artifacts can't be downloaded from Claude's cloud). A scheduled Claude task at 08:00
  Istanbul reads the draft and emails it via Gmail. Gotchas: GA4 counts only consenting visitors, partner split is by page
  until "partner" is a GA4 custom dimension, iVisa orders are invisible to us, Nov 27-28 spike (~125 users) inflates averages.
- **Round 40 (2026-11-28: agency pilot):** Paid-product ranking (Claude Doc linked in `docs/revenue-test.md`) put a
  white-label visa checker for travel agencies first: B2B does not depend on our ~124 users/week. `/for-agencies/`
  (EN + TR twin, Turkish in "siz" because it addresses businesses) explains the agency version, planned prices
  ($19/$49 a month) and takes pilot requests into `waitlist` (product "agency", fields org + site; rules + 8 emulator
  tests). usage-report lists agency names; signups issue counts them. Privacy EN + TR updated. Footer link "For agencies".
  Validation is sales, not code: İpek contacts 40 agencies (TODO). Branded build only after 5 written yes / 3 paid pilots.

- **Round 39 (2026-11-28: rule changes same day):** Montenegro → Türkiye is visa required (Presidential Decision 12026,
  Official Gazette 33443, 27 Nov 2026, ordinary passports only); override in `data/visa-overrides.js`, audit check
  "recent official rule changes". The daily refresh was scheduled 06:00 UTC but GitHub started it at 15:45-16:40,
  so the site showed yesterday's date most of the day: now 00:23 and 11:41 UTC (emails only on the first run).
  Header label is "Son kontrol / Checked" (the date is when sources were read, not when data changed).
  New rule watch (`docs/RULE-WATCH.md`): every 6 h reads TR MFA lists, EU, UK pages, the Official Gazette and news
  searches, posts anything new to one `rule-change` issue. State is in the Actions cache, so no deploy churn.
  It never writes data. Gotcha: gov sites are blocked from the cloud container; the watch only runs in Actions.
- **Round 38 (2026-11-27: revenue test, 30 days):** AXA Schengen insurance box (partner link via `/go/axa-schengen[-tr]`
  in `_redirects` + `go/*/index.html` fallback; Tradedoubler not approved yet, so no commission until the link is swapped)
  on the TR Schengen checklist, the Schengen calculator and the 29 Schengen `/visa/<cc>/` pages. Appointment-alert
  waiting list `/appointment-alert/` (EN + TR, KVKK notice), stored in Firestore `waitlist/{sha256(email)}`, create-only
  rules, written over the REST API with no SDK. GA4: `affiliate_click` partner axa-schengen, `waitlist_cta`,
  `waitlist_signup`. Counts in usage-report.js, analytics-report.js and the signups workflow. Plan and decision
  thresholds: `docs/revenue-test.md`. No new features until 27 Dec.
  Same day, Uygar asked for a global, recurring option: `/travel-pass/` (English only) waiting list for a yearly plan
  ($3/mo, $29/yr, $49/yr family), same Firestore collection with `product: "pass"` and id sha256("pass:"+email).
  Linked from the English passport pages and the calculator. B2B API noted in the plan, not built.
- **Round 37 (2026-11-27: Turkish passport rows from the Turkish MFA list):** compared all ~190 rows of the MFA
  list with the site. `TR_MFA_ROWS` in data/visa-overrides.js overrides 30 rows where the MFA names a mechanism or
  stay length (KR K-ETA 90, TW eVisa, MX air eVisa, LB 90...). Audit check "turkish passport answers (MFA list)".
  Russia stays ev/30 (MFA confirms). MFA bare "visa required" was NOT applied over site eVisa rows (MFA omits
  eVisas). Open conflicts needing destination sources: BD SN GW MH GQ GM FM VC SR DO SZ. Extra transit hubs
  IE/AU/NZ/SG went in PR #22. Live check of both pending (browser was offline). mfa.gov.tr is readable only via
  the web-fetch agent, not curl.
- **Round 36 (2026-11-27: transit map by Schengen state):** the transit map treated Schengen as one rule and showed
  every untracked country green. Now `SCHENGEN_NATIONAL_ATV` in `data/transit-visa-rules.js` holds the national airport
  transit visa lists (Visa Code Handbook Annex 7B, 1 Jul 2026, read via UDI's copy) and the common list is Annex IV's 12
  (Sudan and Syria were wrongly on it). Turkish passports need an ATV in DE, NL, FR, BE, ES, CZ, CH, NO and Cyprus.
  Statuses: free / twov / auth (ESTA, eTA) / atv / vr / unknown (grey, "ask your airline"). Exemptions follow Visa Code
  Art. 3(5) (a UK or Australian visa does not exempt) and UK Transit Order art. 4. SG/HK lists are marked unverified.
  /transit-visa/ now loads transit-visa-data.js (it showed the old UK list without Turkey). audit-data checks 22 known answers.
  Gotchas: the Annex 7B PDF is only reachable in Chrome (WAF); its text was decoded in-page, columns mapped by x position.

- **Round 35 (2026-11-27: official application facts on /visa/ pages):** new `data/official-sources.js`, keyed by
  destination: official portal link, fee, processing time, stay, validity and notes, each read by hand from the
  government page with a source link and a `checked` date. First set: GB, US (ESTA), CA (eTA), AU (ETA 601), KR (K-ETA),
  IN, EG, KE, VN and one SCHENGEN entry that covers all 29 Schengen states (EU Visa Code fee and timings).
  /visa/<cc>/ pages show an "Official application details" box (EN + TR) and a GovernmentService JSON-LD block.
  `tools/audit-data.js` checks the schema, warns after 120 days, and in CI warns when a link returns 404/410 or dies.
  Gotchas: travel.state.gov serves a bot challenge (US visa fee not read; do not bypass it), immigration.govt.nz errored,
  eta.gov.lk fee page redirects to an error page, evisa.gov.vn loads its facts by script. The old `visa-fees.js`
  stays hidden; per-destination facts replace it. UK fee is GBP 135 now (the old file said 115).

- **Round 34 (2026-11-27: owner console chores via the browser):** the GCP/Firebase/GA4 project lives on the second
  Google login in the owner's Chrome (`/u/1/`, `authuser=1`); `/u/0/` is a different account and shows "no access".
  Granted Firebase Rules Admin to `firebase-adminsdk-fbsvc@travelnow-a0cf3`; "Firestore rules" workflow then published
  (run 46001109003), so the R5 experiences box can show. GA4 event-scoped dimensions passport, destination, via, method,
  platform created. Firebase Phone sign-in enabled with an SMS allow list of 24 countries (TR, US, GB, EU core, CA, AU,
  NZ, IN, JP, AZ). AdSense: only one rejection (17 Jun, low value content); 14 Nov notice says the unactivated account is
  deactivated after 30 days. GitHub email privacy was already on. After the owner opened AdMob: apps "travelnow
  Android/iOS" with one Banner unit each, real ids in app-config/Info.plist/strings.xml, GDPR message published (Do not
  consent button on). Debug builds ask for test ads (`isTesting: !ads.live`); only the CI release bundle rebuilds www
  with `ATLAS_ADS_LIVE=1`. iVisa portal needs a login (email link), so the commission rate is still unknown.

- **Round 33 (2026-11-27: R5 traveller experiences):** experiences/{uid}_{PP-DD} + posters/{uid} in Firestore, rules and 26
  emulator tests (`tools/test-firestore-rules.js`; needs Java + firebase-tools, CI installs them), client
  `assets/experiences.js`, `ExperiencesBox` at the end of components/panel.jsx. The box probes once per page load and stays
  hidden until the live rules accept the query. Publishing the rules from CI failed with 403 (service account lacks Firebase
  Rules Admin): owner step in TODO.md. Privacy (EN + TR) and terms (EN only, no TR twin) updated; weekly
  `experiences-review.yml`. Stamps 20261127v. Gotcha: the sandbox cannot reach unpkg, so UI tests route React/D3 from npm.

- **Round 32 (2026-11-27: residence-permit audit):** Owner report: TR passport + Schengen permit showed Greenland as
  visa required. Wrong since 20 Mar 2026 (Danish Immigration Service: a Schengen residence permit now replaces the
  Greenland visa; a Schengen visa still does not). GL is aliased to DK for the base status, so the permit layer never
  saw it: fixed with SCHENGEN_PERMIT_EXTRA + a GL caveat. The "any nationality" permit table was re-audited (119 rows):
  rows for named-nationality rules (PH, PE, BS, TW, OM, JO), blocs the destination does not list (XK, CR, AL, TR, ME
  for GCC) and unfound rules (TN, NI) removed; a SCHENGEN bloc added (Balkans, MD, CR, DO, QA). Georgia, Colombia,
  Morocco left out until their country lists are read. Mexico: caveat only (permanent permits only).
  `tools/audit-data.js` now asserts known permit answers. Gotcha: Montenegro needs a visa for TR since 1 Nov 2026.
  Follow-up PR: Georgia, Colombia (8 passports only, row field `only`), Morocco e-visa added after reading the lists
  in a browser (WebFetch drops Wikipedia list cells). Gulf picker now stores "GCC-<state>": only that state is home;
  the others per _GCC_RESIDENT_ACCESS (SA ev, KW voa, BH voa, QA ev). Ireland's UK-visa waiver (to 31 Dec 2026) is a
  card-only condition (`cardOnly`), because a UK residence card does not qualify.
- **Round 31 (2026-11-27: roadmap items, PRs #9-#11 and the A3 PR):** Schengen calculator hides the empty ring and
  planner until a trip exists (trip form first on phones). R6: /visa/<cc>/ and /passport/<cc>/ link to /alerts/?watch= / ?p=;
  alerts-page.js adds the country and fills the passport only when empty. Push now sends apply-by reminders for dated stops
  in atlas.trips (a week before, and when due); the job's sandbox loads passports.js, visa-overrides.js, visa-fees.js;
  privacy EN + TR updated. A3: "Share this answer" on /visa/<cc>/ (assets/share-card.js, canvas image + ?p= link, GA4
  `share_answer`). Pair pages deferred (thin-content risk) until the 17 Dec GSC check. Gotcha: data/static-i18n.js keys are
  the English text, so editing EN copy means editing the key in all six languages; its ?v= stamp was not bumped (883 files).

- **Round 30 (2026-11-27: search + AI reach):** GSC's 9k-impression "maldives visa requirements" problem is intent, not
  rank: Google shows /passport/mv/ to people visiting the Maldives. Passport h1 is now "<X> passport: visa-free countries"
  (no "visa requirements"), with a visitor line under it linking "<X> visa requirements" to /visa/<cc>/. Home seo-fallback
  (EN + TR) gained "Visa requirements by destination" chips; footer "Read" column links /visa/. PAGE_TEMPLATE_DATE
  2026-11-27. IndexNow added (key file at root, `scripts/indexnow.js`, workflow `indexnow.yml` after each daily refresh):
  Bing feeds ChatGPT search, Copilot and DuckDuckGo. Gotcha: scripts/tr-home-fallback.js held two `module.exports`
  (the first was dead); removed. tools/node_modules must be installed (`cd tools && npm ci`) before build-tr runs.

- **Round 29 (2026-11-27: GSC noindex notice, usage numbers, sign-up notices, feature events):** the GSC "Excluded by
  noindex" mail was /account/ (first crawled 24 Nov via the masthead link); intentional, nothing to fix. /embed/ and 404 are
  noindex too; /visa/<cc>/ pages are in the sitemap but still "unknown to Google" on 27 Nov (new on 23 Nov).
  `tools/usage-report.js` counts accounts, watch lists, push devices (no personal data); 27 Nov: 7 accounts, 3 watch lists,
  2 web devices. `.github/workflows/signups.yml` (every 2 h) comments counts on a "signup" issue so GitHub emails the owner;
  needs the FIREBASE_SERVICE_ACCOUNT secret. GA4 events via `window.atlasTrack`: passport_select, country_open, sign_up,
  login, alerts_on (privacy EN+TR updated). GA4 is cookieless in EU/UK/CH/TR, so returning visitors there are not countable.
- **Round 29 (2026-11-27: release sweep):** inventory of "ready but not live" work. No open PRs; every branch except the
  other thread's and the stale May `cloudflare/workers-autoconfig` (unrelated history) is merged. Everything still off
  waits on an owner step (push secret, Resend, phone sign-in, Instagram token, Play/AdMob, AdSense approval) or is
  unfinished (apply-by reminders still tied to the deleted Pro tier). Shipped: safety map "Beta" stamp removed (owner's
  choice); language "(beta)" labels stay because passport page bodies are only EN/TR.

- **Round 28 (2026-11-24: map fixes after the redesign):** globe wheel zoom no longer needs Ctrl (removed `wheelNeedsKey`,
  the hint and its strings); at the widest zoom a downward wheel scrolls the page instead, so the content under the home map
  stays reachable. Globes default to upright again (`tilt` default 0; 23.4 stays available as a prop). Safety map: province
  borders of every country are drawn as thin lines in the world view (per-country line features from
  `data/admin1/world.json`, about 9 ms per frame; one world-sized line feature cost about 27 ms). Provinces without their own
  warning keep the country's level, nothing is invented. Stamp 20261123d. Other editor's changes this week are in `git log`.

- **Round 27 (2026-11-22: less small print, less owner name):** removed the repeated "Sponsorlu. travelnow.info komisyon
  kazanabilir." line (panel + /visa/ boxes), the "Source: Wikipedia visa requirement articles, daily snapshot" lines (feed
  items, /panel page) and the intro dialog byline ("Built and maintained by Uygar Atalay..."), now "Corrections, questions
  or partnership enquiries: {email}". Affiliate disclosure stays in About, Terms and Privacy (reworded: affiliate links,
  may earn a commission) and as `rel=sponsored`; the planner still shows a small "Sponsored" badge. Wikipedia CC BY-SA
  credit stays on /open-data/. Owner name remains only on About, Contact, Terms and article author metadata. Stamp 20261122e.

- **Cloudflare dashboard settings (2026-11-22, not versioned in the repo):** `www.travelnow.info` answered 522 and
  `http://` was not redirected. Added a Redirect Rule "Redirect from WWW to root [Template]" (`https://www.*` to
  `https://${1}`, 301; path and query kept) and switched SSL/TLS, Edge Certificates, "Always Use HTTPS" on. Checked:
  `http://www.travelnow.info/x` goes https://www then https://travelnow.info (2 hops), no loops. The `www` CNAME stays
  proxied. HSTS is already sent by `_headers`; the dashboard HSTS and minimum TLS were left alone.

- **Round 26 (2026-11-21: the four overdue datasets):** passport validity cross-checked with GOV.UK travel advice for
  every country (20 corrected, 57 added; Object.assign block in passport-validity-rules.js). LOI rules rewritten from
  official sources (Russia/Belarus e-visas need no invitation, Turkmenistan tourist e-visa via sponsor), notes now in TR,
  label neutral. TR Schengen checklist: unsourced price ranges removed. Nomad visas: Georgia, Seychelles, Dubai removed
  (dead official pages), Croatia 18 months; the other 31 programmes still unverified (audit WARN stays).
  Gotcha: the GOV.UK content API (/api/content/foreign-travel-advice/<slug>) is the fastest official cross-check.
- **Round 26 (2026-11-21: Google Ads, stopped before spend):** account 646-445-2494 (owner's second Google
  account) got through business info and a GA4 link (metrics only; GA audiences and YouTube off). Stopped at the
  account settings step before picking a currency. Google's sign-up "credit" only arrives after a minimum spend and
  cannot cover that spend, so it is not free; the owner does not want to spend, so nothing was created or charged.
  Keyword and ad-text plan kept in `docs/ads/google-ads-plan.md` in case paid search is wanted later.
- **Round 25 (2026-11-21: stale data sweep):** CBI rewritten from official pages where readable (Caribbean $200K+ floors,
  Malta closed after CJEU C-181/23, Spain BOE fix, Greece 2024 tiers, Cambodia, Nauru added); report-only rows carry
  `sourceType: "report"` and show "Source (report)". CBI visa-free column now reads open-data/passport-ranking.csv.
  China transit 240h/57 countries (NIA), Singapore VFTF list (ICA), NZ validity 3 months, nomad fixes (ID E33G, PH SRRV
  removed, JP income per month, dead links). audit-data.js tracks review dates of hand-curated datasets (4 WARN now).
  Gotcha: most immigration sites 403 bots; sub-agents could not read them, use the browser pane next time.
- **Round 24 (2026-11-21: safety map provinces on the world view):** warned admin-1 regions are painted on the
  globe without a click. `tools/build-admin1-world.js` merges all `data/admin1/<ISO2>.json` into one coarse
  `data/admin1/world.json` (~180 KB gz, one object per country, dissolved by id); the page fetches it after first
  paint and draws only provinces whose level differs from the country's (~190 paths). Rebuild it only after
  `build-admin1.js`. Gotchas: mapshaper `-clean` dropped Luxor (overlap) and `-filter-islands` above 10 km² dropped
  Ceuta; some source ids repeat (duplicate React keys) until dissolved. requestIdleCallback needs a timeout or it
  never fires in a background tab.

- **Round 23 (2026-11-21: Thailand official lists):** `applyThailandList` in visa-overrides.js sets TH from the Thai
  MFA PDFs (30-day list of 60, 15-day SC/MU, bilateral 14/30/90, VoA AZ/BY/RS). Passports on no list: easier scraped
  status becomes vr, ev/vr kept. Removed the 60→30 cap. Audit check "thailand matches the MFA lists". Gotcha: the
  thaievisa.go.th API was down (Cloudflare 502); the MFA PDFs at image.mfa.go.th download fine with curl + pdftotext.
- **Round 22 (2026-11-21: accuracy audit against official sources):**
  ETIAS was shown as launched (launchDate 2026-10-01, map card "ETIAS now required", €7): official site says not in
  operation, no date, €20, 30 countries incl. Cyprus. launchDate is now null; pages, card (6 languages), dest pages fixed.
  ETIAS nationality list = Schengen Annex II (was missing UA PW WS TO VE, had VU). `applySchengenCommonList` enforces
  Annex II for all 29 states (KW→LI, SB→RO fixed; NR left: footnote 11). ESTA fee $40.62. Scraped Wikipedia
  conditions (358 rows, e.g. MA→CA "vf 3650 days") no longer shown; manual rows only when they beat the map status.
  Fees hidden unless `verified` (several were wrong). Thailand: 60-day scheme ended 15 Sep 2026, days capped at 30 +
  card note; per-country list still to verify (the thaievisa.go.th API call was refused by the permission system).
  Turkey (MFA) and Japan (MOFA) checked: no errors. `tools/audit-data.js` runs daily, opens a "data-audit" issue.

- **Round 21 (2026-11-21: privacy hardening, national waivers, RSS feeds):**
  AdSense: inline snippet before every loader asks for non-personalised ads when the device time zone is Istanbul or
  the page is Turkish (Google's consent message covers only EU/EEA, UK, CH). Privacy EN + TR updated.
  `.assetsignore` now keeps backend/, scripts/, tools/, components/, .github/, firebase/firestore/wrangler files off
  the site. Dead `functions/` (Pages Functions + Stripe) removed: on Workers static assets every /api/* was 404.
  Detail card: diplomatic/service visa-free in a Schengen state notes it is a national derogation (Art. 6,
  Reg. 2018/1806; notice 2023/C 340/09). `tools/team-log.js` at session start summarises the other editor's commits.
  A5 done: `/passport/<cc>/feed.xml` (EN + TR) from changelog, only entries the map still shows (D9 opened).
  Gotcha: the app resets `atlas.variant` to ordinary on load, so UI tests must press the passport-type button.
  D9 done: computeChangelog uses the passport default for unlisted destinations; `reconcile()` drops broken chains
  after every scrape (322 → 310). UK visa nationals (official list) floored to vr for GB: IN/UA/MD/AL/LK/BD read ETA.
  Same bug for the other ETA destinations: `ETA_ELIGIBLE` holds the official US (DHS VWP), CA (IRCC eTA), AU (ETA 601 +
  eVisitor 651) and NZ (visa waiver) lists; others fall back to vr (US, CA) or ev (AU, NZ online visitor visa).
  Fixed 62 AU, 9 NZ, TL→US, AL→CA. Home Affairs and INZ pages block curl: read them in the browser pane.
  Gotcha: `apply-chrome.js` once hung for 8 min inside a long `&&` chain; alone it takes 20 s. Run steps one by one.

- **Round 20 (2026-11-19/20: Turkish data tables, Singapore transit fix):**
  /tr/ nomad, CBI, shortcuts, passport-validity and tr-schengen checklist pages now render their tables in Turkish.
  Inline scripts read `<html data-page-lang="tr">` (build-tr skips script content); `window.countryName` falls back
  to it. Free text in `data/digital-nomad-visas-tr.js` and `data/citizenship-by-investment-tr.js`, keyed by the
  exact English value, so a changed English fact shows English, never a stale Turkish one. Programme names stay English.
  Singapore VFTF row (Indian passports): `days` was 96 (hours read as days), now 4; visa list matched to ICA's VFTF
  page (US, GB, AU, CA, JP, NZ, DE, CH; Korea and Schengen dropped). /transit-visa/ is a 301 to /transit-map/.
  Gotcha: these commits only went live after Ipek's deploy fix (ec883fb57), Workers Builds failed from 20defbb87 on.

- **Round 19 (2026-11-19 night: quiet redesign, "no AI look"):**
  Owner: the site looked AI-made. Design now follows Apple HIG notes (dickwu/apple-design-skill, emilkowalski/skills).
  Tokens: system font stack (SF Pro / Segoe UI Variable), `--font-mono` now aliases the sans face (`--font-code` for
  code), neutral surfaces, no guilloche, radius 8/12, no letter-spaced capitals, nothing under 12px.
  Removed: numbered captions (01 Yön), § counters, guide list numbers, MRZ lines and the trilingual passport label,
  coloured side stripes (now tinted surfaces), footer disclaimer and author line, panel byline.
  Copy sweep: no "·" separators in visible text (titles kept), dated source lines are full sentences.
  Static masthead is translucent (blur 20px). Stamps 20261119d. OG cards (TEMPLATE 5, HOME 3, all 400 re-rendered)
  and Instagram cards follow the same style: no frame, MRZ, stamp, page counter or colour stripe. The 4 queued posts
  were re-rendered, so they are unapproved again until the owner looks at the new images.
  Subpage pass: status stamps are flat pills, no dotted leaders, stat cards use a tone dot, pill buttons, 404 badge flat,
  transit/itinerary pickers lost the trilingual label, alerts step numbers hidden, sentence case everywhere (EN+TR),
  /visa/ checker card no longer inherits `.chk` chip styles, nav "More" fit now counts the list gap.
  Audit script idea: puppeteer pass that flags uppercase, tracking, <12px, mono, side stripes, rotation, "·".

- **Round 18 (2026-11-19 evening: iVisa live, IG approvals, two-editor rules):**
  iVisa accepted us. Partner link `https://www.ivisa.com/?utm_source=travelnow` (from the approval email) is in
  `data/affiliates.js`: SPA panel for ev/voa/vr destinations (labels now localised) and a sponsored box on every
  `/visa/<cc>/` page where some passports need a visa. Both fire GA4 `affiliate_click`. Privacy EN+TR updated.
  iVisa pays monthly on the 15th, $50 minimum; commission rate is not in their PDF, ask the owner.
  Owner approved the 4 queued IG posts. Roadmap claim tags `[üzerinde: ad, tarih]` (ONBOARDING, AUTOPILOT).
  Instagram skills (Jakeschincariol/instagram-agent-skill, MIT) reviewed: no network code, publishes nothing.
  Installed 5 (ig-caption, ig-audit, ig-plan, ig-profile, ig-carousel) in the main checkout's gitignored
  `.claude/skills/`; dropped reel/dm/comment/reply/story/viral/repurpose (creator-style hooks clash with house style).
  CLAUDE.md writing rules win over the skills' style advice.

- **Round 17 (2026-11-19 afternoon: iVisa, Instagram kit, Schengen D3):**
  iVisa reply redrafted as a Gmail reply with two real GA4 screenshots attached (Chrome, GA account is authuser=1).
  `scripts/social-cards.js`: Instagram carousels (1080x1350, EN+TR, caption.txt) to `social/out/` (gitignored).
  Schengen calculator: 'when can I go back' card, shareable #trips= link (not saved until edited), EES section
  sourced from travel-europe.europa.eu. nextAvailableDate now checks every day of the stay, not only the exit day.
  Gotcha: travel-europe.europa.eu is JS-rendered; WebFetch gets an empty page, read it in Chrome.
  Instagram link in every footer + Organization JSON-LD (sameAs) on both homepages; stamps 20261119c.
  Instagram pipeline: social-queue.js fills social/queue/ (JPEG, TR images, TR+EN caption, unapproved);
  ig-publish.js + .github/workflows/instagram.yml post approved, due items daily 10:00 Istanbul once IG_TOKEN exists.
- **Round 16 (2026-11-17 to 19: autopilot, roadmap, search intent fix):**
  - Weekly autopilot (`docs/AUTOPILOT.md`, scheduled tasks Mon + Thu, worktree `.claude/worktrees/autopilot`).
    Feature inventory + owner's product principles in `docs/ROADMAP.md`; editor onboarding `docs/ONBOARDING.md`.
  - Search Console: 13k impr/90d for "<country> visa requirements" hit outbound passport pages, 0 clicks.
    Added `/visa/<cc>/` destination pages (EN+TR), retitled passport pages to "visa-free countries",
    monthly `/reports/`, `/open-data/` (CC BY-SA 4.0), country-card "Recent changes", advisory snapshots.
    Analysis: `docs/GROWTH-ANALYSIS.md`; rerun `node tools/gsc-deep.js` from the autopilot worktree.
  - Data: Maldives showed eVisa for 140 passports (IMUGA form); scraper read "Free visa on arrival" as eVisa.
    Fixed in `backend/scraper.js` (changelog skips ev→voa until 2026-11-27) + `DECLARATION_NOT_EVISA`.
  - Gotchas: `tr()` must fill placeholders in fallbacks (stale cached i18n.js showed "{who}"); bump `?v=` for
    every changed data file. Subagents stopping their own server can kill the preview server on 8000.
    The walk's "appendChild" error is AdSense's script on in-place translated pages, not ours.

- **Round 15 (2026-10-06: pre-launch hardening from two owner checklists):**
  - Google Fonts self-hosted: `assets/fonts.css` + `assets/fonts/*.woff2` (latin, latin-ext, arabic; regenerate with
    `node tools/selfhost-fonts.js`). No page contacts fonts.googleapis.com any more (GDPR IP-transfer risk). The app
    bundler (`app/build-www.js`) finds no Google link now and uses the copied `assets/fonts.css`. Stamp `20261006a`.
  - `llms.txt` added. Account page and `/terms/` state the 16+ rule (matches privacy section 10; no TR twin of terms).
  - `node tools/audit-pages.js`: static audit of all pages (title, canonical, h1, alt, broken links, Google fonts).
    Result: 0 errors; 10 warnings (og:image missing on 5 plain pages and twins, 404 description).
  - Checked and not applicable: session replay (none), marketing email (none), subscriptions (none), user uploads/DMCA (none).
  - Still third-party at runtime: unpkg (d3, react, topojson), jsDelivr (flag font), GA4, AdSense. See TODO.

- **Round 14 (2026-09-25/26: alerts on the web, honest privacy page, four-language review, fluid sheet, Android CI):**
  - Alerts = account + notifications. `/alerts/` picks passport + ≤20 watched countries (synced keys) and turns on
    FCM web push (`assets/push-web.js`, `/firebase-messaging-sw.js`, default VAPID key); devices `platform:"web"`,
    dispatcher adds `webpush.fcmOptions.link`. Shared texts `assets/push-text.js` (app-native uses them too).
  - Privacy rewritten short and true (12 sections, GDPR/UK/KVKK/California) + `/tr/privacy/` (formal "siz"). Matomo
    removed; GA4 consent mode denied by region (EU/EEA, GB, CH, TR) so no cookies there. Legal pages use `.wrap.legal`.
  - es/de/fr/ar: 4 sonnet "native" reviews (176 fixes) + fill of every static dictionary entry (689). French = "tu".
  - Mobile sheet: 1:1 drag, rubber band, velocity projection (0.998), spring with velocity handoff, catchable.
  - Firebase: service account key in `.secrets/` (ignored); APIs analyticsdata/searchconsole enabled; the SA is GA4 Viewer
    + GSC Full user → `tools/analytics-report.js`. Sitemap submitted to the domain property; indexing requested
    for /tr/, /guides/, /safety-map/, /guides/how-we-count/. Debug keystore shared + SHA registered; `android.yml`.
  - Writing rule (no em dashes, no AI phrasing) in CLAUDE.md; `tools/lint-copy.js`; site-wide dash sweep by 2 agents.
- **Round 13 (2026-09-24 — Firebase sign-in, the mobile app, every passport's types, push):**
  - Pushed the 9 design commits (merged 3 daily-refresh commits; generated pages regenerated, not hand-merged).
    Schengen guide: BG/RO are full members (air/sea Mar 2024, land 1 Jan 2025), CY is not yet — when the Council
    admits Cyprus update `_SCHENGEN_AREA` (`data/visa-overrides.js`), the guide, `tr-strings/guide-schengen.js`.
  - **Accounts:** Google, email + password (+reset), phone (SMS code, invisible reCAPTCHA), emailed link;
    native Google/phone through `@capacitor-firebase/authentication` (`skipNativeAuth`, then `signInWithCredential`);
    `users/{uid}/devices/{token}` push tokens (rules allow platform/lang/tz/updatedAt + the job's `sent`/`lastPush`);
    `firebase.json` + `.firebaserc` (project `travelnow-a0cf3`) deploy providers and rules. **Not live:** the CLI is
    not logged in (owner must run `firebase login`), no apps registered, phone auth needs the console switch.
    Firebase plugin installed (`firebase@firebase`, skills in `~/.claude/plugins/marketplaces/firebase`).
  - **Passport types for all:** `backend/fetch-variants.js` rewritten. Sources: destination pages ("Visa policy of X",
    D/O/S/Sp legend, footnote numbers via legend, `*` = VoA only if legend says so, EU/GCC/ASEAN group entries,
    "any country (except …)"), the Schengen page's per-state lists (`parseSchengen`; member states *redirect* to that
    page — a title check skips any other redirect), passport pages (parentheticals, type tables) and the old
    consolidated-list anchor (CN 142, RU 124, ID 113 ⊇ before). D → `diplomatik`, O/S/Sp/C/PA → `hizmet`; qualified
    entries ("(biometric only)") are dropped. 200 passports get both; the picker shows one only when it opens ≥5
    destinations the ordinary map lacks (`_VARIANT_MIN_GAIN`, lazy). TR (hand-curated) and GB classes untouched.
  - **App (`app/`):** Capacitor 8, iOS (SPM) + Android generated, `build-www.js` bundles the pages offline (vendored
    React/D3/fonts, no AdSense/analytics, `/dir/` → `/dir/index.html` because Capacitor answers extension-less paths
    with the root page), `assets/app-native.js` (tab bar, offline strip, push on demand, consented AdMob banner on
    Planner/Schengen only, test IDs). Never run on a device. See `MOBILE-SETUP.md`.
  - **Push:** `backend/dispatch-push.js` (visa change for own passport, safety level change for watched/planned
    countries; ≤1/device/day, quiet 21–08 local, sent-once ledger); runs in the daily job when the secret exists.
  - **Safety map:** Canada area lists (per-country pages), Turkish Foreign Ministry announcements (dated, no level),
    region notes no stricter than the country level dropped (376 → 236).
  - **Transit map:** connection check by IATA codes (`data/airports.js`, weekly refresh) + `transitLeg()`.
  - Share cards re-rendered (400). Privacy page extended for phone/push/AdMob (owner should review).
  - **Firebase went live (same evening):** CLI login done by the owner; Web/iOS/Android apps registered, configs
    written (plist/json committed), `deploy --only auth` enabled Google + email/password (email-link and phone have no
    CLI switch: email-link UI removed, phone waits for the console), Firestore `(default)` in **eur3** (the first
    deploy created it in nam5 by default — deleted while empty and recreated; `firebase.json` now pins the location),
    rules deployed, authorized domains added through firebase-tools' own `gcp/auth` helper (needs `setActiveAccount`
    first; `deploy --only auth` ignores `authorizedDomains`). Verified on localhost against the real project:
    sign-up, sync round trip, wrong password, delete. Not testable headless: Google popup, reCAPTCHA/SMS (added a 90 s
    give-up so the form never hangs). Accounts are now ON for every visitor (config no longer null).
  - Workflow: `tr/passport/` was never staged by the cron — fixed. `CLAUDE.md` + a short `TODO.md` now start sessions.
- **Round 12 (2026-09-20/21 — the design-review items, Turkish mirror):**
  - **One headline number.** The panel, pass card, compare strip, passport pages
    and the rank all lead with `mobilityScore` = destinations you can enter
    *without a visa application* (TR 87, rank #93); `accessScore` (eVisa counted,
    138) is the small secondary line. Rank sorts by mobility, then access.
  - **Colour-blind safe statuses.** `--vf` / `--vr` re-picked so visa-free and
    visa-required differ in luminance, and the three greens/oranges that collapsed
    under deuteranopia carry SVG textures (eta = diagonal lines, ev = dots,
    vr = hatch) on the globe and the legend swatches. Checked with a Machado
    simulation sheet before/after.
  - **Mobile.** Country card title pins under the sheet handle
    (`.entry-top` sticky), tapping a country raises the sheet to 48%
    (`window.atlasSheet.ensure`), legend is one scrollable row, zoom buttons are
    hidden on touch. 18 empty `<ins data-ad-slot="">` removed from 9 pages.
  - **Passport pages redesigned** (`scripts/generate-seo.js`, `assets/site.css`):
    bio-data card with the MRZ (`data/mrz.js`, shared with the panel — Türkiye
    prints `TURKIYE`), dotted ledger instead of five stat boxes, status groups,
    sticky "open on the map" bar linking to `/?p=ISO` (the SPA now reads `?p=`).
  - **Turkish mirror.** Search engines can't see the client-side translation, so
    every page in `TR_PAGES` (`assets/site-nav.js` — one list for browser + Node)
    has a real Turkish twin at `/tr/<path>` with `<html lang="tr">`, hreflang
    both ways and a Turkish title/description: the 200 passport pages
    (generated by `generate-seo.js`, `LOC.en/LOC.tr`), the visa map (`/tr/`, the
    SPA shell with a hand-written crawlable fallback in
    `scripts/tr-home-fallback.js`) and 17 hand-written pages built by
    **`scripts/build-tr.js`**. Its text comes from `scripts/tr-strings/*.js`
    (one entry per paragraph, keyed by a hash of the English source — change the
    English and the page fails the build until re-translated) and then from the
    browser dictionary `data/static-i18n.js` run in jsdom. Anything still English
    fails the build. `scripts/tr-meta.js` holds the Turkish titles/descriptions.
    Privacy and Terms are deliberately English-only (legal text). Language
    routing: a head script sends a reader whose stored choice is Turkish from an
    English page to its twin; landing on a twin stores `atlas.lang=tr`; the
    language select (`assets/site-chrome.js`, SPA `setLang`) navigates between
    the twins and keeps `?p=`/hash. es/de/fr/ar still translate the English page
    in place. `sitemap.xml` lists both with `xhtml:link` alternates — and its
    namespace typo (`sitemap.org`) is fixed.
  - **Keep the twins fresh:** after editing a hand-written page run
    `node scripts/apply-chrome.js && node scripts/build-tr.js && node scripts/generate-seo.js`
    (`node scripts/build-tr.js --todo <page>` lists the English still to translate;
    `--check` exits 1 when a twin is stale). `tools/` gained `jsdom`.
  - **The globe feels alive** (`components/globe.jsx`): a released drag keeps
    gliding (friction, velocity from the last 120 ms), the idle spin starts after
    2.5 s (was 60 s) and eases in/out, a press that moved > 6 px is a drag and never
    selects, the verdict stamp presses onto the card (`stamp-press`). Time-based
    with a capped step; holds still while a country is focused/hovered, in a hidden
    tab and under `prefers-reduced-motion`.
  - **Per-passport social cards** (`scripts/og-cards.js`, `assets/og/<iso>-<lang>.png`,
    400 files, ~25 KB each): flag + name, headline number, rank stamp, MRZ and the
    status bar, drawn by headless Chrome from the site's own tokens and fonts, then
    palette-squeezed by `scripts/quantize-og.py`. Passport pages point `og:image` at
    their own card (generic image if missing). Cards show the *month*, and are only
    re-rendered when their numbers change (`assets/og/manifest.json`): re-run
    `node scripts/og-cards.js` after a batch of visa-data changes — the daily job
    does not. Needs local Chrome + Python/Pillow; `tools/` gained `puppeteer-core`.
  - **Type scale.** ~33 pixel sizes and 10 letter-spacings collapsed into tokens
    (`--fs-2xs … --fs-5xl`, `--ls-tight/caps/label/wide`, `--measure: 66ch` in
    `tokens.css`; 214 + 32 declarations rewritten by rule, every value moves <= 4 px).
    Running text stops at 66 characters; long-form guide paragraphs are 17 px.
    `html[lang="ar"]` zeroes the tracking tokens.
  - **Accessibility.** Contrast: `--ink-3` darkened to >= 4.5:1 on every paper tone,
    `--ink-4` no longer used for text, foil as text is `--foil-ink` (5.6:1; plain
    `--foil` is decoration). Touch: 44 px targets on `(pointer: coarse)` (header
    controls grow a hit area instead of a box). Skip link on every page (SPA: to the
    panel; static: injected by `site-chrome.js`, translated by `static-i18n.js`);
    the mobile sheet handle is a labelled focusable button (arrows/Home/End/Enter);
    live regions on the score, the country verdict and every calculator result.
    Not yet done: a real screen-reader pass (VoiceOver/TalkBack).
  - **Arabic (RTL) and the other beta languages.** Layout: every physical
    `left/right` in `site.css`/`app-shell.css`/`chrome.css` (and the few in JSX)
    became a logical property (`margin-inline-start`, `border-inline-start`,
    `text-align: start`, `inset-inline-*`), so `dir="rtl"` mirrors the panel, the
    callouts and the lists; identical in LTR. MRZ and codes are `direction: ltr`.
    Type: `html[lang="ar"]` puts IBM Plex Sans Arabic behind Sofia Sans (font link
    in `partials.js` + the SPA shells) and zeroes the tracking. English text left
    inside an Arabic static page gets its own direction (`static-i18n.js`
    `fixMixedDirection`, cleared on leaving Arabic) instead of a full stop on the
    wrong end. Text: es/de/fr/ar were missing ~175 of the 366 SPA keys (safety map,
    planner, transit map, change feed…): all filled (`data/i18n.js`, placeholders
    checked), tail-country names fall back to `Intl.DisplayNames`. es/de/fr/ar are
    labelled "(beta)" in every language select (`LANGS` in `i18n.js`/`partials.js`).
    Still English in those languages: passport-variant labels
    (`data/passport-variants.js`), long static-page prose beyond the dictionary.
  - **Brand.** The globe-on-a-cover mark (the category's most copied symbol) is
    replaced by a passport page opening its MRZ: "P<" over a dotted filler line
    (`BRAND_MARK` in `partials.js`, `BrandMark` in `chrome.jsx`, the SPA loading
    marks). The favicon is the same P< as a navy tile with a gold chevron;
    `node scripts/make-icons.js` draws `favicon.svg/png`, `apple-touch-icon.png`
    (180, full-bleed) and `icon-512.png` (for the app). `scripts/make-og.py` (which
    would have overwritten them) is gone; the generic social image `assets/og.png` and
    `assets/og/home-tr.png` now come from `og-cards.js` (home card, versioned
    separately). ".info" stays visible on phones (hidden only below 370 px).
  - **Planner.** The departure date moved from step 3 to step 2 and says what a date
    buys; `applyPlan()` (apply-by = processing + 7 days) is computed once and feeds both
    the date row — which now shows a red "not enough time at normal speed" note naming
    the stops whose deadline has passed — and the reminders list.
  - **Dates and labels.** ISO dates in prose became "21 September 2026" / "21 Eylül
    2026" (`fmtDate` in `generate-seo.js`, the "Last reviewed" lines on 7 static pages);
    the truncated Turkish nav/status labels ("Schengen hesap.", "Vize gerek.") are full
    words. Mixed-currency fee strings in `visa-fees.js` stay as curated.
  - **Menu and guide index.** The twelve equal masthead links are four groups
    (`g` in `assets/site-nav.js`: maps + planner | Passports, Guides | Schengen,
    ETIAS | nomad, second passport, alerts, about); the first link of a group gets
    `mh-grp-start` — a divider in the bar (drawn on the item's own box so the
    priority+ measurement counts it), a rule in the More menu and the phone sheet.
    `/guides/` is a numbered table of contents in three groups with reading times
    instead of five identical cards.
  - **Gotcha (caught before push):** all compiled JSX shares one global scope, so
    a top-level `function mrzLines` in `panel.jsx` replaced `window.mrzLines`
    (from `data/mrz.js`) and recursed forever. Call shared helpers through
    `window.` and rebuild `build/*.js` (`cd tools && node build.js`) before
    testing the SPA.
- Rounds 11 and older (safety map v2, persona reviews, AdSense rejection fixes, data audits, Reddit rounds):
  see `docs/STATE-archive.md`.
---

## Key files
- `index.html` — SPA shell + crawlable static content + script loads. The
  `/build/*.js?v=<hash>` tags are rewritten by `tools/build.js`; data/CSS files
  still use the manual `?v=YYYYMMDDx` (`ASSET_VERSION` in `scripts/partials.js`).
- `tools/build.js` — compiles `app.jsx` + `components/*.jsx` → `build/*.js`.
  `.github/workflows/build.yml` re-runs it on pushes that touch JSX.
- `assets/account*.js`, `account/index.html`, `firestore.rules`, `ACCOUNT-SETUP.md` — accounts.
- `TODO.md` — open work only (Round 12). `tools/build-admin1.js` → `data/admin1/`.
- `components/safety-map.jsx`, `backend/fetch-advisories.js`, `data/travel-advisories.js` — safety map.
- `assets/tokens.css` / `chrome.css` / `app-shell.css` / `site.css` — the design
  system (see Round 9). `assets/site-nav.js` — the one nav list (browser + Node).
- `components/chrome.jsx` — shared masthead, ViewToggle/ThemeToggle/LangSelect,
  theme store, MobileSheetHandle, Caption/Swatch/Dot. Load BEFORE globe.jsx.
- `scripts/partials.js` + `scripts/apply-chrome.js` — static-page head/masthead/footer.
- `app.jsx` — App root, IntroDialog ("?" only), MapKey, time-zone passport guess.
- `components/panel.jsx` — side panel (passport data page + MRZ, ledger,
  DetailCard entry stamp) + all widgets + ForYouSection +
  Changelog/News/Watchlist/Pulse/Digest, FilterList, TransitVisaHint, SchengenHelp.
- `components/globe.jsx` — D3 globe; optional decoupling props `fillResolver`,
  `hoverRenderer`, `arcs`, `stopMarkers` (used by transit-map + itinerary).
- `components/transit-map.jsx`, `components/itinerary-app.jsx` — the two SPA pages.
- `data/i18n.js` (SPA dict), `data/static-i18n.js` (static-page engine + dict).
- `data/visa-overrides.js` — hand-curated layer consulted by `resolveStatus`
  before scraped data; survives the daily re-scrape; loaded after passports.js in
  every SPA page. Holds: `STATUS_OVERRIDES[pass][dest]` (Cuba e-visa ineligibility,
  Canada→Korea K-ETA waiver), the `isFreedomOfMovement` rule (EEA + UK–Ireland
  CTA), and `ENTRY_CAVEATS` + `entryCaveat()` (land-vs-air / time-limited notes
  shown as a ⚠️ line in the detail card). **This is where most future hand
  corrections should go** — it never gets clobbered by the cron.
- `data/passport-variants.js` — variant framework. Two variant modes now:
  **overlay** (diplomatic/service — only ADD access, fall back to ordinary) and
  **`mode:"full"`** (British nationality classes — a COMPLETE map with its own
  `default`; unlisted dest uses the class default, never the strong ordinary map).
  Merges `PASSPORT_VARIANTS_DATA` (diplomatic) + `PASSPORT_VARIANTS_GB` (BOTC/BOC).
- `data/passport-variants-gb.js` — **AUTO-GENERATED** sourced BOTC/BOC maps
  (`window.PASSPORT_VARIANTS_GB`). Regenerate: `node backend/fetch-british-classes.js`.
- `data/*.js` — countries, passports (scraper-generated), transit-visa-rules +
  -data, passport-variants + -data, visa-news, destination-tips, etias-rules, etc.
- `backend/scraper.js` — daily visa data. Now also **exported as a module**
  (guarded `main()` behind `require.main`) + a `titleOverride` param on
  `scrapePassport`, so helpers can reuse it. The `ban` classifier intentionally
  does NOT match `"travel banned"` (origin advisory, not a destination refusal).
- `backend/fetch-british-classes.js` — scrapes the BOTC/BOC Wikipedia tables →
  `data/passport-variants-gb.js`. Refuses <50-row parses (never thin data).
- `backend/` — `fetch-news.js`, `fetch-transit.js`, `fetch-variants.js`,
  dispatch-*. Wired in `.github/workflows/daily-refresh.yml`.
- `scripts/generate-seo.js` — builds `/passport/<iso>/` pages + sitemap.

## Quirks / gotchas
- **JSX is precompiled.** Edit `.jsx`, then `cd tools && npm ci && node build.js`
  (or let the "Build JSX" Action do it after push). Output mirrors the old
  in-browser Babel: ES5, and every file is a classic script in ONE global scope —
  a top-level `const foo` becomes `window.foo`. Never reuse a name a data file
  sets on `window` (a `const feeText` helper once overwrote `window.feeText` →
  infinite recursion → blank page).
- The browser pane's time zone is Europe/Berlin, so a fresh visit guesses 🇩🇪.
- **Preview tool aggressively caches no-query data files** (`data/*.js`), so the
  in-browser preview often shows stale i18n/data. Always confirm against the
  SERVED file (`fetch(... ?bust=)`); production is fine (no-cache meta + Cloudflare).
- The daily cron rewrites passports.js / changelog.js / visa-news.js /
  transit-visa-data.js / passport-variants-data.js / sitemap and commits as
  `atlas-bot`. It also re-adds dated sitemap lastmods.
- `node -c` can't lint `.jsx` (Babel-transformed in browser) — verify JSX via
  the preview instead.
- Commit/push pattern (Windows): `git -c user.email=atlas-bot@local -c
  user.name=atlas-bot commit -m "…"` then `git pull --rebase origin main && git push`.

---