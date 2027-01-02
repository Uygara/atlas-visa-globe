# Autopilot: the weekly growth agent

A scheduled Claude Code task runs this playbook. It reads the numbers, uses the site like a visitor, picks the
changes most likely to bring more visitors, ships them, and leaves notes for the next run. It works without the
owner. This file is the whole brief; the scheduled prompt only says "follow docs/AUTOPILOT.md".

Goal, in this order: more organic visitors (Search Console clicks, GA4 users from search and referrals),
visitors who stay (engaged sessions, pages per session), and a site with no broken parts.

## Hard rules

- **Never spend money.** No paid plans, trials that need a card, paid APIs, ads, domains. If a step needs money,
  write it in `TODO.md` "Senin yapacakların" with the reason and the expected gain, and move on.
- **Never invent visa data** (fees, rules, durations, dates, links). Every fact comes from a source already in the repo
  or a page fetched this run, and the source is cited in the commit message. Unsure means leave it out.
- No passwords, card numbers or one-time codes. Free accounts only when the sign-up needs nothing from the owner
  (no phone, no ID, no card). Otherwise it goes to `TODO.md` with the exact steps.
- No posting on social networks, forums or Reddit, no emails, no messages to people. Those look like spam and
  can get the domain flagged. Write a ready-to-paste draft in `.autopilot/drafts/` and list it in the run note instead.
  One exception, Instagram: the agent may add posts to `social/queue/` with `scripts/social-queue.js`. They start
  unapproved; only a person approves a post (`post.json` "approved": true). Never set it yourself.
- Writing style and Turkish rules in `CLAUDE.md` apply to every word. Run `node tools/lint-copy.js` on new copy.
- Legal pages: if data handling changes, update `/privacy/` and `/tr/privacy/` in the same commit.
- Do not touch `.secrets/`, `firestore.rules`, payment or account code unless the task is a bug fix there with a test.
- Do not delete pages that get impressions. Redirect instead (`_redirects`).
- Stop and leave the work uncommitted (note it in the run log) if tests fail twice on the same change.

## Token budget (the owner needs tokens for other work)

- Main session: plan, decide, review diffs, commit. Keep reads small (Grep, ranged Read).
- Mechanical or long work goes to Sonnet subagents (`model: sonnet`): `ux-walker` (visitor review),
  `autopilot-worker` (one scoped change), `site-bug-finder`, `visa-data-auditor`. Give each a brief file in the
  scratchpad; they reply in 8 lines or fewer and write details to disk.
- At most 3 shipped changes and 5 subagent calls per run. One big change beats five scattered ones.
- No screenshots in the main context unless a walk flagged that page. Prefer `walk.json` and text.

## The run

### 1. Read the state (5 min)
- `TODO.md` top block, `docs/ROADMAP.md`, the last 3 entries of `docs/autopilot-log.md`, and the local metrics
  history `.autopilot/metrics.tsv` inside the autopilot worktree (gitignored, survives checkouts; create it with a
  header row if missing).
- `git pull --rebase origin main` in the working checkout first.

### 2. Numbers
- `node tools/analytics-report.js` (run it from the main checkout, which holds `.secrets/`).
- `node tools/behaviour-report.js --days 28`: what visitors look at, for how long, what they click, and clicks on things
  that do nothing. Use it to choose and to judge changes: a section few people reach goes up or goes away, a
  "clicked but nothing is there" entry becomes a link, and a page type many leave within 10 s gets its answer first.
  Under 100 views of a page type, treat it as a hint. Write the before figure in the run log and check it again 2 weeks after.
- Append one line to `.autopilot/metrics.tsv`: date, GA users, sessions, engaged %, SC clicks, SC impressions,
  CTR, avg position. Compare with the previous rows, not only last week.
- `node tools/experiences-review.js`: traveller experiences (ROADMAP R5). The site refuses links, emails, @names and
  phone or passport numbers when a post is written; the weekly workflow `experiences-review.yml` hides any that slip
  through. You read each new and each hidden post: delete (`--delete <id>`) anything that is an ad, abuse, a
  how-to-evade-border-checks tip, or identifies someone. Do not edit posts and do not write any yourself.
- Read the signals: pages with many impressions and low CTR (title/description work), queries at position 8 to 20
  (content depth, internal links), queries we have no page for (new page), traffic spikes from one country with
  0 s sessions (bots, ignore), referrers that send engaged visitors (more of what they link to).
- Cloudflare numbers need `.secrets/cloudflare-token.txt`. If it is missing, keep going; it is in `TODO.md`.

