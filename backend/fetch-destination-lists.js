// fetch-destination-lists.js — the second, independent reading of every visa rule.
//
// Our status data is read from Wikipedia's PASSPORT pages ("Visa requirements for Jordanian
// citizens"). Each destination also has a POLICY page ("Visa policy of Azerbaijan"), kept by other
// editors and usually edited first when a destination changes its rules. This reads the ordinary-
// passport lists of every policy page:
//   "Visa exemption" / "Ordinary passports"  -> vf
//   "Visa on arrival"                         -> voa
//   "Electronic visa" / "e-Visa" / "eTA"      -> ev
// and writes data/destination-lists.json:
//   { generated, dests: { AZ: { page, revid, editedAt, vf: {JO: 90, …}, voa: {…}, ev: {…}, skipped: [...] } } }
// backend/cross-check.js compares it with the passport pages and the official lists.
//
// Safety: a section whose text says "all countries … except" lists EXCEPTIONS, not members, so it is
// skipped (recorded in `skipped`). Non-ordinary, future, transit, history and statistics sections are
// ignored. Nothing here changes visa data. Usage: node fetch-destination-lists.js [--dry-run]

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { wikitext } = require("./wiki-revisions.js");
const { nameToIso } = require("./fetch-variants.js");

const OUT = path.join(__dirname, "..", "data", "destination-lists.json");
const DRY = process.argv.includes("--dry-run");

const IGNORE = /non-ordinary|diplomatic|official|service|special|future|upcoming|apec|business travel card|transit|history|statistic|facilitation|conditional|residen|refus|admission restriction|see also|reference|external|map|invitation|standard process|guarantor|approval required|calling visa|work|study|student|crew|seamen|group|cruise|reciprocity|fee/i;
const KIND = [
  ["vf", /visa[- ]?exempt|visa[- ]free|visa waiver|exemption|without (a )?visa|ordinary passports/i],
  ["voa", /visa on arrival|on-arrival|arrival visa/i],
  ["ev", /electronic|e-?visa|evisa|\beta\b|travel authori[sz]ation|online visa/i],
];
const EXCEPTION_LIST = /\b(all|any) (other )?(countries|nationalities|nationals|visitors|foreigners|foreign nationals)\b[^.\n]{0,120}\bexcept\b|\bexcept (for )?(citizens|nationals|holders) of the following\b|\bnationals of the following countries (are )?not eligible|\bmust (obtain|apply for) a visa\b/i;

function stripRefs(w) {
  return String(w || "").replace(/<ref[^>]*\/>/g, "").replace(/<ref[\s\S]*?<\/ref>/g, "").replace(/<!--[\s\S]*?-->/g, "");
}

// Split wikitext into sections: { path: ["Visa exemption", "Ordinary passports"], text }.
function sections(w) {
  const lines = stripRefs(w).split("\n");
  const out = [];
  const stack = [];
  let cur = { path: [], text: [] };
  for (const line of lines) {
    const h = line.match(/^(={2,6})\s*([^=]+?)\s*\1\s*$/);
    if (!h) { cur.text.push(line); continue; }
    out.push(cur);
    const level = h[1].length;
    while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
    stack.push({ level, title: h[2] });
    cur = { path: stack.map((s) => s.title), text: [] };
  }
  out.push(cur);
  return out.map((s) => ({ path: s.path, text: s.text.join("\n") }));
}

function kindOf(pathArr) {
  if (!pathArr.length || pathArr.some((t) => IGNORE.test(t) && !/^ordinary passports$/i.test(t))) return null;
  // The deepest heading decides ("Visa exemption > Ordinary passports" is vf).
  for (let i = pathArr.length - 1; i >= 0; i--) {
    for (const [k, re] of KIND) if (re.test(pathArr[i])) return k;
  }
  return null;
}

const DAYS_RE = /(\d{1,3})\s*(days?|months?)\b/i;
function toDays(m) { return m ? (/month/i.test(m[2]) ? +m[1] * 30 : +m[1]) : null; }

