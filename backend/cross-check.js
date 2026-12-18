// cross-check.js — compares every passport → destination answer across independent sources.
//
// Sources for a pair P → D:
//   published  what the site shows (data layer resolveStatus: scrape + curated official lists)
//   passport   Wikipedia "Visa requirements for P citizens" (data/passports-snapshot.json)
//   dest       Wikipedia "Visa policy of D", ordinary-passport lists (data/destination-lists.json)
//   official   a government list we apply (Schengen Annex II, UK, US, CA, AU, NZ, JP, TH, HK, MO lists, the
//              Turkish MFA list) or a government page in data/official-lists.json (backend/official-pages.js)
//
// Confidence per pair:
//   official   a government list covers the pair and agrees with what we publish
//   agree      the destination page lists P with the same kind of entry as we publish
//   single     only the passport page speaks to it
//   conflict   a source says something else (see `conflicts`, with which page was edited last)
//
// Quality gate: a destination page is used only when its parsed lists agree with what we publish for
// at least 85% of the passports it names. A page below that is far more often misread (transit-only
// lists, ETA-exempt lists, regional schemes) than proof that our data is wrong across the board, so it
// is listed in `unreliableLists` and ignored. Changes on those pages still reach the rule watch,
// which diffs each page against its own previous version (watch-sources.js, checkDestinationLists).
// Writes data/cross-check.json; scripts/export-data.js adds the `confidence` column; the rule watch
// reports new conflicts. Nothing here changes visa data.
// Usage: node backend/cross-check.js [--print 20]

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { rawStatus } = require("./changelog.js");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data");
const OUT = path.join(DATA, "cross-check.json");
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")); } catch (e) { return d; } };

// Comparable classes: ID-card travel is visa-free; an ETA is an online pre-travel step like an eVisa.
const CLASS = { vf: "vf", idc: "vf", voa: "voa", eta: "ev", ev: "ev", vr: "vr", ban: "vr" };

function loadLayer() {
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ["countries.js", "passports.js", "visa-overrides.js"]) {
    vm.runInContext(fs.readFileSync(path.join(DATA, f), "utf8"), ctx, { filename: f });
  }
  return ctx;
}

// Destinations and passports whose answers come from a government list we apply in visa-overrides.js.
function officialCoverage(ctx) {
  const dests = new Set([...(ctx.SCHENGEN_AREA || []), "GB", "US", "CA", "AU", "NZ", "JP", "TH", "HK"]);
  const pairs = new Set(Object.keys(ctx.TR_MFA_ROWS || {}).map((d) => `TR>${d}`));
  for (const [p, m] of Object.entries(ctx.STATUS_OVERRIDES || {})) for (const d of Object.keys(m)) pairs.add(`${p}>${d}`);
  // Macao's list covers only the exempt passports; the rest keep the scraped answer.
  const mo = (ctx.DEST_ENTRY && ctx.DEST_ENTRY.MO && ctx.DEST_ENTRY.MO.map) || {};
  for (const p of Object.keys(mo)) pairs.add(`${p}>MO`);
  return { has: (p, d) => dests.has(d) || pairs.has(`${p}>${d}`) };
}

function destEntry(lists, p) {
  if (!lists) return null;
  for (const k of ["vf", "voa", "ev"]) if (lists[k] && Object.prototype.hasOwnProperty.call(lists[k], p)) return { status: k, days: lists[k][p] };
  return null;
}

