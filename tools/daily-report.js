// daily-report.js: the owner's morning summary of yesterday on travelnow.info, in Turkish.
// Each figure is yesterday against the average of the 7 days before it.
//
//   node tools/daily-report.js           plain text
//   node tools/daily-report.js --json    { date, text, data } as one JSON line
//
// .github/workflows/daily-report.yml runs it every morning and keeps the result in a draft release
// (drafts are visible only to people with write access; the repository is public). A scheduled Claude
// task reads that draft and emails it to the owner.
//
// Sources: GA4 Data API, Cloudflare Web Analytics (optional), Firestore via tools/usage-report.js.
// Credentials: FIREBASE_SERVICE_ACCOUNT env var or .secrets/firebase-admin.json; Cloudflare token from
// CLOUDFLARE_ANALYTICS_TOKEN or .secrets/cloudflare-token.txt. A source that fails is named in the text.
// Plain Node, no packages.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const behaviour = require("./behaviour-report.js");

const ROOT = path.resolve(__dirname, "..");
const GA_PROPERTY = "540889655";
const CF_ACCOUNT = "a012b43ae2b6efe6430dbbf8a0209595";
const CF_SITE_TAG = "fb6af855fdef4b4aa222fb280e294432";
const b64 = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");

function serviceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  return JSON.parse(fs.readFileSync(path.join(ROOT, ".secrets", "firebase-admin.json"), "utf8"));
}
async function googleToken(scope) {
  const sa = serviceAccount();
  const now = Math.floor(Date.now() / 1000);
  const unsigned = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: sa.client_email, scope, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(unsigned).sign(sa.private_key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + unsigned + "." + sig });
  const j = await r.json();
  if (!j.access_token) throw new Error("token: " + JSON.stringify(j).slice(0, 160));
  return j.access_token;
}

