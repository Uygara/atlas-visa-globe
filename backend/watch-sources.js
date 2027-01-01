// watch-sources.js
// Rule-change watch: reads official visa pages and news searches several times a day and writes a
// report of anything new. It NEVER edits visa data. A person or Claude reads the report (a GitHub
// issue labelled "rule-change", opened by .github/workflows/rule-watch.yml), checks the official
// source and only then changes data/visa-overrides.js. Playbook: docs/RULE-WATCH.md.
//
// Four kinds of source:
//   page    — an official page. Its visible text is stored in backend/watch/<id>.txt; when the text
//             changes, the added and removed lines go into the report.
//   gazette — Türkiye's Official Gazette index of the day; new entries that mention visas or
//             passports go into the report.
//   news    — Google News RSS searches; new headlines go into the report as leads, never as facts.
//   pairs   — agreements that are signed but not yet in force (fetch-pending.js, Wikipedia's
//             "Future changes" tables). Each pair is searched in the news languages of both
//             countries (pair-news.js); a pair that leaves the pending list is reported too.
//             This is what would have caught Jordan ↔ Azerbaijan on 22 Nov 2026 instead of 29 Nov.
//
// Usage: node watch-sources.js            (writes ../watch-report.md only when something is new)
//        node watch-sources.js --dry-run  (prints, writes nothing)

const fs = require("fs");
const path = require("path");
// node-fetch, not the built-in fetch: the Turkish MFA answers 403 to the built-in one from GitHub
// runners, while backend/fetch-advisories.js (node-fetch) reads the same site every day.
const fetch = require("node-fetch");
const pairNews = require("./pair-news.js");

const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(__dirname, "watch");
const STATE = path.join(DIR, "state.json");
const REPORT = path.join(ROOT, "watch-report.md");
const DRY = process.argv.includes("--dry-run");
const UA = "travelnow.info/1.0 (+https://travelnow.info; visa rule watch)";

