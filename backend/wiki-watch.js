// wiki-watch.js — which passport pages on Wikipedia changed since we last read them?
//
// The full scrape runs twice a day, and GitHub starts scheduled jobs 7-8 hours late, so an
// edit could wait most of a day before reaching the site (Jordan → Azerbaijan: edited
// 29 Nov 10:56 UTC, on the site 19:58 UTC). This check costs five API calls, so the
// fast-refresh workflow runs it every hour and re-reads only the pages that changed
// (node scraper.js --only "<names>").
//
// Compares the newest revision of every "Visa requirements for … citizens" page with
//   data/source-revisions.json   (what the committed data was read from)
//   backend/watch/wiki-seen.json (what an earlier hourly run already re-read; Actions cache,
//                                 so an edit that changes nothing in the table is read once)
// Prints the changed passport names; with GITHUB_OUTPUT set, writes names=<comma list>.
// Usage: node wiki-watch.js               (check)
//        node wiki-watch.js --mark-seen   (after a scrape: the revisions in source-revisions.json
//                                          count as read even when nothing gets committed)

const fs = require("fs");
const path = require("path");
const { latestRevisions } = require("./wiki-revisions.js");
const { PASSPORT_TARGETS, pageTitle } = require("./scraper.js");

const SRC = path.join(__dirname, "..", "data", "source-revisions.json");
const SEEN = path.join(__dirname, "watch", "wiki-seen.json");
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return {}; } };

// What a passport's committed entry looks like, so a re-read revision is skipped only while the
// committed data is still the one that revision produced (a full refresh that started earlier
// and pushed later could otherwise hide the edit until the next day).
const SNAP = path.join(__dirname, "..", "data", "passports-snapshot.json");
const hashOf = (entry) => require("crypto").createHash("sha1").update(JSON.stringify(entry || null)).digest("hex").slice(0, 12);

async function main() {
  const committed = readJson(SRC);
  const seen = readJson(SEEN);
  const snap = readJson(SNAP);
  if (process.argv.includes("--mark-seen")) {
    for (const [iso, s] of Object.entries(committed)) {
      if (s && s.page && s.revid) seen[s.page] = { revid: s.revid, hash: hashOf(snap[iso]) };
    }
    fs.mkdirSync(path.dirname(SEEN), { recursive: true });
    fs.writeFileSync(SEEN, JSON.stringify(seen) + "\n");
    console.log(`marked ${Object.keys(seen).length} pages as read`);
    return;
  }
  const known = {}; // page -> revid the committed data reflects
  for (const [iso, s] of Object.entries(committed)) {
    if (!s || !s.page || !s.revid) continue;
    known[s.page] = s.revid;
    const v = seen[s.page];
    if (v && v.revid > s.revid && v.hash === hashOf(snap[iso])) known[s.page] = v.revid;
  }
  if (!Object.keys(known).length) {
    console.log("no baseline yet (data/source-revisions.json is written by the full scrape)");
    return output([]);
  }
  const pages = PASSPORT_TARGETS.map(([name, slug]) => ({ name, page: pageTitle(name, slug) }));
  const latest = await latestRevisions(pages.map((p) => p.page));
  const changed = [];
  for (const p of pages) {
    const now = latest[p.page];
    if (!now || !known[p.page] || now.revid <= known[p.page]) continue;
    changed.push(p.name);
    console.log(`changed: ${p.name} (rev ${known[p.page]} → ${now.revid}, ${now.editedAt}, ${now.user}: ${now.comment || "no summary"})`);
  }
  console.log(`${Object.keys(latest).length} pages checked, ${changed.length} changed`);
  output(changed);
}

function output(names) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `names=${names.join(",")}\n`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
