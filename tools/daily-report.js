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
      body: JSON.stringify(Object.assign({ dateRanges: [{ startDate: "8daysAgo", endDate: "yesterday" }], limit: 1000 }, body)) });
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
    dimensionFilter: { filter: { fieldName: "eventName", inListFilter: { values: ["affiliate_click", "waitlist_cta", "waitlist_signup", "share_answer"] } } } }))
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
  const since = new Date(Date.now() - 9 * 864e5).toISOString().slice(0, 10);
  const query = `query($a:String!,$f:AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!){viewer{accounts(filter:{accountTag:$a}){
    d:rumPageloadEventsAdaptiveGroups(filter:$f,limit:20){count sum{visits} dimensions{date}}}}}`;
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
const r1 = (n) => Math.round(n * 10) / 10;
const avg = (list, f) => list.length ? list.reduce((s, x) => s + f(x), 0) / list.length : 0;
const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
function trend(now, base) {
  if (!base) return now ? "önceki hafta hiç yoktu" : "değişim yok";
  const p = Math.round((now - base) / base * 100);
  return p === 0 ? "aynı" : (p > 0 ? "+" : "") + p + "%";
}
const secs = (s) => { s = Math.round(s); return s >= 60 ? `${Math.floor(s / 60)} dk ${s % 60} sn` : `${s} sn`; };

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

function compose({ ga, gaErr, cf, cfErr, fs: F, fsErr, ci, ciErr }) {
  const L = [];
  let date = null;
  if (ga) {
    const keys = Object.keys(ga.days).sort();
    date = keys[keys.length - 1];
    const y = ga.days[date];
    const prev = keys.slice(-8, -1).map((k) => ga.days[k]);
    const per = (x) => x.users ? x.engageSec / x.users : 0;
    const ret = (x) => x.users ? x.returning / x.users * 100 : 0;
    const eng = (x) => x.sessions ? x.engaged / x.sessions * 100 : 0;
    L.push(`Ziyaretçi: ${y.users} kullanıcı (yeni ${y.newUsers}). 7 gün ortalaması ${r1(avg(prev, (x) => x.users))}, ${trend(y.users, avg(prev, (x) => x.users))}.` +
      (y.sg ? ` Singapur'dan gelen ${y.sg} (büyük olasılıkla bot).` : ""));
    L.push(`Geri dönen: ${y.returning} kişi, oran %${Math.round(ret(y))} (7 gün ort. %${Math.round(avg(prev, ret))}).`);
    L.push(`Kalış: kullanıcı başına ${secs(per(y))} etkin süre (7 gün ort. ${secs(avg(prev, per))}, ${trend(per(y), avg(prev, per))}). Etkileşimli oturum %${Math.round(eng(y))}.`);
    L.push(`Sayfa görüntüleme: ${y.views} (7 gün ort. ${Math.round(avg(prev, (x) => x.views))}).`);
    if (cf && cf[date]) {
      const cprev = keys.slice(-8, -1).map((k) => cf[k]).filter(Boolean);
      L.push(`Cloudflare (çerez izni sormadan sayar): ${cf[date].visits} ziyaret, 7 gün ort. ${Math.round(avg(cprev, (x) => x.visits))}, ${trend(cf[date].visits, avg(cprev, (x) => x.visits))}.`);
    }
    L.push("");
    L.push("Tıklamalar (dün · son 7 gün toplamı):");
    const week = keys.slice(-7).map((k) => ga.days[k]);
    const ev = (k) => `${y.ev[k] || 0} · ${sum(week, (x) => x.ev[k] || 0)}`;
    L.push(`- iVisa'ya giden: ${ev("ivisa")}`);
    L.push(`- AXA sigortaya giden: ${ev("axa")}`);
    L.push(`- Randevu alarmı / Travel Pass butonu: ${ev("waitlist_cta")}`);
    L.push(`- Yanıt paylaşma: ${ev("share_answer")}`);
  } else {
    L.push(`GA4 okunamadı: ${gaErr}`);
  }
  L.push("");
  if (F) {
    const d = F.day, a = F.all;
    const line = (label, n24, n7, total) => `- ${label}: ${n24} · ${n7} · toplam ${total}`;
    L.push("Kayıtlar (son 24 saat · son 7 gün · toplam):");
    if (a.waitlist && !a.waitlist.error) L.push(line("Randevu alarmı listesi", d.waitlist, a.waitlist.new7d, a.waitlist.total));
    if (a.travelPass && !a.travelPass.error) L.push(line("Travel Pass listesi", d.pass, a.travelPass.new7d, a.travelPass.total));
    if (a.agency && !a.agency.error) L.push(line("Acente pilot talebi", d.agency, a.agency.new7d, a.agency.total));
    if (a.accounts && !a.accounts.error) L.push(line("Yeni hesap", d.accounts, a.accounts.new7d, a.accounts.total));
    if (a.devices && !a.devices.error) L.push(line("Bildirime izin veren cihaz", d.devices, a.devices.new7d, a.devices.total));
    const errs = ["accountsError", "usersError", "devicesError", "waitlistError"].filter((k) => d[k]).map((k) => d[k]);
    if (errs.length) L.push("Okunamadı: " + errs.join("; ").slice(0, 200));
  } else L.push(`Kayıtlar okunamadı: ${fsErr}`);
  L.push("");
  if (ci) {
    const names = Object.keys(ci);
    L.push(names.length ? "Başarısız otomatik iş (son 24 saat): " + names.map((k) => `${k} (${ci[k]} kez)`).join(", ") + "." : "Otomatik işler: son 24 saatte başarısız çalışma yok.");
    L.push("");
  } else if (ciErr) { L.push(`Otomatik işlerin durumu okunamadı: ${ciErr}`); L.push(""); }
  // How fast rule changes reached the site (tools/latency-report.js); the owner wants this followed.
  try { const lat = require("./latency-report.js"); L.push(lat.turkishLine(lat.measure(lat.load()))); L.push(""); } catch (e) { /* report still goes out */ }
  const notes = [];
  if (ga && ga.split === "page") notes.push("iVisa/AXA ayrımı sayfadan tahmin ediliyor (GA4'te \"partner\" boyutu kayıtlı değil).");
  notes.push("iVisa'da formu doldurup sipariş verenleri göremiyoruz; o sayı yalnızca iVisa panelinde.");
  if (ga) notes.push("GA4 çerez izni vermeyenleri saymaz; günlük sayılar küçük olduğu için tek günlük oynamalar normal.");
  if (cfErr) notes.push(`Cloudflare okunamadı: ${cfErr}`);
  L.push("Not: " + notes.join(" "));
  return { date, text: `travelnow.info · ${date ? trDate(date) : "dün"}\n\n` + L.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
}

module.exports = { compose };
if (require.main === module) (async () => {
  const st = {};
  try { st.ga = await ga4(); } catch (e) { st.gaErr = e.message; }
  try { st.cf = await cloudflare(); } catch (e) { st.cfErr = e.message; }
  try { st.ci = ciFailures(); } catch (e) { st.ciErr = String(e.message).split("\n")[0].slice(0, 160); }
  try { st.fs = firestore(); } catch (e) { st.fsErr = String(e.message).split("\n")[0].slice(0, 200); }
  const { date, text } = compose(st);
  if (process.argv.includes("--json")) console.log(JSON.stringify({ date, made: new Date().toISOString(), text, data: { ga: st.ga || null, cf: st.cf || null } }));
  else console.log(text);
})();
