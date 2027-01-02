// behaviour-report.js: what visitors look at, for how long, and what they click (assets/page-stats.js).
//
//   node tools/behaviour-report.js              the last 7 full days (UTC)
//   node tools/behaviour-report.js --days 28    another window
//   node tools/behaviour-report.js --today      today so far, straight from the single page views
//   node tools/behaviour-report.js --type "country pages"   every section and click of one page type
//   node tools/behaviour-report.js --rollup     turn finished days into daily totals, delete page views older than 90 days
//
// .github/workflows/daily-report.yml runs --rollup every morning and keeps the 7 and 28 day text in the draft
// release "behaviour-report", so a cloud session without keys can read it:
//   gh api "repos/Uygara/atlas-visa-globe/releases?per_page=100" --jq '.[]|select(.name=="behaviour-report").body'
//
// Firestore: pagestats/{id} = one page view (90 days), pagestats_daily/{YYYY-MM-DD} = { json } totals (kept).
// The single documents come from the open web, so every value is checked again here.
// Credentials: FIREBASE_SERVICE_ACCOUNT or .secrets/firebase-admin.json. Plain Node, no packages.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const DB = "projects/travelnow-a0cf3/databases/(default)/documents";
const API = "https://firestore.googleapis.com/v1/";
const DAY = 864e5, KEEP_DAYS = 90, MAX_READ = 20000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const b64 = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");

// ---- Page types: one line for the 199 country pages instead of 199 lines ----
function typeOf(p) {
  const q = p.replace(/^\/tr(?=\/)/, "").replace(/index\.html$/, "");
  if (q === "/") return "map (home)";
  if (/^\/visa\/[a-z]{2}\/[a-z]{2}\/?$/.test(q)) return "pair pages";
  if (/^\/visa\/[a-z]{2}\/?$/.test(q)) return "country pages";
  if (/^\/passport\/[a-z]{2}\/?$/.test(q)) return "passport pages";
  if (/^\/guides\/[^/]+\/?$/.test(q)) return "guides";
  return q.endsWith("/") || /\.[a-z]+$/.test(q) ? q : q + "/";
}
const labelOf = (l) => { const i = l.indexOf(">"); const a = l.slice(0, i), b = l.slice(i + 1); return a + ">" + (b[0] === "/" ? typeOf(b) : b); };

// ---- Totals ----
const blank = () => ({ views: 0, silent: 0, from: {}, dev: {}, lang: {}, flow: {}, pages: {}, picks: {}, types: {} });
const blankType = () => ({ v: 0, s: 0, left: 0, clicked: 0, depth: 0, firstSum: 0, firstN: 0, b: [0, 0, 0, 0, 0], sec: {}, clk: {}, fst: {} });
const add = (m, k, n) => { m[k] = (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : 0) + n; };
const own = (m, k, make) => (Object.prototype.hasOwnProperty.call(m, k) ? m[k] : (m[k] = make()));
const int = (x, hi) => (Number.isFinite(+x) ? Math.max(-1, Math.min(hi, Math.round(+x))) : 0);

function aggregate(views) {
  const T = blank();
  for (const r of views) {
    if (!/^\/[A-Za-z0-9/_.-]{0,119}$/.test(r.page || "")) continue;
    // No scroll, pointer or key at all: a background tab or a bot. Counted, but kept out of the behaviour numbers.
    if (!r.act) { if (r.part === 0) T.silent++; continue; }
    const secs = Math.max(0, int(r.secs, 1800)), type = typeOf(r.page), t = own(T.types, type, blankType);
    const clicks = String(r.clicks || "").split("|").filter((c) => /^[a-z_-]{1,20}>[A-Za-z0-9/_.:-]{1,120}$/.test(c)).slice(0, 40);
    t.s += secs;
    const pg = own(T.pages, r.page, () => [0, 0]); pg[1] += secs;
    if (r.part === 0) {
      T.views++; t.v++; pg[0]++;
      t.depth += Math.max(0, int(r.depth, 100));
      t.b[secs < 10 ? 0 : secs < 30 ? 1 : secs < 60 ? 2 : secs < 180 ? 3 : 4]++;
      if (clicks.length) { t.clicked++; add(t.fst, labelOf(clicks[0]), 1); } else if (secs < 10) t.left++;
      if (int(r.first, 1800) >= 0) { t.firstSum += int(r.first, 1800); t.firstN++; }
      const f = String(r.from || "direct");
      if (f[0] === "/") { if (/^\/[A-Za-z0-9/_.-]{0,119}$/.test(f)) { add(T.flow, typeOf(f) + " > " + type, 1); add(T.from, "this site", 1); } }
      else if (/^(direct|search|ai|social|other|site)$/.test(f)) add(T.from, f, 1);
      if (/^(phone|tablet|desktop)$/.test(r.dev)) add(T.dev, r.dev, 1);
      if (/^[a-z]{2}$/.test(r.lang)) add(T.lang, r.lang, 1);
    }
    for (const x of String(r.sec || "").split("|")) {
      const m = /^([a-z0-9-]{1,40}):(\d{1,4}):([01])$/.exec(x); if (!m) continue;
      const s = own(t.sec, m[1], () => [0, 0]); s[0] += +m[3]; s[1] += Math.min(1800, +m[2]);
    }
    for (const c of clicks) if (/^(country_open|passport_select)>/.test(c)) add(T.picks, c.replace(/-(map|search)$/, ""), 1); else add(t.clk, labelOf(c), 1);
  }
  return T;
}
// Keep a day's totals small (a Firestore document holds 1 MB): only the largest entries of each list.
function trim(T) {
  const top = (m, n, f) => Object.fromEntries(Object.entries(m).sort((a, b) => f(b[1]) - f(a[1])).slice(0, n));
  T.pages = top(T.pages, 400, (x) => x[0]); T.flow = top(T.flow, 150, (x) => x); T.picks = top(T.picks, 200, (x) => x);
  T.types = top(T.types, 80, (x) => x.v);
  for (const t of Object.values(T.types)) { t.sec = top(t.sec, 60, (x) => x[1]); t.clk = top(t.clk, 80, (x) => x); t.fst = top(t.fst, 40, (x) => x); }
  return T;
}
function merge(list) {
  const into = (a, b) => { for (const [k, v] of Object.entries(b)) {
    if (typeof v === "number") add(a, k, v); else into(own(a, k, () => (Array.isArray(v) ? v.map(() => 0) : {})), v); } return a; };
  return list.reduce((a, b) => into(a, b), blank());
}