// Flags in order, each with the stay given by the nearest preceding "90 days" marker or its own line.
function flagsWithDays(text) {
  const out = [];
  let days = null;
  for (const line of text.split("\n")) {
    const flags = [...line.matchAll(/\{\{(?:flag(?:country|icon|deco)?|flagu)\|([^}|]+)[^}]*\}\}/gi)].map((m) => m[1].trim());
    const own = line.match(DAYS_RE);
    if (!flags.length) {
      // A line such as "'''90 days'''" or "| 30 days" sets the stay for the flags below it.
      if (own && line.replace(/[^A-Za-z]/g, "").length < 40) days = toDays(own);
      continue;
    }
    for (const f of flags) out.push({ name: f, days: own && flags.length === 1 ? toDays(own) : days });
  }
  return out;
}

function parsePolicyPage(destIso, text) {
  const res = { vf: {}, voa: {}, ev: {}, skipped: [] };
  for (const s of sections(text)) {
    const kind = kindOf(s.path);
    if (!kind) continue;
    const flags = flagsWithDays(s.text);
    if (!flags.length) continue;
    const prose = s.text.replace(/\{\|[\s\S]*?\n\|\}/g, " ").replace(/\{\{[^{}]*\}\}/g, " ");
    if (EXCEPTION_LIST.test(prose)) { res.skipped.push(`${s.path.join(" > ")} (exception list)`); continue; }
    for (const f of flags) {
      const iso = nameToIso(f.name);
      if (!iso || iso === destIso) continue;
      // First listing wins: a country listed visa-free is not also downgraded by a later section.
      if (res.vf[iso] !== undefined || res.voa[iso] !== undefined || res.ev[iso] !== undefined) continue;
      res[kind][iso] = f.days;
    }
  }
  return res;
}

function loadCountries() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "data", "countries.js"), "utf8"), ctx);
  return ctx.window.COUNTRIES;
}

// Reads every "Visa policy of X" page and returns { X: { page, revid, editedAt, vf, voa, ev, skipped } }.
async function fetchAll() {
  const countries = loadCountries().filter((c) => c.continent !== "AN");
  const titleFor = (c) => (c.iso2 === "CN" ? "Visa policy of mainland China" : `Visa policy of ${c.name}`);
  const titles = countries.map(titleFor);
  // Ten pages per request: policy pages are long and the API caps the response size.
  const texts = {};
  for (let i = 0; i < titles.length; i += 10) {
    Object.assign(texts, await wikitext(titles.slice(i, i + 10)));
    await new Promise((r) => setTimeout(r, 800));
  }
  // "Visa policy of the X" for names that need the article.
  const missing = countries.filter((c) => !texts[titleFor(c)]);
  const alt = {};
  for (let i = 0; i < missing.length; i += 10) {
    Object.assign(alt, await wikitext(missing.slice(i, i + 10).map((c) => `Visa policy of the ${c.name}`)));
  }
  const dests = {};
  let withLists = 0;
  for (const c of countries) {
    const page = texts[titleFor(c)] || alt[`Visa policy of the ${c.name}`];
    if (!page) continue;
    const r = parsePolicyPage(c.iso2, page.text);
    const n = Object.keys(r.vf).length + Object.keys(r.voa).length + Object.keys(r.ev).length;
    if (n) withLists++;
    dests[c.iso2] = { page: (texts[titleFor(c)] ? titleFor(c) : `Visa policy of the ${c.name}`).replace(/ /g, "_"),
      revid: page.revid, editedAt: page.editedAt, ...r };
  }
  return { dests, withLists };
}

async function main() {
  const { dests, withLists } = await fetchAll();
  console.log(`destination lists: ${Object.keys(dests).length} policy pages read, ${withLists} with at least one ordinary-passport list`);
  if (withLists < 100) { console.log("too few lists parsed; keeping the previous file"); process.exit(DRY ? 0 : 1); }
  const out = { generated: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
    source: "Wikipedia 'Visa policy of …' pages, ordinary-passport sections", dests };
  if (DRY) { console.log(JSON.stringify(dests.AZ, null, 1).slice(0, 1500)); return; }
  fs.writeFileSync(OUT, JSON.stringify(out) + "\n");
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { fetchAll, parsePolicyPage, sections, kindOf, flagsWithDays, OUT };
