// official-pages.js — government pages that state who may enter a country without a visa.
//
// Registry: data/official-pages.json, one entry per page:
//   { id, dest, url, kind: "list" | "rules" | "portal", lang, status?: "vf" | "voa" | "ev" | "vr",
//     start?: "text that opens the list", end?: "text that closes it", note }
// Every entry is watched for changes by the rule watch (watch-sources.js, every two hours). An entry
// with `status` is also read as a list: the country names found between `start` and `end` (in the
// page language and in English) become that status in data/official-lists.json, which
// backend/cross-check.js uses as the strongest source. Only entries whose list was checked by hand
// carry a `status`; the rest are watched only, so a page listing several categories never becomes
// one wrong list.
// Usage: node official-pages.js [--dry-run] [--only <id>] [--dump <dir>]

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const fetch = require("node-fetch");

const DATA = path.join(__dirname, "..", "data");
const REG = path.join(DATA, "official-pages.json");
const OUT = path.join(DATA, "official-lists.json");
const DRY = process.argv.includes("--dry-run");
// --dump <dir>: also save each page's text, to pick `start`/`end` markers for a new list entry.
const DUMP = process.argv.includes("--dump") ? process.argv[process.argv.indexOf("--dump") + 1] : null;
const UA = "Mozilla/5.0 (compatible; travelnow.info/1.0; +https://travelnow.info; visa rule watch)";

function loadRegistry() {
  try { return JSON.parse(fs.readFileSync(REG, "utf8")).pages || []; } catch (e) { return []; }
}

function decode(s) {
  return s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function pageText(html) {
  return decode(String(html)
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|tr|h[1-6]|table|ul|ol|section|article|dd|dt|td|th)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}

let NAMES = null;
// name (lowercase) -> ISO2, for English, the page's language and the aliases in backend/iso-map.json.
function namesFor(lang) {
  if (!NAMES) {
    const ctx = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(DATA, "countries.js"), "utf8"), ctx);
    NAMES = { codes: ctx.window.COUNTRIES.map((c) => c.iso2), byLang: {} };
    NAMES.iso = JSON.parse(fs.readFileSync(path.join(__dirname, "iso-map.json"), "utf8"));
  }
  const key = lang || "en";
  if (NAMES.byLang[key]) return NAMES.byLang[key];
  const m = new Map();
  for (const l of [...new Set(["en", key])]) {
    let dn; try { dn = new Intl.DisplayNames([l], { type: "region" }); } catch (e) { continue; }
    for (const c of NAMES.codes) { try { const n = dn.of(c); if (n && n !== c) m.set(n.toLowerCase(), c); } catch (e) { /* skip */ } }
  }
  for (const [n, c] of Object.entries(NAMES.iso)) if (/^[A-Z]{2}$/.test(c)) m.set(n.toLowerCase(), c);
  // Longest names first, so "Republic of the Congo" wins over "Congo" and "Guinea-Bissau" over "Guinea".
  const list = [...m.entries()].filter(([n]) => n.length >= 4).sort((a, b) => b[0].length - a[0].length);
  NAMES.byLang[key] = list;
  return list;
}

function extractCountries(text, lang, dest) {
  let t = ` ${String(text).toLowerCase()} `;
  const found = new Set();
  for (const [name, iso] of namesFor(lang)) {
    let i = t.indexOf(name);
    while (i >= 0) {
      const before = t[i - 1] || " ", after = t[i + name.length] || " ";
      if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) {
        if (iso !== dest) found.add(iso);
        // Blank the match so "Niger" does not also match inside the already-counted "Nigeria".
        t = t.slice(0, i) + " ".repeat(name.length) + t.slice(i + name.length);
      }
      i = t.indexOf(name, i + 1);
    }
  }
  return [...found].sort();
}

// A list slice, cleaned for counting: lines that limit an entry to diplomatic/official/service passports
// are dropped, and bracketed remarks removed ("Hong Kong (Special Administrative Region of China)"
// must not count China). "South Georgia" must not count Georgia.
function listText(part) {
  return String(part).split("\n")
    .filter((l) => !(/diplomatic|official|service/i.test(l) && !/ordinary/i.test(l)))
    .join("\n").replace(/\([^)]*\)/g, " ").replace(/south georgia/gi, " ");
}

function slice(text, start, end) {
  let t = text;
  if (start) { const i = t.indexOf(start); if (i < 0) return null; t = t.slice(i + start.length); }
  if (end) { const j = t.indexOf(end); if (j >= 0) t = t.slice(0, j); }
  return t;
}

async function readPage(p) {
  const r = await fetch(p.url, { timeout: 30000, redirect: "follow",
    headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml", "Accept-Language": `${p.lang || "en"},en;q=0.8` } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const type = r.headers.get("content-type") || "";
  if (/pdf/i.test(type)) throw new Error("PDF, not read");
  return pageText(await r.text());
}

async function main() {
  const reg = loadRegistry();
  const onlyAt = process.argv.indexOf("--only");
  const only = onlyAt >= 0 ? process.argv[onlyAt + 1] : null;
  let prev = { pages: {} };
  try { prev = JSON.parse(fs.readFileSync(OUT, "utf8")); } catch (e) { /* first run */ }
  const pages = {};
  let ok = 0, lists = 0;
  for (const p of reg) {
    if (only && p.id !== only) continue;
    const rec = { dest: p.dest, url: p.url, kind: p.kind, ok: false, checkedAt: new Date().toISOString().replace(/\.\d+Z$/, "Z") };
    try {
      const text = await readPage(p);
      if (DUMP) { fs.mkdirSync(DUMP, { recursive: true }); fs.writeFileSync(path.join(DUMP, `${p.id}.txt`), text); }
      rec.ok = text.length > 200;
      rec.chars = text.length;
      rec.countriesOnPage = extractCountries(text, p.lang, p.dest).length;
      if (p.status) {
        const part = slice(text, p.start, p.end);
        if (part == null) rec.error = "list start marker not found (page changed?)";
        else { rec.status = p.status; rec.countries = extractCountries(listText(part), p.lang, p.dest); lists++; }
      }
      if (rec.ok) ok++;
      if (rec.ok && p.blocked) console.log(`  ${p.id} is readable again: remove its "blocked" field in data/official-pages.json`);
    } catch (e) {
      rec.error = String(e.message || e).slice(0, 120);
      // Keep the last good list so one failed read does not drop a source for the day.
      const old = prev.pages && prev.pages[p.id];
      if (old && old.countries) Object.assign(rec, { status: old.status, countries: old.countries, staleSince: old.staleSince || rec.checkedAt, ok: true });
    }
    pages[p.id] = rec;
    console.log(`${rec.ok ? "ok  " : "FAIL"} ${p.id} ${rec.error || ""} ${rec.countries ? `${rec.status} ${rec.countries.length}` : rec.countriesOnPage != null ? `(${rec.countriesOnPage} names)` : ""}`);
    await new Promise((r) => setTimeout(r, 700));
  }
  console.log(`official pages: ${reg.length} in registry, ${ok} read, ${lists} read as lists`);
  if (!DRY && !only) fs.writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString().replace(/\.\d+Z$/, "Z"), pages }, null, 1) + "\n");
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { extractCountries, listText, pageText, slice, loadRegistry };
