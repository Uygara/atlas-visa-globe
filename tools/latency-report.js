// latency-report.js — how fast do visa rule changes reach the site?
//
// For every changelog entry that carries timing (data/changelog.js, written by backend/scraper.js
// and by the rule-watch triage):
//   effective → detectedAt   total delay: rule in force until our data had it
//   announced → detectedAt   same, from the first public announcement
//   source.editedAt → detectedAt   Wikipedia edit until our scrape read it (our own pipeline)
//   leadAt → detectedAt       rule-watch news lead until the change was applied
// Usage: node tools/latency-report.js [--days 30] [--tr]   (--tr: one Turkish line for the email)

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2);
const DAYS = +(args[args.indexOf("--days") + 1] || 30) || 30;

function load() {
  const w = {};
  new Function("window", fs.readFileSync(path.join(ROOT, "data", "changelog.js"), "utf8"))(w);
  return w.CHANGELOG || [];
}

const hours = (from, to) => (Date.parse(to) - Date.parse(from)) / 36e5;
// A date-only value means "some time that day": count from its start (UTC).
const asTime = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? d + "T00:00:00Z" : d);
const median = (xs) => { const s = xs.slice().sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const fmt = (h) => (h == null ? "-" : h < 48 ? `${h.toFixed(1)} h` : `${(h / 24).toFixed(1)} d`);
const fmtTr = (h) => (h == null ? "-" : h < 48 ? `${Math.round(h)} saat` : `${(h / 24).toFixed(1).replace(".", ",")} gün`);

function measure(entries, days = DAYS, now = Date.now()) {
  const since = now - days * 864e5;
  const rows = [];
  for (const c of entries) {
    if (!c.detectedAt || Date.parse(c.detectedAt) < since) continue;
    const pair = `${(c.affects.passports || [])[0]}→${c.affects.dest}`;
    rows.push({
      pair, change: `${c.statusFrom}→${c.statusTo}`, detectedAt: c.detectedAt,
      fromEffective: c.effective ? hours(asTime(c.effective), c.detectedAt) : null,
      fromAnnounced: c.announced ? hours(asTime(c.announced), c.detectedAt) : null,
      fromWikiEdit: c.source && c.source.editedAt ? hours(c.source.editedAt, c.detectedAt) : null,
      fromLead: c.leadAt ? hours(c.leadAt, c.detectedAt) : null,
    });
  }
  const pick = (k) => rows.map((r) => r[k]).filter((x) => x != null);
  return {
    rows,
    median: { fromEffective: median(pick("fromEffective")), fromAnnounced: median(pick("fromAnnounced")),
      fromWikiEdit: median(pick("fromWikiEdit")), fromLead: median(pick("fromLead")) },
    counts: { all: rows.length, withEffective: pick("fromEffective").length },
  };
}

// One Turkish line for the morning email (tools/daily-report.js).
function turkishLine(m) {
  if (!m.rows.length) return `Kural değişikliği gecikmesi (son ${DAYS} gün): zaman bilgili değişiklik yok.`;
  const parts = [`${m.counts.all} değişiklik`];
  if (m.median.fromEffective != null) parts.push(`yürürlükten siteye medyan ${fmtTr(m.median.fromEffective)} (${m.counts.withEffective} kayıt)`);
  if (m.median.fromWikiEdit != null) parts.push(`Wikipedia düzenlemesinden siteye medyan ${fmtTr(m.median.fromWikiEdit)}`);
  const worst = m.rows.filter((r) => r.fromEffective != null).sort((a, b) => b.fromEffective - a.fromEffective)[0];
  if (worst && worst.fromEffective > 24) parts.push(`en geç: ${worst.pair} ${fmtTr(worst.fromEffective)}`);
  return `Kural değişikliği gecikmesi (son ${DAYS} gün): ${parts.join(", ")}.`;
}

module.exports = { load, measure, turkishLine };

if (require.main === module) {
  const m = measure(load());
  if (args.includes("--tr")) { console.log(turkishLine(m)); process.exit(0); }
  console.log(`changes with timing, last ${DAYS} days: ${m.counts.all}`);
  console.log(`median  in force→site ${fmt(m.median.fromEffective)} · announced→site ${fmt(m.median.fromAnnounced)} · wiki edit→site ${fmt(m.median.fromWikiEdit)} · news lead→site ${fmt(m.median.fromLead)}`);
  for (const r of m.rows.slice(0, 40)) {
    console.log(`${r.detectedAt.slice(0, 16)}  ${r.pair.padEnd(7)} ${r.change.padEnd(7)} in force→site ${fmt(r.fromEffective).padStart(7)} · wiki→site ${fmt(r.fromWikiEdit).padStart(7)}`);
  }
}