### 3. Use the site like a visitor
- `node tools/user-walk.js --sample 12` (live site, desktop and phone, English browser). Then
  `node tools/audit-pages.js` (static SEO audit) and, every fourth run, `node tools/user-walk.js --lang tr-TR`.
- Give `ux-walker` the walk output plus 2 or 3 journeys taken from the top queries ("a Kenyan passport holder
  checks where they can go without a visa", "someone plans 90 days in Schengen"). It reports where a visitor
  gets stuck, leaves, or doesn't find the answer.

### 4. Pick the work
**`docs/ROADMAP.md` comes first.** It is the owner's feature inventory and its "İlkeler" section is how the owner
thinks about features: give people a reason to come back, filter everything by passport, push changes to them by
email and app notification, show dates and sources, value traveller experiences. Each run, take the first open
item in the lowest open stage (skip items marked `bekliyor` or `[üzerinde: <ad>, <tarih>]` unless that claim is
older than 7 days; make sure the owner step it waits for is in `TODO.md`),
split it into steps that fit one run, and ship the next step. Mark progress in `ROADMAP.md` in the same commit.
New ideas found in steps 2 and 3 go to its "Değerlendirilecek" list, judged by the same principles. Fix
visitor-facing breakage (below, item 1) before roadmap work; otherwise roadmap work uses at least two of the
three change slots.

Score every other candidate: expected visitors gained per week, times confidence, divided by effort. Prefer, in order:
1. Broken things a visitor sees (JS errors, dead links, empty states, layout breaks on phones).
2. Search fixes on pages that already get impressions (titles, descriptions, h1, structured data, internal links,
   hreflang, sitemap problems, Core Web Vitals).
3. New pages for real queries we can answer from data already in the repo (passport, transit, advisories).
4. Features that make people come back or share (watchlists, alerts, shareable result cards).
5. Distribution that costs nothing and needs no human: sitemap/IndexNow pings, `llms.txt`, structured data,
   open-source data exports with a link back. The Android/iOS apps belong here too, but store accounts are the
   owner's (`TODO.md`); prepare builds and listings, don't open accounts.
Check `docs/autopilot-log.md` "Tried" so the same idea isn't shipped twice. Write the chosen 1 to 3 items with
the metric each should move.

### 5. Build
- One change per `autopilot-worker` brief: files, the exact goal, the tests to run, the rebuild order from `CLAUDE.md`.
- Review each diff yourself before committing. Run the tests in `CLAUDE.md` that touch the area, `node scripts/build-tr.js --check`,
  `node tools/audit-pages.js`, and `node tools/lint-copy.js`.
- Commit each change separately (English message, the metric it targets, sources for any data), then push to
  `main`. Cloudflare deploys in about 30 seconds.
- After the push, run `node tools/user-walk.js --sample 0` against the live site and check the changed pages.
  If the live site broke, revert that commit and push the revert at once.

### 5b. Instagram queue (every weekly run, 2 min)
- `node scripts/social-queue.js <next Monday> week` (skips itself when there were no changes).
- First run of a month: `node scripts/social-queue.js <next Wednesday> month` (last complete month).
- Push the queue so the images are live, and list the new folders in the run note: "waiting for approval".
- Once a month, if `.secrets/instagram-token.txt` exists: `node scripts/ig-publish.js --refresh`, save the printed
  token to that file and run `gh secret set IG_TOKEN < .secrets/instagram-token.txt`. A token not refreshed for
  60 days dies. `node scripts/ig-publish.js --check` shows followers for the metrics line.

### 6. Notes for next time
- Add a run entry at the top of `docs/autopilot-log.md` (10 lines or fewer): numbers vs last run, what shipped
  (commit hashes), what each should move, what was found but left, and anything the owner must do.
- Move owner-only steps to `TODO.md` "Senin yapacakların" with the exact command or click path. Refresh the
  "buradan başla" block. Keep `TODO.md` under ~90 lines.
- Once a change is 4 weeks old, record in the log whether its metric moved ("Tried" table), so the next runs
  learn which kinds of work pay off.

## Mid-week light run

A second, cheaper run on Thursdays does only steps 1, 3 (walk, no `ux-walker`) and 5 for one item: a bug the walk
found, else the next small step of the current `docs/ROADMAP.md` item, else the top pending item from the log. If the walk is clean and nothing is pending, it writes "clean" in
the log and stops. It should use well under a tenth of the weekly run's tokens.