// ---- GA4: one row per date (YYYYMMDD in the property's time zone) ----
async function ga4() {
  const tok = await googleToken("https://www.googleapis.com/auth/analytics.readonly");
  const run = async (body) => {
    const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${GA_PROPERTY}:runReport`, {
      method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ dateRanges: [{ startDate: "14daysAgo", endDate: "yesterday" }], limit: 1000 }, body)) });
    const j = await r.json();
    if (!r.ok) throw new Error(r.status + " " + ((j.error && j.error.message) || "").slice(0, 160));
    return j.rows || [];
  };
  const days = {};
  const at = (d) => (days[d] = days[d] || { users: 0, newUsers: 0, returning: 0, sessions: 0, engaged: 0, engageSec: 0, views: 0, sg: 0, ev: {} });
  for (const r of await run({ dimensions: [{ name: "date" }],
    metrics: ["activeUsers", "newUsers", "sessions", "engagedSessions", "userEngagementDuration", "screenPageViews"].map((name) => ({ name })) })) {
    const m = r.metricValues.map((x) => Number(x.value));
    Object.assign(at(r.dimensionValues[0].value), { users: m[0], newUsers: m[1], sessions: m[2], engaged: m[3], engageSec: m[4], views: m[5] });
  }
  for (const r of await run({ dimensions: [{ name: "date" }, { name: "newVsReturning" }], metrics: [{ name: "activeUsers" }] }))
    if (r.dimensionValues[1].value === "returning") at(r.dimensionValues[0].value).returning = Number(r.metricValues[0].value);
  // Singapore: a steady stream of short desktop visits since October 2026, most likely bots.
  for (const r of await run({ dimensions: [{ name: "date" }], metrics: [{ name: "activeUsers" }],
    dimensionFilter: { filter: { fieldName: "country", stringFilter: { value: "Singapore" } } } }))
    at(r.dimensionValues[0].value).sg = Number(r.metricValues[0].value);
  for (const r of await run({ dimensions: [{ name: "date" }, { name: "eventName" }], metrics: [{ name: "eventCount" }],
    dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: ["affiliate_click", "waitlist_cta", "waitlist_signup", "share_answer", "plus_view", "plus_view_tag", "plus_click", "dossier_buy_click", "plus_activated", "file_activated"] } } } }))
    at(r.dimensionValues[0].value).ev[r.dimensionValues[1].value] = Number(r.metricValues[0].value);
  // Which partner: the affiliate_click event carries a "partner" parameter. It is readable only once
  // "partner" is registered as a GA4 custom dimension; until then the split comes from the page.
  let split = "partner";
  let rows;
  try {
    rows = await run({ dimensions: [{ name: "date" }, { name: "customEvent:partner" }], metrics: [{ name: "eventCount" }],
      dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { value: "affiliate_click" } } } });
  } catch (_) {
    split = "page";
    rows = (await run({ dimensions: [{ name: "date" }, { name: "pagePath" }], metrics: [{ name: "eventCount" }],
      dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { value: "affiliate_click" } } } }))
      // iVisa boxes sit on /visa/ pages and in the map's country panel; AXA boxes on the Schengen checklist and calculator.
      .map((r) => ({ dimensionValues: [r.dimensionValues[0], { value: /schengen|calculator/.test(r.dimensionValues[1].value) ? "axa-schengen" : "ivisa" }], metricValues: r.metricValues }));
  }
  for (const r of rows) {
    const p = r.dimensionValues[1].value, e = at(r.dimensionValues[0].value).ev;
    const key = /ivisa/i.test(p) ? "ivisa" : /axa/i.test(p) ? "axa" : "otherPartner";
    e[key] = (e[key] || 0) + Number(r.metricValues[0].value);
  }
  return { days, split };
}

// ---- Cloudflare Web Analytics: cookieless, so it also counts visitors who refused cookies ----
async function cloudflare() {
  let token = process.env.CLOUDFLARE_ANALYTICS_TOKEN || "";
  const f = path.join(ROOT, ".secrets", "cloudflare-token.txt");
  if (!token && fs.existsSync(f)) token = fs.readFileSync(f, "utf8").trim();
  if (!token) return null;
  const since = new Date(Date.now() - 16 * 864e5).toISOString().slice(0, 10);
  const query = `query($a:String!,$f:AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!){viewer{accounts(filter:{accountTag:$a}){
    d:rumPageloadEventsAdaptiveGroups(filter:$f,limit:40){count sum{visits} dimensions{date}}}}}`;
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { a: CF_ACCOUNT, f: { siteTag: CF_SITE_TAG, date_geq: since, bot: 0 } } }) });
  const j = await r.json();
  if (j.errors && j.errors.length) throw new Error(j.errors[0].message.slice(0, 160));
  const out = {};
  for (const x of j.data.viewer.accounts[0].d) out[x.dimensions.date.replace(/-/g, "")] = { visits: x.sum.visits, views: x.count };
  return out;
}

// ---- Firestore: accounts, notification devices, waiting lists (counts only) ----
function firestore() {
  const run = (args) => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, "usage-report.js"), ...args], { encoding: "utf8", timeout: 120000 }).trim().split("\n").pop());
  return { day: run(["--since", new Date(Date.now() - 864e5).toISOString()]), all: run(["--json"]) };
}

// ---- Text ----
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const WEEKDAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const trDate = (ymd) => { const d = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8))); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${WEEKDAYS[d.getUTCDay()]}`; };
const avg = (list, f) => list.length ? list.reduce((s, x) => s + f(x), 0) / list.length : 0;
const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
function trend(now, base) {
  if (!base) return now ? "önceki hafta hiç yoktu" : "değişim yok";
  const p = Math.round((now - base) / base * 100);
  return p === 0 ? "aynı" : (p > 0 ? "+" : "") + p + "%";
}

// Failed GitHub Actions runs in the last 24 hours. GitHub's own failure emails are switched off
// (the owner wants one morning email), so failures are listed here instead.
function ciFailures() {
  const repo = process.env.GITHUB_REPOSITORY || "Uygara/atlas-visa-globe";
  const since = new Date(Date.now() - 864e5).toISOString().slice(0, 19);
  const out = execFileSync("gh", ["api", `repos/${repo}/actions/runs?status=failure&per_page=100&created=>${since}`,
    "--jq", ".workflow_runs[].name"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const n = {};
  for (const name of out.split("\n").filter(Boolean)) n[name] = (n[name] || 0) + 1;
  return n;
}

// ---- Goal gauge (owner, 2026-12-08): how far from the targets, and is the site moving forward? ----
// Visits per day are the measure because revenue is not measurable yet (partner programmes awaiting approval).
// Targets and the visits-to-money conversion are ESTIMATES from docs/TRAFFIC-PLAN.md and the 4 Dec 2026
// gap analysis (travel display ads ~20-30 $ per 1,000 visits, content sites sell for ~30-45x monthly profit).
const BASELINE = { date: "1 Aralık'ta", visits: 50 };
const GOALS = [
  { label: "Mart 2027 hedefi", visits: 150 },
  { label: "Aralık 2027 hedefi", visits: 1000 },
  { label: "Ayda 10.000 $ (tahmini)", visits: 5000 },
  { label: "10 milyon $ satış (tahmini)", visits: 125000 },
];
const bar = (pct) => { const n = Math.max(0, Math.min(10, Math.round(pct / 10))); return "█".repeat(n) + "░".repeat(10 - n); };
const pctText = (p) => p >= 10 ? `%${Math.round(p)}` : p >= 1 ? `%${p.toFixed(1).replace(".", ",")}` : `%${p.toFixed(2).replace(".", ",")}`;
const SPARK = "▁▂▃▄▅▆▇█";
const spark = (vals) => { const mx = Math.max(...vals, 1); return vals.map((v) => SPARK[Math.min(7, Math.round(v / mx * 7))]).join(""); };

function goalBlock(series, source) {
  // series: [{ d: "YYYYMMDD", v: number }] oldest first, ending yesterday
  if (series.length < 7) return [];
  const last7 = series.slice(-7), prev7 = series.slice(-14, -7);
  // Median, not mean: one viral day (191 on 1 Dec) would otherwise swing the direction for a week.
  const med = (l) => { const a = l.map((x) => x.v).sort((p, q) => p - q); return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };
  const now = med(last7), before = prev7.length >= 5 ? med(prev7) : null;
  const L = ["HEDEF GÖSTERGESİ", `Tipik günde ziyaret (son 7 günün ortancası): ${Math.round(now)} (${source})`, ""];
  for (const g of GOALS) L.push(`${bar(now / g.visits * 100)} ${pctText(now / g.visits * 100).padEnd(6)} ${g.label}: günde ${g.visits.toLocaleString("tr-TR")}`);
  L.push("");
  if (before !== null) {
    const ch = before ? Math.round((now - before) / before * 100) : 0;
    L.push(ch > 2 ? `Yön: ▲ İLERİ. Bu hafta geçen haftadan %${ch} fazla (${Math.round(before)} → ${Math.round(now)}).`
      : ch < -2 ? `Yön: ▼ GERİ. Bu hafta geçen haftadan %${-ch} az (${Math.round(before)} → ${Math.round(now)}).`
      : `Yön: ■ YERİNDE. Bu hafta geçen haftayla aynı (${Math.round(before)} → ${Math.round(now)}).`);
  }
  if (source === "Cloudflare") L.push(`Başlangıca göre: ${BASELINE.date} günde ${BASELINE.visits}, şimdi ${Math.round(now)} (${trend(now, BASELINE.visits)}).`);
  const tail = series.slice(-14);
  L.push(`Son ${tail.length} gün: ${spark(tail.map((x) => x.v))}  (en düşük ${Math.min(...tail.map((x) => x.v))}, en yüksek ${Math.max(...tail.map((x) => x.v))})`);
  return L;
}

function compose({ ga, gaErr, cf, cfErr, fs: F, fsErr, ci, ciErr, use, useErr }) {
  const L = [];
  const gaKeys = ga ? Object.keys(ga.days).sort() : [];
  const cfKeys = cf ? Object.keys(cf).sort() : [];
  const date = gaKeys[gaKeys.length - 1] || cfKeys[cfKeys.length - 1] || null;
  // Goal gauge: Cloudflare counts every visitor (no cookie consent needed), GA4 only those who accept.
  const cfSeries = cfKeys.filter((k) => !date || k <= date).map((k) => ({ d: k, v: cf[k].visits }));
  L.push(...(cfSeries.length >= 7 ? goalBlock(cfSeries, "Cloudflare") : goalBlock(gaKeys.map((k) => ({ d: k, v: ga.days[k].users })), "GA4, çerez izni verenler")));
  L.push("");

  L.push("DÜN");
  if (cf && date && cf[date]) L.push(`Ziyaret: ${cf[date].visits} (Cloudflare).`);
  if (ga) {
    const y = ga.days[date];
    const prev = gaKeys.slice(-8, -1).map((k) => ga.days[k]);
    L.push(`Kullanıcı: ${y.users} (GA4), 7 gün ortalaması ${Math.round(avg(prev, (x) => x.users))}. Geri dönen ${y.returning}.` +
      (y.sg > y.users * 0.2 ? ` Bunun ${y.sg} tanesi Singapur'dan, büyük olasılıkla bot; hedef göstergesi bu yüzden Cloudflare'i kullanıyor.` : ""));
    const week = gaKeys.slice(-7).map((k) => ga.days[k]);
    const clicks = [["iVisa", "ivisa"], ["Yanıt paylaşma", "share_answer"]]
      .map(([label, k]) => [label, y.ev[k] || 0, sum(week, (x) => x.ev[k] || 0)]).filter((x) => x[2] > 0);
    // travelnow Plus and the one-time file, step by step (assets/plus-offer.js, plus-page.js, dossier.js).
    const steps = [["pencere", (e) => (e.plus_view || 0) + (e.plus_view_tag || 0)], ["satın alma tıklaması", (e) => (e.plus_click || 0) + (e.dossier_buy_click || 0)],
      ["Plus etkinleştirme", (e) => e.plus_activated || 0], ["dosya etkinleştirme", (e) => e.file_activated || 0]];
    L.push("Satış hunisi (dün / 7 gün): " + steps.map(([l, f]) => `${l} ${f(y.ev)}/${sum(week, (x) => f(x.ev))}`).join(", ") + ".");
    L.push(clicks.length ? "Gelir tıklamaları (dün / 7 gün): " + clicks.map(([l, a, b]) => `${l} ${a}/${b}`).join(", ") + "." : "Gelir tıklaması: son 7 günde yok.");
  } else L.push(`GA4 okunamadı: ${gaErr}`);
  if (use) L.push(use); else if (useErr) L.push(`Sayfa kullanımı okunamadı: ${useErr}`);
  if (F) {
    const a = F.all;
    const rows = [["Randevu alarmı listesi", a.waitlist], ["Travel Pass listesi", a.travelPass], ["Acente talebi", a.agency], ["Yeni hesap", a.accounts], ["Bildirim cihazı", a.devices]]
      .filter(([, x]) => x && !x.error && x.new7d > 0);
    if (rows.length) L.push("Yeni kayıt (7 gün): " + rows.map(([l, x]) => `${l} ${x.new7d}`).join(", ") + ".");
  } else L.push(`Kayıtlar okunamadı: ${fsErr}`);
  if (ci && Object.keys(ci).length) L.push("Başarısız otomatik iş: " + Object.keys(ci).map((k) => `${k} (${ci[k]})`).join(", ") + ".");
  else if (ciErr) L.push(`Otomatik işler okunamadı: ${ciErr}`);
  if (cfErr) L.push(`Cloudflare okunamadı: ${cfErr}`);
  L.push("", "Hedefler ve ziyaret→gelir çevrimi tahmindir; gelir ölçümü ortaklık onayları gelince eklenecek.");
  return { date, text: `travelnow.info · ${date ? trDate(date) : "dün"}\n\n` + L.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
}

module.exports = { compose };
if (require.main === module) (async () => {
  const st = {};
  try { st.ga = await ga4(); } catch (e) { st.gaErr = e.message; }
  try { st.cf = await cloudflare(); } catch (e) { st.cfErr = e.message; }
  try { st.ci = ciFailures(); } catch (e) { st.ciErr = String(e.message).split("\n")[0].slice(0, 160); }
  try { st.use = await behaviour.yesterdayLine(); } catch (e) { st.useErr = String(e.message).slice(0, 160); }
  try { st.fs = firestore(); } catch (e) { st.fsErr = String(e.message).split("\n")[0].slice(0, 200); }
  const { date, text } = compose(st);
  if (process.argv.includes("--json")) console.log(JSON.stringify({ date, made: new Date().toISOString(), text, data: { ga: st.ga || null, cf: st.cf || null } }));
  else console.log(text);
})();