// ---- Text ----
const top = (m, n, f = (x) => x) => Object.entries(m).sort((a, b) => f(b[1]) - f(a[1])).slice(0, n);
const pc = (a, b) => (b ? Math.round(a / b * 100) : 0) + "%";
const list = (m, n) => top(m, n).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
function typeLines(name, t, deep) {
  const n = deep ? 60 : 6, L = [];
  L.push(`${name}: ${t.v} views, ${t.v ? Math.round(t.s / t.v) : 0} s average, ${pc(t.clicked, t.v)} clicked something, ${pc(t.left, t.v)} left within 10 s without a click`);
  L.push(`  time on page (<10 s, 10-30, 30-60, 1-3 min, longer): ${t.b.join(", ")}; scrolled to ${t.v ? Math.round(t.depth / t.v) : 0}% on average` + (t.firstN ? `; first click after ${Math.round(t.firstSum / t.firstN)} s` : ""));
  L.push("  looked at: " + (top(t.sec, n, (x) => x[1]).map(([k, x]) => `${k} ${x[1]} s (${pc(x[0], t.v)} reached it)`).join(", ") || "nothing recorded"));
  const real = Object.fromEntries(Object.entries(t.clk).filter(([k]) => !k.startsWith("nothing>")));
  const dead = Object.fromEntries(Object.entries(t.clk).filter(([k]) => k.startsWith("nothing>")).map(([k, v]) => [k.slice(8), v]));
  L.push("  clicked: " + list(real, n));
  L.push("  first click: " + list(t.fst, deep ? 20 : 3));
  if (Object.keys(dead).length) L.push("  clicked but nothing is there: " + list(dead, deep ? 20 : 4));
  return L;
}
function compose(T, title, only) {
  const L = [title];
  if (!T.views) return L.concat("No page views recorded" + (T.silent ? ` (${T.silent} without any scroll, pointer or key).` : ".")).join("\n");
  const secs = Object.values(T.types).reduce((s, t) => s + t.s, 0);
  L.push(`${T.views} page views by people, ${Math.round(secs / T.views)} s average. Another ${T.silent} views had no scroll, pointer or key (background tabs or bots) and are left out.`);
  if (T.views < 100) L.push("Fewer than 100 views: read the percentages as hints, not findings.");
  if (only) return L.concat(T.types[only] ? typeLines(only, T.types[only], true) : `No page type "${only}". Known: ${Object.keys(T.types).join(", ")}`).join("\n");
  L.push("came from: " + list(T.from, 6), "screens: " + list(T.dev, 3), "languages: " + list(T.lang, 6));
  L.push("countries and passports chosen on the map: " + list(T.picks, 12));
  L.push("page to page: " + list(T.flow, 10));
  L.push("most time in total: " + top(T.pages, 10, (x) => x[1]).map(([k, x]) => `${k} ${x[1]} s in ${x[0]} views`).join(", "), "");
  for (const [k, t] of top(T.types, 10, (x) => x.v)) L.push(...typeLines(k, t, false), "");
  return L.join("\n").trim();
}
// One line for the owner's Turkish morning mail.
const TR = { "map (home)": "harita", "country pages": "ülke sayfaları", "pair pages": "pasaport-ülke sayfaları", "passport pages": "pasaport sayfaları", guides: "rehberler" };
function morningLine(T) {
  if (!T || !T.views) return "";
  const ts = Object.entries(T.types), sum = (f) => ts.reduce((s, [, t]) => s + f(t), 0);
  const [name, t] = ts.sort((a, b) => b[1].s - a[1].s)[0];
  return `Sayfa kullanımı (dün): ${T.views} sayfa, ortalama ${Math.round(sum((x) => x.s) / T.views)} sn; %${Math.round(sum((x) => x.clicked) / T.views * 100)} bir yere tıkladı. En uzun bakılan: ${TR[name] || name} (${Math.round(t.s / 60)} dk).`;
}

