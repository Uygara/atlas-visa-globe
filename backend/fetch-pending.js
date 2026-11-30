// fetch-pending.js — register of visa agreements that are signed but not yet in force.
//
// Why: the Jordan ↔ Azerbaijan visa exemption (signed 8 Jul 2026) sat in the "Future changes"
// table of Wikipedia's "Visa policy of Azerbaijan" for five months. When it entered into force
// on 22 Nov 2026 the news was in Azerbaijani, Russian and Arabic the same day, but the
// requirements table we scrape was edited only on 29 Nov. A list of pending agreements tells
// the rule watch (watch-sources.js) exactly which country pairs to search news for, in the
// languages of both countries, so such a change is caught the day it happens.
//
// Reads every "Visa policy of …" page that has a "Future changes" (or "Upcoming changes")
// section and writes data/pending-changes.json:
//   pairs: [{ a, b, passports: "ordinary" | "non-ordinary", passportsText, signed, refs, pages }]
//          a/b are ISO2 codes, sorted; "ordinary" covers "All" and "Ordinary" rows.
//   notes: [{ dest, countries, date, text, page }]   prose lines (planned unilateral changes)
// It never touches visa data. Usage: node fetch-pending.js [--dry-run]

const fs = require("fs");
const path = require("path");
const { wikitext, search } = require("./wiki-revisions.js");
const { nameToIso } = require("./fetch-variants.js");

const OUT = path.join(__dirname, "..", "data", "pending-changes.json");
const DRY = process.argv.includes("--dry-run");
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august",
  "september", "october", "november", "december"];

