# Rule watch: catching visa rule changes the same day

## Why it exists (two misses)

- Montenegro → Türkiye was suspended in the Official Gazette on 27 Nov 2026; Wikipedia still said
  visa-free a day later.
- Jordan ↔ Azerbaijan (signed 8 Jul 2026, in force 22 Nov 2026) reached the site on 29 Nov 19:58 UTC,
  7.8 days late. Timeline: Azerbaijani and Russian news on 22 Nov, seven Arabic sites on 24 Nov,
  nothing in English Google News, the embassy posted only on social media, Wikipedia's Jordan page
  was edited on 29 Nov 10:56 UTC, and our refresh (scheduled 11:41, started by GitHub at 19:33)
  published it nine hours after that edit. The pair had been listed in Wikipedia's "Future changes"
  table for five months.

Lessons: Wikipedia lags by days; English news can miss a change entirely; official websites are not
always updated; GitHub starts scheduled jobs hours late and skips some.

## What runs

| Job | When | What it does |
|---|---|---|
| `fast-refresh.yml` → `backend/wiki-watch.js` | hourly | Asks Wikipedia for the newest revision of every passport page; re-reads only the edited ones (`scraper.js --only`) and publishes if the table changed. Wikipedia edit → site: about 1-2 h. |
| `rule-watch.yml` → `backend/watch-sources.js` | every 2 h | Official pages (Türkiye MFA, UK lists), Türkiye's Official Gazette, general news searches in EN, RU, AR, FR, ES, PT, TR, and **pair searches** (below). New items go to the open `rule-change` issue. Never writes data. |
| `daily-refresh.yml` | twice a day | Full scrape, `fetch-pending.js`, everything else. |
| Scheduled Claude task "Visa rule watch triage" | 08:13, 13:13, 19:13 Istanbul | Works through the open issue with this file. |

**Pair searches.** `backend/fetch-pending.js` reads the "Future changes" tables of all "Visa policy
of …" pages into `data/pending-changes.json` (signed, not yet in force). For each pair that covers
ordinary passports, `backend/pair-news.js` searches Google News in English and in the news languages of
both countries, with the country names in that language. Every pair is searched about once a day; a
pair that leaves Wikipedia's pending list is searched first for two weeks and reported in the issue.
For Jordan ↔ Azerbaijan this means English, Russian, Arabic and Azerbaijani: the change would have
shown up on 22 Nov.

## Cross-check: more than one source per answer

The base table comes from Wikipedia's passport pages. Every day it is compared with:
- **the destination's own policy page** (`backend/fetch-destination-lists.js` → `data/destination-lists.json`):
  "Visa policy of X" is kept by other editors and is usually edited first when X changes its rules;
- **government lists we apply** (Schengen Annex II, UK, US, CA, AU, NZ, JP, TH lists, Turkish MFA list);
- **government pages per destination** (`data/official-pages.json`, read by `backend/official-pages.js` into
  `data/official-lists.json`). Every page in the registry is watched for text changes every two hours; a page
  is read as a list only when its entry has `status`, `start` and `end` set after a person checked the list.

Quality gate: a destination page counts only if its parsed lists match our published answer for at
least 85% of the passports it names. On the first real run 93 of 190 pages fell below that, almost all
because the page layout misleads the parser (transit-only lists, ETA-exempt lists, regional schemes),
so they are set aside (`unreliableLists`) rather than reported as hundreds of false conflicts.

**Destination-page diff (every 2 h, in the rule watch).** Independently of the gate, the rule watch
re-reads all policy pages and compares each one with its own previous version. A passport that moves
into or out of a list ("eVisa/ETA → visa-free on the destination page") goes to the issue under
"Destination pages changed their lists", with the Wikipedia diff link and our current answer. This
is the fastest Wikipedia signal for a destination's own decision (Azerbaijan's page listed Jordan
before Jordan's passport page did). More than 15 moves on one page is reported as one "rewritten" line.