const PAGES = [
  { id: "tr-mfa-turkish-citizens", name: "Türkiye MFA: visa rules for Turkish citizens",
    url: "https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa" },
  { id: "tr-mfa-foreigners", name: "Türkiye MFA: visa regime for foreigners entering Türkiye",
    url: "https://www.mfa.gov.tr/yabancilarin-tabi-oldugu-vize-rejimi.tr.mfa" },
  { id: "tr-mfa-foreigners-en", name: "Türkiye MFA: visa information for foreigners (EN)",
    url: "https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa" },
  // EU pages (home-affairs.ec.europa.eu, consilium.europa.eu) refuse GitHub runners (404/403); EU
  // changes reach us through the news searches and the Wikipedia edit feed instead.
  { id: "uk-visitor-visa-list", name: "UK: visa nationals list (Immigration Rules Appendix Visitor: Visa national list)",
    url: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-visitor-visa-national-list" },
  { id: "uk-eta", name: "UK: who needs an ETA",
    url: "https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta" },
];

// Government pages per destination (data/official-pages.json, backend/official-pages.js): every
// one is watched here for text changes, on top of the hand-picked pages above.
function registryPages() {
  try {
    return require("./official-pages.js").loadRegistry()
      // `blocked`: the GitHub runner could not read it (403, DNS, JS-only page); official-pages.js retries daily.
      .filter((p) => p.url && !p.blocked && !/\.pdf($|\?)/i.test(p.url))
      // Keep `ignore`: without it the per-page noise filters never ran (issues #67, #72, #86, #90).
      .map((p) => ({ id: `gov-${p.id}`, name: `${p.dest}: ${p.note || p.kind || "official visa page"}`, url: p.url,
        ignore: p.ignore }));
  } catch (e) { return []; }
}

const KEYWORDS = /vize|pasaport|seyahat belgesi|vatandaşlarına|muafiyet/i;

const NEWS = [
  // Wording of entry-into-force announcements, in the languages most such news appears in first.
  { q: '"visa-free" "enters into force" OR "entered into force" OR "comes into effect" OR "takes effect"', hl: "en-US", gl: "US" },
  { q: '"mutual visa exemption" OR "visa waiver agreement" OR "visa-free regime"', hl: "en-US", gl: "US" },
  { q: '"abolishes visa" OR "scraps visa" OR "visa-free entry for" citizens', hl: "en-US", gl: "US" },
  { q: 'безвизовый режим вступил OR вступает в силу', hl: "ru", gl: "RU" },
  { q: 'الإعفاء من التأشيرة حيز التنفيذ', hl: "ar", gl: "AE" },
  { q: '"exemption de visa" OR "suppression des visas" vigueur', hl: "fr", gl: "FR" },
  { q: '"exención de visado" OR "exención de visa" OR "sin visa" vigor', hl: "es-419", gl: "MX" },
  { q: '"isenção de visto" OR "dispensa de visto" vigor', hl: "pt-BR", gl: "BR" },
  { q: '"vize muafiyeti"', hl: "tr", gl: "TR" },
  { q: '"vize zorunluluğu"', hl: "tr", gl: "TR" },
  { q: '"vizesiz" yeni karar', hl: "tr", gl: "TR" },
  { q: '"visa-free" citizens new rule', hl: "en-US", gl: "US" },
  { q: '"visa requirement" citizens introduces OR suspends OR reinstates', hl: "en-US", gl: "US" },
  { q: '"visa exemption" suspended OR extended OR abolished', hl: "en-US", gl: "US" },
];
const NEWS_MAX_AGE_H = 48;
const NEWS_MAX_ITEMS = 15;
// Only headlines that say something changed; "visa-free countries list 2026" articles are not leads.
const NEWS_CHANGE = new RegExp([
  "suspend|reinstat|introduc|abolish|scrap|lift|waive|end[s]? visa|new visa|from (1|\\d+) |into force|into effect|takes? effect|mutual|exempt|visa-free regime|visa-free entry",
  "askıya|kaldır|getir|başlıyor|başladı|sona er|muafiyet(i)? (tanı|uzat)|zorunluluğu|vizesiz",
  "вступ|безвиз|отмен|ввод",            // Russian: enters into force, visa-free, abolish, introduce
  "حيز التنفيذ|إعفاء|إلغاء",               // Arabic: into force, exemption, abolition
  "vigueur|exemption|suppression",        // French
  "vigor|exención|isenção|dispensa|sin visa|sem visto",  // Spanish, Portuguese
].join("|"), "i");
const PAIR_BUDGET = 30;            // pair searches per run; a full pass over all pairs takes about a day
const PAIR_WINDOW = "3d";
const PAIR_MAX_AGE_H = 72;
const PENDING_FILE = path.join(ROOT, "data", "pending-changes.json");

// ── text helpers ───────────────────────────────────────────────────────────
function decode(s) {
  return s
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

// Gambling/casino spam words in Indonesian and English pages that hijackers put on government domains.
const SPAM_LINE = /\b(slot (gacor|thailand|online)|togel|gacor|judi online|situs slot|bandar slot|casino online)\b/i;

// Site chrome that some loads render and others don't (GOV.UK feedback form and manual search box).
// Issue #39 was only these lines; they are never rule text.
const CHROME_LINES = [
  /^Search this manual$/i,
  /^(Do not|Don[’']t) include personal or financial information/i,
  /^This field is for robots only/i,
  /^What were you doing\?$/i,
  /^What went wrong\?$/i,
  /^Is this page useful\?/i,
  /^Report a problem with this page$/i,
  /^Help us improve GOV\.UK/i,
  // GOV.UK "Updated: <date> - See all updates" moves on republishes with no content change
  // (2026-11-30 bump on the visa nationals page had no change note); a real edit changes other lines.
  /See all updates$/i,
  /^Thank you for your feedback$/i,
  /^There is something wrong with this page$/i,
  // Visit counters and "today" stamps that change on every run (issue #54: gov.kz, boca.gov.tw,
  // imi.gov.my, welcometoserbia.gov.rs; #56 visitmalawi bot check). Whole-line matches only, so a real edit still shows.
  /^(Number of views|Counter|Visitors?|Views)\s*[:：]\s*[\d,.\s]+$/i,
  /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s*:\s*\w+ \d{1,2}, \d{4} - \d{1,2}[.:]\d{2}\s*[ap]m$/i,
  /^Last updated:\s*\d{1,2}\.\d{1,2}\.\d{4}\.?$/i,
  // gov.mo republish stamp ("Last modified: 2026-12-17 17:22", issue #98).
  /^Last modified:\s*\d{4}-\d{2}-\d{2} \d{1,2}:\d{2}$/i,
  // WordPress.com footer credit, reworded between loads (palauconsulate.org.uk, issue #156).
  /^(Blog at|Create a free website or blog at) WordPress\.com\.?$/i,
  // Footer copyright years, which all change on 1 January (issue #158: migration.gov.az, ntb.gov.np).
  /^(©|&copy;|\(c\)|Copyright)\s*(©\s*)?\d{4}\b.{0,100}$/i,
  // The same with the owner's name before the year (issue #161: punetejashtme.gov.al).
  /^(©|&copy;|\(c\)|Copyright)\s.{0,80}\b20\d{2}\b.{0,40}$/i,
  // WordPress cookie banner, shown on some loads only (palauconsulate.org.uk, issue #158).
  /^(Privacy & Cookies: This site uses cookies|To find out more, including how to control cookies|Cookie Policy$)/i,
  /^imunify-bot-check$/i,
  // Bare news-feed dates ("4 December 2026"), e.g. the fm.gov.om sidebar (issue #62).
  /^\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/i,
];

// Per-page noise: an entry in data/official-pages.json may carry "ignore": ["<regex>", ...]
// for lines that change with the site's news feed, never with the rule text (whole-line regexes).
function pageFilter(p) {
  const res = (p.ignore || []).map((s) => new RegExp(s, "i"));
  return (l) => !res.some((re) => re.test(l));
}

// Visible text, one block per line. Dates, counters and tokens that change on every load are
// dropped so that only real edits show up.
function htmlToLines(html) {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    // No "form" here: ASP.NET sites such as mfa.gov.tr put the whole page inside one <form>.
    .replace(/<(script|style|noscript|svg|head|nav|footer)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|tr|h[1-6]|table|ul|ol|section|article|dd|dt)>|<br\s*\/?>/gi, "\n")
    .replace(/<\/t[dh]>/gi, " | ")
    .replace(/<[^>]+>/g, " ");
  s = decode(s);
  return s.split("\n")
    .map((l) => l.replace(/\s+/g, " ").replace(/(\s*\|\s*)+$/, "").trim())
    .filter((l) => l.length >= 12 && /[a-zçğıöşü]{3}/i.test(l))
    .filter((l) => !CHROME_LINES.some((re) => re.test(l)));
}

function lineDiff(oldLines, newLines) {
  const a = new Set(oldLines), b = new Set(newLines);
  return { added: newLines.filter((l) => !a.has(l)), removed: oldLines.filter((l) => !b.has(l)) };
}

async function get(url, accept = "text/html") {
  const r = await fetch(url, { timeout: 30000, redirect: "follow",
    headers: { "User-Agent": UA, Accept: accept, "Accept-Language": "tr,en;q=0.8" } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return await r.text();
}

function loadState() {
  try { return JSON.parse(fs.readFileSync(STATE, "utf8")); } catch { return { pages: {}, seen: [] }; }
}

// ── sources ────────────────────────────────────────────────────────────────
async function checkPage(p, st, out) {
  const rec = st.pages[p.id] || (st.pages[p.id] = { fails: 0 });
  const file = path.join(DIR, `${p.id}.txt`);
  let lines;
  try {
    lines = htmlToLines(await get(p.url)).filter(pageFilter(p));
    if (lines.length < 5) throw new Error(`only ${lines.length} text lines`);
    // A hijacked or parked site (ics.gov.sc served a gambling page on 18 Dec 2026) is not a rule
    // change: count it as unreadable and keep the stored baseline.
    if (lines.filter((l) => SPAM_LINE.test(l)).length >= 3) throw new Error("page serves unrelated spam (hijacked or parked site)");
  } catch (e) {
    rec.fails = (rec.fails || 0) + 1;
    rec.lastError = String(e.message || e);
    console.log(`FAIL  ${p.id}: ${rec.lastError} (${rec.fails} in a row)`);
    // Say it once, on the third failure in a row, so a dead link is fixed but never nags.
    if (rec.fails === 3) out.broken.push(`- ${p.name}: ${rec.lastError}, 3 checks in a row. ${p.url}`);
    return;
  }
  rec.fails = 0; delete rec.lastError;
  rec.checked = new Date().toISOString();
  // Filter the stored baseline too, so a newly listed chrome line is not reported as removed.
  const prev = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean)
    .filter((l) => !CHROME_LINES.some((re) => re.test(l))).filter(pageFilter(p)) : null;
  if (!DRY) fs.writeFileSync(file, lines.join("\n") + "\n");
  if (!prev) { console.log(`base  ${p.id}: ${lines.length} lines stored`); return; }
  const d = lineDiff(prev, lines);
  if (!d.added.length && !d.removed.length) { console.log(`same  ${p.id}`); return; }
  rec.changed = rec.checked;
  console.log(`DIFF  ${p.id}: +${d.added.length} -${d.removed.length}`);
  const cap = (arr, sign) => arr.slice(0, 40).map((l) => `${sign} ${l.slice(0, 300)}`).join("\n") +
    (arr.length > 40 ? `\n${sign} … ${arr.length - 40} more lines` : "");
  out.pages.push(`### ${p.name}\n${p.url}\n\n\`\`\`diff\n${[cap(d.removed, "-"), cap(d.added, "+")].filter(Boolean).join("\n")}\n\`\`\``);
}

async function checkGazette(st, out) {
  const now = new Date(Date.now() + 3 * 3600e3); // Türkiye time: the Gazette is dated by it
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const url = `https://www.resmigazete.gov.tr/eskiler/${ymd.slice(0, 4)}/${ymd.slice(4, 6)}/${ymd}.htm`;
  const rec = st.pages.gazette || (st.pages.gazette = { fails: 0 });
  let html;
  try { html = await get(url); } catch (e) {
    try { html = await get("https://www.resmigazete.gov.tr/"); } catch (e2) {
      rec.fails = (rec.fails || 0) + 1;
      console.log(`FAIL  gazette: ${e2.message} (${rec.fails} in a row)`);
      if (rec.fails === 3) out.broken.push(`- Official Gazette: ${e2.message}, 3 checks in a row. ${url}`);
      return;
    }
  }
  rec.fails = 0; rec.checked = new Date().toISOString();
  const seen = new Set(st.seen);
  const hits = [];
  let links = 0;
  // Each entry is a link to the act; keep the link text that mentions visas or passports.
  for (const m of html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const text = decode(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    links++;
    if (text.length < 15 || !KEYWORDS.test(text)) continue;
    const href = new URL(m[1], url).href;
    const key = `rg:${href}`;
    if (seen.has(key)) continue;
    st.seen.push(key);
    hits.push(`- ${text} (${href})`);
  }
  console.log(`gazette ${ymd}: ${links} links, ${hits.length} new visa or passport entries`);
  if (hits.length) out.gazette.push(...hits);
}

async function checkNews(st, out) {
  const seen = new Set(st.seen);
  const cutoff = Date.now() - NEWS_MAX_AGE_H * 3600e3;
  const items = [];
  for (const n of NEWS) {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(n.q + " when:2d")}&hl=${n.hl}&gl=${n.gl}&ceid=${n.gl}:${n.hl.split("-")[0]}`;
    let xml;
    // Google News answers 503 to quick bursts: space the searches and retry once.
    await new Promise((r) => setTimeout(r, 3000));
    try { xml = await get(url, "application/rss+xml"); } catch (e) {
      await new Promise((r) => setTimeout(r, 15000));
      try { xml = await get(url, "application/rss+xml"); } catch (e2) { console.log(`FAIL  news ${n.q}: ${e2.message}`); continue; }
    }
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const pick = (tag) => { const x = m[1].match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return x ? decode(x[1].replace(/<!\[CDATA\[|\]\]>/g, "")).trim() : ""; };
      const title = pick("title"), link = pick("link"), date = Date.parse(pick("pubDate"));
      if (!title || !link || (date && date < cutoff) || !NEWS_CHANGE.test(title)) continue;
      const key = `news:${title.toLowerCase().replace(/\W+/g, " ").trim().slice(0, 120)}`;
      if (seen.has(key)) continue;
      seen.add(key); st.seen.push(key);
      items.push({ title, link, date: date ? new Date(date).toISOString().slice(0, 10) : "" });
    }
  }
  console.log(`news: ${items.length} new headlines`);
  out.news.push(...items.slice(0, NEWS_MAX_ITEMS).map((i) => `- ${i.date} ${i.title} (${i.link})`));
}

// Our current answer for both directions of a pair, so a lead says at once whether data must change.
let resolver = null;
function ourStatus(a, b) {
  try {
    if (!resolver) resolver = require("./changelog.js").loadResolver();
    const st = (p, d) => { const r = resolver(p, d) || {}; return r.status ? `${r.status}${r.days ? " " + r.days + "d" : ""}` : "?"; };
    return `our data: ${a}→${b} ${st(a, b)}, ${b}→${a} ${st(b, a)}`;
  } catch (e) { return "our data: unavailable"; }
}

// Pending agreements: live from Wikipedia, else the copy the daily refresh committed.
async function loadPending() {
  try {
    const res = await require("./fetch-pending.js").fetchPending();
    if (res.pairs.length >= 20) return res;
  } catch (e) { console.log(`pending: live read failed (${e.message}), using the committed file`); }
  try { return JSON.parse(fs.readFileSync(PENDING_FILE, "utf8")); } catch (e) { return null; }
}

const pairKey = (p) => `${p.a}-${p.b}`;

// Destination pages: every run re-reads all "Visa policy of X" pages and compares each page's
// ordinary-passport lists with what this watch saw last time. A passport that newly appears in X's
// visa-free list is how Jordan → Azerbaijan would have shown up the day the page was edited, before
// the passport page caught up. Comparing a page with its own last version is safe even where the
// page's layout misleads the parser (the same misreading on both sides cancels out). A page whose
// lists change by more than DEST_BULK entries at once was most likely restructured: one line, no pairs.
const DEST_BULK = 15;
async function checkDestinationLists(st, out) {
  let res;
  try { res = await require("./fetch-destination-lists.js").fetchAll(); } catch (e) { console.log(`destination lists: ${e.message}`); return; }
  if (res.withLists < 100) { console.log(`destination lists: only ${res.withLists} parsed, not compared`); return; }
  const prev = st.destLists || null;
  const next = {};
  for (const [d, l] of Object.entries(res.dests)) {
    next[d] = { revid: l.revid, vf: Object.keys(l.vf || {}), voa: Object.keys(l.voa || {}), ev: Object.keys(l.ev || {}) };
    const o = prev && prev[d];
    if (!o || o.revid === l.revid) continue;
    const kindOf = (x, p) => ["vf", "voa", "ev"].find((k) => x[k].includes(p)) || null;
    const all = new Set([...o.vf, ...o.voa, ...o.ev, ...next[d].vf, ...next[d].voa, ...next[d].ev]);
    const moves = [];
    for (const p of all) { const a = kindOf(o, p), b = kindOf(next[d], p); if (a !== b) moves.push({ p, a, b }); }
    if (!moves.length) continue;
    const url = `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(l.page)}&diff=${l.revid}&oldid=${o.revid}`;
    if (moves.length > DEST_BULK) { out.destLists.push(`- **${d}** policy page rewritten (${moves.length} entries moved), check by hand: ${url}`); continue; }
    for (const m of moves) {
      const said = (k) => (k ? { vf: "visa-free", voa: "visa on arrival", ev: "eVisa/ETA" }[k] : "not listed");
      out.destLists.push(`- **${m.p}→${d}**: ${said(m.a)} → ${said(m.b)} on the destination page (${url}) · ${ourStatus(m.p, d)}`);
    }
  }
  st.destLists = next;
  console.log(`destination lists: ${Object.keys(next).length} pages compared, ${out.destLists.length} report lines`);
}

async function checkPending(st, out) {
  const pending = await loadPending();
  if (!pending) { console.log("pending: no list"); return []; }
  const ordinary = pending.pairs.filter((p) => p.passports !== "non-ordinary");
  const keys = ordinary.map(pairKey);
  const today = new Date().toISOString().slice(0, 10);
  if (Array.isArray(st.pendingKeys) && st.pendingKeys.length) {
    const before = new Set(st.pendingKeys), now = new Set(keys);
    for (const k of st.pendingKeys) {
      if (now.has(k)) continue;
      const [a, b] = k.split("-");
      out.pending.push(`- **${a}–${b} left Wikipedia's pending list**: likely in force now (or dropped). ${ourStatus(a, b)}`);
      (st.recentlyLeft = st.recentlyLeft || []).push({ a, b, since: today });
    }
    for (const p of ordinary) {
      if (before.has(pairKey(p))) continue;
      out.pending.push(`- New pending agreement ${p.a}–${p.b} (${p.passportsText || p.passports}, signed ${p.signed || "?"}): searched in the news from now on. ${(p.refs || [])[0] || ""}`);
    }
  }
  st.pendingKeys = keys;
  // Pairs that just left the list are searched first for two weeks: that is when the news breaks.
  st.recentlyLeft = (st.recentlyLeft || []).filter((r) => (Date.parse(today) - Date.parse(r.since)) / 864e5 <= 14);
  const left = st.recentlyLeft.map((r) => ({ a: r.a, b: r.b, priority: true }));
  console.log(`pending: ${ordinary.length} pairs for ordinary passports, ${left.length} recently left the list`);
  return left.concat(ordinary);
}

async function checkPairNews(st, out, pairs) {
  if (!pairs.length) return;
  const jobs = [];
  for (const p of pairs) for (const lang of pairNews.langsFor(p.a, p.b)) {
    const q = pairNews.pairQuery(p.a, p.b, lang, PAIR_WINDOW);
    if (q) jobs.push({ ...q, a: p.a, b: p.b, priority: !!p.priority });
  }
  const pri = jobs.filter((j) => j.priority), rest = jobs.filter((j) => !j.priority);
  // Round-robin through the rest so every pair is searched about once a day.
  const start = (st.pairCursor || 0) % Math.max(rest.length, 1);
  const slice = rest.slice(start).concat(rest.slice(0, start)).slice(0, Math.max(PAIR_BUDGET - pri.length, 10));
  st.pairCursor = start + slice.length;
  const seen = new Set(st.seen);
  const cutoff = Date.now() - PAIR_MAX_AGE_H * 3600e3;
  let found = 0, failed = 0;
  for (const j of pri.concat(slice)) {
    // Google News answers 429 to quick series (seen on GitHub runners): space them out.
    await new Promise((r) => setTimeout(r, 5000));
    let xml;
    try { xml = await get(j.url, "application/rss+xml"); } catch (e) {
      await new Promise((r) => setTimeout(r, 30000));
      try { xml = await get(j.url, "application/rss+xml"); } catch (e2) { failed++; continue; }
    }
    for (const it of rssItems(xml)) {
      if (it.date && it.date < cutoff) continue;
      if (!pairNews.VISA_ANY.test(it.title) || !pairNews.mentionsBoth(it.title, j.lang, j.a, j.b)) continue;
      const key = `news:${it.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().slice(0, 120)}`;
      if (seen.has(key)) continue;
      seen.add(key); st.seen.push(key);
      found++;
      out.pairs.push(`- **${j.a}–${j.b}** [${j.lang}] ${it.date ? new Date(it.date).toISOString().slice(0, 10) : ""} ${it.title} (${it.link}) · ${ourStatus(j.a, j.b)}`);
    }
  }
  console.log(`pair news: ${pri.length + slice.length} searches (${failed} failed), ${found} new headlines; cursor ${st.pairCursor}/${rest.length}`);
}

function rssItems(xml) {
  const out = [];
  for (const m of String(xml).matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const pick = (tag) => { const x = m[1].match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return x ? decode(x[1].replace(/<!\[CDATA\[|\]\]>/g, "")).trim() : ""; };
    out.push({ title: pick("title"), link: pick("link"), date: Date.parse(pick("pubDate")) || 0 });
  }
  return out;
}

// Strong disagreements between sources (backend/cross-check.js, run by the daily refresh). Until
// 18 Dec 2026 each was reported once and then forgotten, so ~90 strong conflicts sat unresolved for
// weeks. Now every run lists the backlog, oldest first, until each pair is settled: an override in
// data/visa-overrides.js, or a verdict in data/conflict-reviews.json ("ours-right" with the source).
function checkConflicts(st, out) {
  let cc;
  try { cc = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "cross-check.json"), "utf8")); } catch (e) { return; }
  const first = st.conflictFirstSeen || {};
  const today = new Date().toISOString().slice(0, 10);
  const open = (cc.conflicts || []).filter((c) => c.strong && !c.reviewed);
  // Pairs the map already shows at a stricter official answer (backend/source-conflicts.js) also need settling.
  try {
    const src = fs.readFileSync(path.join(ROOT, "data", "source-conflicts.js"), "utf8");
    const sc = JSON.parse(/window\.SOURCE_CONFLICTS = (\{[\s\S]*?\});\n/.exec(src)[1]);
    for (const [p, m] of Object.entries(sc.rows || {})) for (const [d, c] of Object.entries(m))
      if (!open.some((x) => x.p === p && x.d === d)) open.push({ p, d, published: c.shown, other: c.status, passportPage: c.shown,
        why: `${c.source === "tr-mfa" ? "Turkish MFA list" : "government page"} says ${c.status} (map shows ${c.status} until settled)`, officialUrl: c.url });
  } catch (e) { /* no file yet */ }
  const keys = new Set();
  for (const c of open) { const k = `${c.p}>${c.d}>${c.other}`; keys.add(k); if (!first[k]) first[k] = today; }
  for (const k of Object.keys(first)) if (!keys.has(k)) delete first[k]; // settled or gone
  st.conflictFirstSeen = first;
  // Once a day is enough: the issue gets one backlog list per day, not one per two-hour run.
  if (!open.length || st.conflictsListedOn === today) return;
  st.conflictsListedOn = today;
  open.sort((a, b) => first[`${a.p}>${a.d}>${a.other}`].localeCompare(first[`${b.p}>${b.d}>${b.other}`]) || (!!b.officialUrl - !!a.officialUrl));
  const age = (k) => Math.round((Date.parse(today) - Date.parse(first[k])) / 86400000);
  out.conflicts.push(`${open.length} strong conflicts are not settled. Work the oldest ten in every run: read the official source, then add an override or a verdict in data/conflict-reviews.json.`);
  for (const c of open.slice(0, 10)) {
    const k = `${c.p}>${c.d}>${c.other}`;
    const where = c.officialUrl ? c.officialUrl : c.destPage ? `https://en.wikipedia.org/wiki/${c.destPage}` : "";
    out.conflicts.push(`- **${c.p}→${c.d}** (open ${age(k)} d): we show ${c.published}${c.days ? " " + c.days + "d" : ""} (passport page ${c.passportPage}); ${c.why}${c.destNewer ? ", and that page was edited more recently" : ""}. ${where}`);
  }
}

