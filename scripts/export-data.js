// Exports the resolved visa dataset as open files for /open-data/.
// Run: node scripts/export-data.js
// Output: ./open-data/visa-matrix.csv, visa-matrix.json, passport-ranking.csv, changes.csv,
//         pending-agreements.csv
//
//         sources.csv
//
// Provenance. Per row (visa-matrix.csv): whether the answer is the Wikipedia table or a curated
// rule (data/visa-overrides.js), the passport whose page it was read from, since when the row has
// this status, the date the rule took effect when known, and a signed agreement not yet in force.
// Per source page (sources.csv): permanent link to the revision read, when it was last edited and
// when we last read it. Kept per page, not per row, so a daily re-read does not rewrite 41,000 rows.
//
// The data layer is loaded exactly as scripts/generate-seo.js loads it, so every row
// equals what the map and the passport pages show.

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "open-data");
const SNAPSHOT = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "passports-snapshot.json"), "utf8"));

const DATA = (() => {
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ["countries.js", "country-names.js", "passports.js", "visa-overrides.js", "source-conflicts.js", "mrz.js",
                   "passport-validity-rules.js", "travel-advisories.js", "visa-fees.js", "etias-rules.js",
                   "esta-rules.js", "transit-visa-rules.js", "changelog.js"]) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, "data", f), "utf8"), ctx, { filename: f });
  }
  return ctx;
})();

const STATUS_ORDER = ["idc", "vf", "eta", "ev", "voa", "vr", "ban"];
const STATUS_LABEL = {
  idc: "ID-card travel",
  vf: "Visa-free",
  eta: "Travel authorisation (online, before travel)",
  ev: "eVisa",
  voa: "Visa on arrival",
  vr: "Visa required (embassy or consulate)",
  ban: "Entry not permitted",
};

const csvCell = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csvLine = (arr) => arr.map(csvCell).join(",");
const countryName = (iso) => {
  DATA.ATLAS_LANG = "en";
  return (SNAPSHOT[iso] && SNAPSHOT[iso].name) || DATA.countryName(iso) || iso;
};

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", f), "utf8")); } catch (e) { return d; } };
const SOURCES = readJson("source-revisions.json", {});
const PENDING = readJson("pending-changes.json", { pairs: [] });
const { rawStatus } = require(path.join(ROOT, "backend", "changelog.js"));
const SAME = { eta: "ev", idc: "vf" };
// Newest changelog entry per pair: "status since" and, when known, the date the rule took effect.
const lastChange = {};
for (const e of DATA.CHANGELOG || []) {
  for (const p of (e.affects || {}).passports || []) {
    const k = `${p}>${e.affects.dest}`;
    if (!lastChange[k] || e.date > lastChange[k].date) lastChange[k] = e;
  }
}
const pendingFor = {};
for (const x of PENDING.pairs || []) {
  if (x.passports === "non-ordinary") continue;
  pendingFor[`${x.a}>${x.b}`] = pendingFor[`${x.b}>${x.a}`] = x.signed || "yes";
}
// The passport whose page a row was read from (templated passports borrow another's table).
function sourcePassport(p) {
  let e = SNAPSHOT[p], hops = 0;
  while (e && e.templated && e.template && hops++ < 5) { p = e.template; e = SNAPSHOT[p]; }
  return p;
}
function provenance(p, d, r) {
  const sp = sourcePassport(p);
  const src = SOURCES[sp] || {};
  const raw = SNAPSHOT[sp] ? rawStatus(SNAPSHOT[sp], d) : null;
  const curated = !!(DATA.STATUS_OVERRIDES && DATA.STATUS_OVERRIDES[p] && DATA.STATUS_OVERRIDES[p][d]) ||
    (raw && (SAME[r.status] || r.status) !== raw);
  const ch = lastChange[`${p}>${d}`];
  return {
    source: curated ? "curated" : "wikipedia",
    source_passport: sp,
    status_since: ch && ch.statusTo === (SAME[r.status] || r.status) ? ch.date : "",
    effective_date: ch && ch.effective ? ch.effective : "",
    pending_agreement_signed: pendingFor[`${p}>${d}`] || "",
    confidence: CONF_NAME[(CONF[p] || {})[d]] || "",
  };
}
// Cross-check of independent sources (backend/cross-check.js): official / agree / single / conflict.
const CONF = (() => { try { return require(path.join(ROOT, "backend", "cross-check.js")).run().confidence; } catch (e) { console.log(`cross-check skipped: ${e.message}`); return {}; } })();
const CONF_NAME = { o: "official", a: "agree", s: "single", c: "conflict" };
const PROV_COLS = ["source", "source_passport", "status_since", "effective_date", "pending_agreement_signed", "confidence"];
const sourceLines = [csvLine(["passport_iso2", "wikipedia_page", "revision_url", "page_edited_at", "last_checked"])];
for (const [p, x] of Object.entries(SOURCES).sort()) {
  sourceLines.push(csvLine([p, x.page ? `https://en.wikipedia.org/wiki/${x.page}` : "",
    x.page && x.revid ? `https://en.wikipedia.org/w/index.php?title=${x.page}&oldid=${x.revid}` : "", x.editedAt || "", x.checkedAt || ""]));
}