function run({ now = new Date() } = {}) {
  const ctx = loadLayer();
  const snap = JSON.parse(fs.readFileSync(path.join(DATA, "passports-snapshot.json"), "utf8"));
  const destLists = readJson("destination-lists.json", { dests: {} }).dests || {};
  const sources = readJson("source-revisions.json", {});
  const offLists = readJson("official-lists.json", { pages: {} }).pages || {};
  const cov = officialCoverage(ctx);
  // Government pages that map to a status: { D: { vf: Set, voa: Set, ev: Set, url } }
  const offPages = {};
  for (const pg of Object.values(offLists)) {
    if (!pg.ok || !pg.dest || !pg.status || !Array.isArray(pg.countries)) continue;
    const o = offPages[pg.dest] || (offPages[pg.dest] = { url: pg.url });
    (o[pg.status] = o[pg.status] || new Set());
    pg.countries.forEach((c) => o[pg.status].add(c));
  }

  const dests = ctx.COUNTRIES.filter((c) => c.continent !== "AN").map((c) => c.iso2);
  const TRUST = 0.85;
  const unreliableLists = {};
  for (const d of Object.keys(destLists)) {
    let n = 0, same = 0;
    for (const k of ["vf", "voa", "ev"]) for (const p of Object.keys(destLists[d][k] || {})) {
      const pub = ctx.resolveStatus(p, d) || {};
      if (!CLASS[pub.status]) continue;
      n++; if (CLASS[pub.status] === CLASS[k]) same++;
    }
    if (n >= 3 && same / n < TRUST) unreliableLists[d] = +(same / n).toFixed(2);
  }
  const counts = { official: 0, agree: 0, single: 0, conflict: 0 };
  // Pairs a person or the triage settled on the official source (docs/RULE-WATCH.md).
  const reviews = (readJson("conflict-reviews.json", {}).reviews) || {};
  const conflicts = [];
  const confidence = {};
  for (const p of Object.keys(snap).sort()) {
    let src = p, hops = 0;
    while (snap[src] && snap[src].templated && snap[src].template && hops++ < 5) src = snap[src].template;
    const row = {};
    for (const d of dests) {
      if (d === p) continue;
      const pub = ctx.resolveStatus(p, d) || {};
      if (!CLASS[pub.status]) continue;
      const pubC = CLASS[pub.status];
      const wpP = snap[src] ? rawStatus(snap[src], d) : null;
      const de = unreliableLists[d] == null ? destEntry(destLists[d], p) : null;
      const op = offPages[d];
      let opStatus = null;
      if (op) for (const k of ["vf", "voa", "ev", "vr"]) if (op[k] && op[k].has(p)) opStatus = k;
      let level, why = null;
      // A government "visa required" list agrees with an eVisa: the visa is applied for online.
      if (opStatus === "vr" && pubC === "ev") opStatus = "ev";
      if (opStatus && CLASS[opStatus] !== pubC) { level = "conflict"; why = `government page says ${opStatus}`; }
      else if (opStatus || cov.has(p, d)) level = "official";
      else if (de && CLASS[de.status] === pubC) level = "agree";
      else if (de) { level = "conflict"; why = `destination page lists ${de.status}`; }
      else level = "single";
      counts[level]++;
      row[d] = level[0]; // o a s c
      if (level === "conflict") {
        const sp = sources[src] || {}, dl = destLists[d] || {};
        const destNewer = dl.editedAt && sp.editedAt ? dl.editedAt > sp.editedAt : null;
        const strong = (de && ((CLASS[de.status] === "vf" && ["vr", "ev"].includes(pubC)) || (pubC === "vf" && ["vr", "ev"].includes(CLASS[de.status])))) ||
          (opStatus && CLASS[opStatus] !== pubC);
        const rv = reviews[`${p}>${d}>${opStatus || (de && de.status) || "absent"}`];
        conflicts.push({ reviewed: rv ? rv.verdict : undefined, p, d, published: pub.status, days: pub.days == null ? null : pub.days, passportPage: wpP,
          other: opStatus || (de && de.status) || "absent", why, strong: !!strong,
          passportEditedAt: sp.editedAt || null, destEditedAt: dl.editedAt || null, destNewer,
          destPage: dl.page || null, officialUrl: opStatus ? op.url : null });
      }
    }
    confidence[p] = row;
  }
  // Government page disagreements first, then strong ones, then those whose destination page is newer.
  conflicts.sort((a, b) => (!!b.officialUrl - !!a.officialUrl) || (b.strong - a.strong) || ((b.destNewer === true) - (a.destNewer === true)) || `${a.p}${a.d}`.localeCompare(`${b.p}${b.d}`));
  return { generated: now.toISOString().replace(/\.\d+Z$/, "Z"), counts,
    unreliableLists,
    destinationsWithLists: Object.values(destLists).filter((x) => Object.keys(x.vf || {}).length + Object.keys(x.voa || {}).length + Object.keys(x.ev || {}).length > 0).length,
    governmentPagesWithLists: Object.keys(offPages).length,
    conflicts, confidence };
}

if (require.main === module) {
  const r = run();
  const total = Object.values(r.counts).reduce((a, b) => a + b, 0);
  const pct = (n) => `${(n / total * 100).toFixed(1)}%`;
  console.log(`cross-check: ${total} pairs · official ${pct(r.counts.official)} · two Wikipedia pages agree ${pct(r.counts.agree)} · single source ${pct(r.counts.single)} · conflict ${pct(r.counts.conflict)} (${r.conflicts.filter((c) => c.strong).length} strong)`);
  console.log(`destination pages with lists: ${r.destinationsWithLists} (${Object.keys(r.unreliableLists).length} set aside by the quality gate); government pages with lists: ${r.governmentPagesWithLists}`);
  const n = +(process.argv[process.argv.indexOf("--print") + 1] || 0) || 0;
  for (const c of r.conflicts.slice(0, n)) console.log(`${c.strong ? "STRONG" : "weak  "} ${c.p}→${c.d} we show ${c.published}, passport page ${c.passportPage}, other ${c.other}${c.destNewer ? " (destination page edited later)" : ""}`);
  // The per-pair map is rebuilt by scripts/export-data.js; the file keeps counts and conflicts only.
  if (!process.argv.includes("--dry-run")) fs.writeFileSync(OUT, JSON.stringify({ ...r, confidence: undefined }, null, 0) + "\n");
}

module.exports = { run, CLASS };