// ── main ───────────────────────────────────────────────────────────────────
async function main() {
  if (!DRY) fs.mkdirSync(DIR, { recursive: true });
  const st = loadState();
  const first = !Object.keys(st.pages).length;
  const out = { pages: [], gazette: [], news: [], broken: [], pending: [], pairs: [], conflicts: [], destLists: [] };
  checkConflicts(st, out);
  if (!process.argv.includes("--no-dest")) await checkDestinationLists(st, out);
  const seenIds = new Set(PAGES.map((p) => p.url));
  for (const p of PAGES.concat(registryPages().filter((p) => !seenIds.has(p.url)))) await checkPage(p, st, out);
  await checkGazette(st, out);
  await checkNews(st, out);
  if (!process.argv.includes("--no-pairs")) await checkPairNews(st, out, await checkPending(st, out));
  st.seen = st.seen.slice(-3000);
  if (!DRY) fs.writeFileSync(STATE, JSON.stringify(st, null, 1) + "\n");

  // The first run only stores the baseline; old headlines are not news.
  if (first) { console.log("first run: baseline stored, no report"); return; }
  const parts = [];
  if (out.pairs.length) parts.push(`## Signed agreements in the news (highest priority: these pairs are known to be coming)\n\n${out.pairs.slice(0, 30).join("\n")}`);
  if (out.destLists.length) parts.push(`## Destination pages changed their lists (Wikipedia "Visa policy of …", usually edited first)\n\n${out.destLists.slice(0, 40).join("\n")}`);
  if (out.conflicts.length) parts.push(`## Sources disagree (cross-check: confirm on the official source, fix the wrong side)\n\n${out.conflicts.join("\n")}`);
  if (out.pending.length) parts.push(`## Pending-agreement list changed (Wikipedia "Future changes")\n\n${out.pending.join("\n")}`);
  if (out.pages.length) parts.push(`## Official pages that changed\n\n${out.pages.join("\n\n")}`);
  if (out.gazette.length) parts.push(`## Official Gazette (Türkiye): new visa or passport entries\n\n${out.gazette.join("\n")}`);
  if (out.news.length) parts.push(`## News leads (not a source: confirm on an official page first)\n\n${out.news.join("\n")}`);
  if (out.broken.length) parts.push(`## Watched pages that could not be read\n\n${out.broken.join("\n")}`);
  if (!parts.length) { console.log("nothing new"); return; }
  const body = `Rule watch, ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. ` +
    `Follow docs/RULE-WATCH.md: confirm each change on the official page, then add it to data/visa-overrides.js ` +
    `with the source and a check in tools/audit-data.js. Close this issue when done or when nothing applies.\n\n` +
    parts.join("\n\n") + "\n";
  if (DRY) console.log(body); else fs.writeFileSync(REPORT, body);
  console.log(`report: ${out.destLists.length} destination-list moves, ${out.conflicts.length} conflicts, ${out.pairs.length} pair leads, ${out.pending.length} pending changes, ${out.pages.length} pages, ${out.gazette.length} gazette, ${out.news.length} news, ${out.broken.length} broken`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { checkDestinationLists, htmlToLines, registryPages, lineDiff, rssItems, NEWS_CHANGE, checkPending, checkPairNews, get };