`backend/cross-check.js` gives every pair a confidence (`official`, `agree`, `single`, `conflict`) and writes
the disagreements to `data/cross-check.json`, strongest first, noting which page was edited last. The rule
watch lists the unsettled strong conflicts once a day in the issue ("Sources disagree"), oldest first, until
each is settled. Every triage run works the ten at the top. For each: read the official source, then either
fix our side (override in `data/visa-overrides.js` plus a known answer in `tools/audit-data.js`) or, if our
answer is right, add a verdict to `data/conflict-reviews.json`:
`"TR>GM>vr": { "verdict": "ours-right", "source": "<official URL>", "date": "YYYY-MM-DD" }`.
Never pick by majority alone and never mark a pair without reading an official source. If no official source
can be read, leave the pair open and say why in the issue. A pair settled this way returns to the list only if
the other source changes its answer.
Where an OFFICIAL source (a government page or the Turkish MFA list) is stricter than what we publish, the map
already shows the stricter answer with a "sources disagree" note (`backend/source-conflicts.js`); settling the
pair removes that.
To make a government page a list source: open it, find text just before and just after the list, set
`status`/`start`/`end` in the registry and run `node backend/official-pages.js --only <id> --dry-run`.

## Realistic latency

- Change already edited into Wikipedia: 1-2 hours (hourly check; GitHub may delay a run).
- Signed agreement entering into force: same day as the first news in either country's language,
  plus the time until the next triage run (at most about 6 hours during the day).
- A change nobody announced in advance and no news covers: when Wikipedia or a watched official page
  shows it. There is no way to be real-time for every pair of 200 countries; we do not claim it.

`node tools/latency-report.js` prints the measured delays; the morning email has one line from it.

## How to handle a `rule-change` issue

Order: "Signed agreements in the news" first, then "Pending-agreement list changed", then the rest.

1. For each item, find the source. Accepted:
   - the official act, ministry page or government announcement (gazette, MFA, embassy page);
   - for a pair listed in `data/pending-changes.json` (its signing is already documented with a
     reference): a **state news agency** of either country (Petra, Azertac, Anadolu, WAM, SPA, KUNA,
     TASS, Xinhua, Antara, and the like) or an official social-media post quoted by two independent
     national outlets, stating that the agreement **is in force** and from which date.
   A general news article alone is never enough. If neither can be read, leave the data alone and
   say so in the issue.
2. Decide what changes: passports, destination, new status (`vf`, `voa`, `ev`, `eta`, `vr`, `ban`),
   days, start date, which passport types. A rule that starts in the future is not applied before its
   date; note it in `TODO.md` with the date.
3. If the scraped data already shows the new status, only add timing (step 5). Otherwise apply it in
   `data/visa-overrides.js` as a `STATUS_OVERRIDES` row with a comment naming the source and date and a
   short `note`, and add the pair to "recent official rule changes" in `tools/audit-data.js`.
4. Run `node tools/audit-data.js` and the rebuild order from `CLAUDE.md`.
5. Timing: on the pair's changelog entry in `data/changelog.js` add `effective` (date in force),
   `announced` (first public report), `leadAt` (time of the issue comment that reported it) and a short
   `ref`. An override that the scraped snapshot does not show yet gets no entry:
   `reconcile()` in `backend/changelog.js` removes it and the audit fails. Keep the dates in the override comment and
   add the timing when the scrape catches up and writes the entry.
   These feed the latency report and the open dataset.
6. Commit with the source in the message, `git pull --rebase`, push. Comment on the issue with what was
   applied (commit hash) and what was dismissed and why, then close it. Close it too when nothing in it
   was a real rule change.
   A squash merge copies every branch commit message, so a "skip ci" tag on a temporary probe commit stops the
   Cloudflare deploy of the merge (#158, 1 Jan 2027). Pass your own `commit_message` when merging, and check that the
   build of the merge commit ran and was not "skipped".
7. When Wikipedia catches up and the scraped value matches, the override can stay; it is harmless.

Noise: if one watched page changes on every run without a real edit, add the pattern to
`CHROME_LINES` or tighten `htmlToLines` in `backend/watch-sources.js` rather than ignoring the issue.
A pair that keeps producing irrelevant headlines can be skipped by adding it to the triage notes in
`TODO.md`; do not drop the language.

## Tests

`node backend/test-pending.js` (Future-changes parser) · `node backend/test-watch-sources.js` ·
`node backend/test-changelog.js`.