function isoDate(text) {
  const t = String(text || "");
  let m = t.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (m && MONTHS.includes(m[2].toLowerCase())) {
    return `${m[3]}-${String(MONTHS.indexOf(m[2].toLowerCase()) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  m = t.match(/([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/);
  if (m && MONTHS.includes(m[1].toLowerCase())) {
    return `${m[3]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  }
  m = t.match(/([A-Za-z]+)\s+(\d{4})/);
  if (m && MONTHS.includes(m[1].toLowerCase())) return `${m[2]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}`;
  m = t.match(/\b(19|20)\d{2}\b/);
  return m ? m[0] : null;
}

// Plain text of a wikitext fragment: refs, templates' markup and links reduced to their words.
function plain(w) {
  return String(w || "")
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[\s\S]*?<\/ref>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\{\{(?:flag(?:country|icon|deco)?|flagu)\|([^}|]+)[^}]*\}\}/gi, "$1")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, "$1")
    .replace(/\[https?:\/\/\S+\s([^\]]+)\]/g, "$1")
    .replace(/'''?/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function flagsIn(w) {
  const out = [];
  const s = String(w || "").replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "");
  for (const m of s.matchAll(/\{\{(?:flag(?:country|icon|deco)?|flagu)\|([^}|]+)/gi)) out.push(m[1].trim());
  return out;
}

function refsIn(w) {
  const out = [];
  for (const m of String(w || "").matchAll(/url\s*=\s*(https?:\/\/[^\s|}]+)/gi)) out.push(m[1]);
  for (const m of String(w || "").matchAll(/<ref[^>]*>\s*\[?(https?:\/\/[^\s\]<]+)/gi)) out.push(m[1]);
  return [...new Set(out)];
}

// The "Future changes" section of a page (any heading level) up to the next heading of the
// same or a higher level.
function futureSection(text) {
  const lines = String(text || "").split("\n");
  let start = -1, level = 0;
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^(={2,6})\s*([^=]+?)\s*\1\s*$/);
    if (!h) continue;
    if (start < 0) {
      if (/future changes|upcoming changes|not yet in force|pending agreements/i.test(h[2])) { start = i; level = h[1].length; }
    } else if (h[1].length <= level) {
      return lines.slice(start + 1, i).join("\n");
    }
  }
  return start < 0 ? "" : lines.slice(start + 1).join("\n");
}

function passportsKind(t) {
  if (/\b(all|ordinary|regular|normal)\b/i.test(t)) return "ordinary";
  if (/diplomatic|official|service|special|public affairs/i.test(t)) return "non-ordinary";
  return null;
}

// Parse one page's section into agreement rows and prose notes.
function parseSection(destIso, page, section) {
  const rows = [], notes = [];
  if (!section) return { rows, notes };
  // Tables: rows are separated by "|-".
  const tables = section.match(/\{\|[\s\S]*?\n\|\}/g) || [];
  for (const tbl of tables) {
    for (const raw of tbl.split(/\n\|-[^\n]*/).slice(1)) {
      const flags = flagsIn(raw);
      if (!flags.length) continue;
      const cells = raw.split(/\n[|!]|\|\|/).map((c) => c.trim()).filter((c) => c && c !== "}" && !/^\|?\}$/.test(c));
      const other = cells.filter((c) => !/\{\{flag/i.test(c)).map(plain).filter(Boolean);
      const passportsText = other.find((c) => passportsKind(c)) || "";
      const dateCell = other.find((c) => c !== passportsText && isoDate(c)) || "";
      const note = other.filter((c) => c !== passportsText && c !== dateCell).join("; ");
      for (const name of flags) {
        const iso = nameToIso(name);
        if (!iso || iso === destIso) continue;
        rows.push({ dest: destIso, nat: iso, passports: passportsKind(passportsText) || "unknown",
          passportsText: passportsText.slice(0, 80), signed: isoDate(dateCell), note: note.slice(0, 200),
          refs: refsIn(raw), page });
      }
    }
  }
  // Prose outside tables: lines that name a date (a planned change), kept as leads.
  const prose = section.replace(/\{\|[\s\S]*?\n\|\}/g, "");
  for (const line of prose.split("\n")) {
    const text = plain(line.replace(/^[*#:]+\s*/, ""));
    if (text.length < 30 || !isoDate(text)) continue;
    if (/have not yet (been ratified|entered into force)|has signed visa exemption agreements with the following/i.test(text)) continue;
    const countries = [...new Set(flagsIn(line).map(nameToIso).filter(Boolean))];
    notes.push({ dest: destIso, countries, date: isoDate(text), text: text.slice(0, 300), page });
  }
  return { rows, notes };
}

// Merge rows from both sides of an agreement into one pair entry.
function toPairs(rows) {
  const byKey = new Map();
  for (const r of rows) {
    const [a, b] = [r.dest, r.nat].sort();
    const key = `${a}-${b}-${r.passports}`;
    const cur = byKey.get(key);
    if (!cur) {
      byKey.set(key, { a, b, passports: r.passports, passportsText: r.passportsText, signed: r.signed,
        note: r.note || undefined, refs: r.refs.slice(0, 3), pages: [r.page] });
    } else {
      if (!cur.pages.includes(r.page)) cur.pages.push(r.page);
      cur.refs = [...new Set(cur.refs.concat(r.refs))].slice(0, 3);
      if (!cur.signed || (r.signed && r.signed > cur.signed)) cur.signed = r.signed;
    }
  }
  return [...byKey.values()].sort((x, y) => (y.signed || "").localeCompare(x.signed || "") || `${x.a}${x.b}`.localeCompare(`${y.a}${y.b}`));
}

function destFromTitle(title) {
  const name = title.replace(/^Visa policy of\s+/i, "").replace(/^the\s+/i, "");
  if (/mainland China/i.test(name)) return "CN";
  return nameToIso(name);
}

async function fetchPending() {
  const titles = (await search('intitle:"Visa policy of" "Future changes"'))
    .concat(await search('intitle:"Visa policy of" "Upcoming changes"'))
    .filter((t, i, a) => /^Visa policy of /.test(t) && a.indexOf(t) === i);
  if (titles.length < 10) throw new Error(`only ${titles.length} pages found; Wikipedia search may be failing`);
  const texts = await wikitext(titles);
  const rows = [], notes = [];
  for (const t of titles) {
    const dest = destFromTitle(t);
    if (!dest || !texts[t]) continue;
    const r = parseSection(dest, t.replace(/ /g, "_"), futureSection(texts[t].text));
    rows.push(...r.rows); notes.push(...r.notes);
  }
  return { generated: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
    source: "Wikipedia, 'Future changes' sections of the 'Visa policy of …' pages",
    pages: titles.length, pairs: toPairs(rows), notes };
}

async function main() {
  const res = await fetchPending();
  const ord = res.pairs.filter((p) => p.passports === "ordinary").length;
  console.log(`pending: ${res.pages} pages, ${res.pairs.length} agreements (${ord} for ordinary passports), ${res.notes.length} notes`);
  if (res.pairs.length < 20) { console.log("too few rows parsed; keeping the previous file"); process.exit(DRY ? 0 : 1); }
  if (DRY) { console.log(JSON.stringify(res.pairs.slice(0, 10), null, 1)); return; }
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1) + "\n");
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { fetchPending, futureSection, parseSection, toPairs, isoDate, plain, OUT };