const destinations = DATA.COUNTRIES.filter((c) => c.continent !== "AN");
const passports = Object.keys(SNAPSHOT).sort();
const generated = DATA.SNAPSHOT_DATE || new Date().toISOString().slice(0, 10);

// Passport x destination, resolved like resolveAllRows() in generate-seo.js.
const matrixLines = [csvLine(["passport_iso2", "passport_name", "destination_iso2", "destination_name", "status", "days", ...PROV_COLS])];
const matrixJson = {};
const counts = {};
let pairs = 0;
for (const p of passports) {
  const pname = countryName(p);
  const row = {};
  const tally = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]));
  for (const c of destinations) {
    if (c.iso2 === p) continue;
    const r = DATA.resolveStatus(p, c.iso2);
    if (!STATUS_ORDER.includes(r.status)) throw new Error(`unknown status ${r.status} for ${p}>${c.iso2}`);
    const days = r.days == null ? null : r.days;
    const pv = provenance(p, c.iso2, r);
    matrixLines.push(csvLine([p, pname, c.iso2, countryName(c.iso2), r.status, days, ...PROV_COLS.map((k) => pv[k])]));
    row[c.iso2] = [r.status, days];
    tally[r.status]++;
    pairs++;
  }
  matrixJson[p] = row;
  counts[p] = tally;
}

// Ranking, same function the passport index uses.
const rankLines = [csvLine(["rank", "passport_iso2", "passport_name", "no_advance_visa_count", "easy_access_count", ...STATUS_ORDER.map((s) => s + "_count")])];
const ranked = passports.map((p) => ({ p, r: DATA.passportRank(p) })).filter((x) => x.r)
  .sort((a, b) => a.r.rank - b.r.rank || a.p.localeCompare(b.p));
for (const { p, r } of ranked) {
  rankLines.push(csvLine([r.rank, p, countryName(p), r.mobility, r.access, ...STATUS_ORDER.map((s) => counts[p][s])]));
}

// Changelog: one row per passport affected.
const changeLines = [csvLine(["date", "passport_iso2", "destination_iso2", "from", "to", "detected_at", "effective_date", "announced", "source_url", "source_edited_at"])];
for (const e of DATA.CHANGELOG || []) {
  const a = e.affects || {};
  const s = e.source || {};
  const url = s.page ? `https://en.wikipedia.org/w/index.php?title=${s.page}${s.revid ? "&oldid=" + s.revid : ""}` : "";
  for (const p of a.passports || []) changeLines.push(csvLine([e.date, p, a.dest, e.statusFrom, e.statusTo, e.detectedAt || "", e.effective || "", e.announced || "", url, s.editedAt || ""]));
}

// Signed agreements not in force yet (backend/fetch-pending.js).
const pendingLines = [csvLine(["country_a_iso2", "country_b_iso2", "passports", "passports_text", "signed", "reference_url", "wikipedia_page"])];
for (const x of PENDING.pairs || []) {
  pendingLines.push(csvLine([x.a, x.b, x.passports, x.passportsText || "", x.signed || "", (x.refs || [])[0] || "", (x.pages || [])[0] || ""]));
}

const json = {
  generated,
  source: "https://travelnow.info/open-data/",
  license: "CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)",
  statuses: STATUS_LABEL,
  // Which Wikipedia revision each passport's table was read from, and when.
  sources: SOURCES,
  passports: matrixJson,
};

fs.mkdirSync(OUT, { recursive: true });
const files = {
  "visa-matrix.csv": matrixLines.join("\n") + "\n",
  "visa-matrix.json": JSON.stringify(json),
  "passport-ranking.csv": rankLines.join("\n") + "\n",
  "changes.csv": changeLines.join("\n") + "\n",
  "pending-agreements.csv": pendingLines.join("\n") + "\n",
  "sources.csv": sourceLines.join("\n") + "\n",
};
const sizes = [];
for (const [name, body] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), body);
  sizes.push(`${name} ${(Buffer.byteLength(body) / 1024).toFixed(0)} KB`);
}
console.log(`open-data: ${passports.length} passports, ${pairs} pairs, ${changeLines.length - 1} changes (${generated}); ${sizes.join(", ")}`);
