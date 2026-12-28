// How many of our pages has Google indexed? Asks the Search Console URL Inspection API about a daily sample
// (the API allows 2,000 inspections a day; we use about 70) and prints one line per page group with the
// coverage states Google reports. The sample rotates by date, so in about two weeks every pair page is seen.
// Feeds the batch decisions in docs/TRAFFIC-PLAN.md. Runs in .github/workflows/search-report.yml.
// Usage: node tools/index-check.js [--n 40]   Needs .secrets/firebase-admin.json (Search Console access).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const SA = path.join(ROOT, ".secrets", "firebase-admin.json");
const N = (() => { const i = process.argv.indexOf("--n"); return i > 0 ? Number(process.argv[i + 1]) || 40 : 40; })();
const b64 = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");

async function token() {
  const sa = JSON.parse(fs.readFileSync(SA, "utf8"));
  const now = Math.floor(Date.now() / 1000);
  const u = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/webmasters.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const sig = crypto.createSign("RSA-SHA256").update(u).sign(sa.private_key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + u + "." + sig });
  const j = await r.json();
  if (!j.access_token) throw new Error("token failed");
  return j.access_token;
}

async function inspect(tok, url) {
  const r = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
    method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: "sc-domain:travelnow.info" }) });
  const j = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(j).slice(0, 200));
  const s = (j.inspectionResult && j.inspectionResult.indexStatusResult) || {};
  return s.coverageState || s.verdict || "unknown";
}

// Every n-th URL starting at an offset that moves each day: a different, evenly spread sample daily.
function sample(urls, n) {
  if (urls.length <= n) return urls;
  const day = Math.floor(Date.now() / 864e5);
  const step = urls.length / n, off = (day * 7) % Math.max(1, Math.floor(step));
  return Array.from({ length: n }, (_, i) => urls[Math.min(urls.length - 1, Math.floor(i * step) + off)]);
}

(async () => {
  const locs = [...fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const groups = {
    "pair pages /visa/<dest>/<passport>/": locs.filter((u) => /\/visa\/[a-z]{2}\/[a-z]{2}\/$/.test(u) && !u.includes("/tr/")),
    "destination pages /visa/<cc>/": locs.filter((u) => /\/visa\/[a-z]{2}\/$/.test(u) && !u.includes("/tr/")),
    "passport pages /passport/<cc>/": locs.filter((u) => /\/passport\/[a-z]{2}\/$/.test(u) && !u.includes("/tr/")),
  };
  const tok = await token();
  console.log(`index check ${new Date().toISOString().slice(0, 10)} (sample; "Submitted and indexed" = in Google):`);
  const lines = await Promise.all(Object.entries(groups).map(async ([name, urls]) => {
    if (!urls.length) return "";
    const pick = sample(urls, name.startsWith("pair") ? N : Math.ceil(N / 2));
    const states = {};
    // Six at a time per group: one by one the 80 lookups took minutes; the quota is 600 a minute.
    const queue = [...pick];
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let u; (u = queue.shift());) {
        let st;
        try { st = await inspect(tok, u); } catch (e) { st = "error"; }
        states[st] = (states[st] || 0) + 1;
      }
    }));
    const ok = states["Submitted and indexed"] || 0;
    return `  ${name}: ${ok}/${pick.length} indexed (${Math.round((100 * ok) / pick.length)}%) of ${urls.length} · ` +
      Object.entries(states).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" · ");
  }));
  lines.filter(Boolean).forEach((l) => console.log(l));
})().catch((e) => { console.error("index-check failed:", e.message); process.exit(1); });