// ---- Firestore ----
async function token() {
  const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || fs.readFileSync(path.join(ROOT, ".secrets", "firebase-admin.json"), "utf8"));
  const now = Math.floor(Date.now() / 1000);
  const unsigned = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(unsigned).sign(sa.private_key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + unsigned + "." + sig });
  const j = await r.json();
  if (!j.access_token) throw new Error("token: " + JSON.stringify(j).slice(0, 160));
  return j.access_token;
}
async function call(tok, url, body, method) {
  const r = await fetch(API + url, { method: method || (body ? "POST" : "GET"), headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 404) return null;
  const j = await r.json();
  if (!r.ok) throw new Error("firestore " + r.status + ": " + JSON.stringify(j).slice(0, 200));
  return j;
}
const plain = (f) => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue : v.stringValue !== undefined ? v.stringValue : v.timestampValue]));
// Page views between two moments, oldest first; names only when `bare`.
async function rawViews(tok, a, b, bare) {
  const out = [];
  let from = new Date(a).toISOString(), after = null;
  while (out.length < MAX_READ) {
    const q = { from: [{ collectionId: "pagestats" }], limit: 1000, orderBy: [{ field: { fieldPath: "at" } }, { field: { fieldPath: "__name__" } }],
      where: { compositeFilter: { op: "AND", filters: [
        { fieldFilter: { field: { fieldPath: "at" }, op: "GREATER_THAN_OR_EQUAL", value: { timestampValue: from } } },
        { fieldFilter: { field: { fieldPath: "at" }, op: "LESS_THAN", value: { timestampValue: new Date(b).toISOString() } } }] } } };
    if (bare) q.select = { fields: [{ fieldPath: "at" }] };
    if (after) q.startAt = { before: false, values: [{ timestampValue: after.at }, { referenceValue: after.name }] };
    const rows = (await call(tok, DB + ":runQuery", { structuredQuery: q })).filter((r) => r.document);
    for (const r of rows) out.push(Object.assign({ _name: r.document.name }, plain(r.document.fields)));
    if (rows.length < 1000) break;
    const d = rows[rows.length - 1].document; after = { at: d.fields.at.timestampValue, name: d.name };
  }
  return out;
}
async function daily(tok, d) {
  const doc = await call(tok, `${DB}/pagestats_daily/${d}`);
  return doc ? JSON.parse(doc.fields.json.stringValue) : null;
}
async function rollup(tok) {
  const midnight = Date.parse(iso(Date.now())), done = [];
  for (let n = 10; n >= 1; n--) {
    const d = iso(midnight - n * DAY);
    if (await daily(tok, d)) continue;
    const views = await rawViews(tok, midnight - n * DAY, midnight - (n - 1) * DAY);
    const T = trim(aggregate(views));
    if (views.length >= MAX_READ) T.cut = 1;
    await call(tok, `${DB}/pagestats_daily/${d}`, { fields: { json: { stringValue: JSON.stringify(T) } } }, "PATCH");
    done.push(`${d} (${views.length})`);
  }
  const old = await rawViews(tok, 0, midnight - KEEP_DAYS * DAY, true);
  for (let i = 0; i < old.length; i += 400) await call(tok, DB + ":commit", { writes: old.slice(i, i + 400).map((r) => ({ delete: r._name })) });
  return `daily totals written: ${done.join(", ") || "none"}; page views deleted after ${KEEP_DAYS} days: ${old.length}`;
}
async function lastDays(tok, n) {
  const midnight = Date.parse(iso(Date.now())), got = [];
  for (let i = n; i >= 1; i--) { const T = await daily(tok, iso(midnight - i * DAY)); if (T) got.push(T); }
  return merge(got);
}
async function yesterdayLine() { const tok = await token(); return morningLine(await daily(tok, iso(Date.now() - DAY))); }

module.exports = { typeOf, aggregate, trim, merge, compose, morningLine, yesterdayLine };
if (require.main === module) (async () => {
  const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const tok = await token();
  if (process.argv.includes("--rollup")) return console.log(await rollup(tok));
  if (process.argv.includes("--today")) return console.log(compose(aggregate(await rawViews(tok, Date.parse(iso(Date.now())), Date.now())), "Visitor behaviour today (UTC), so far", arg("--type")));
  const n = Math.min(365, Number(arg("--days")) || 7);
  console.log(compose(await lastDays(tok, n), `Visitor behaviour, last ${n} full days to ${iso(Date.now() - DAY)} (UTC)`, arg("--type")));
})().catch((e) => { console.error("behaviour-report: " + e.message); process.exit(1); });
