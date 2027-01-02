// Tests the anonymous page statistics end to end: assets/page-stats.js in a browser against the local files,
// then the totals of tools/behaviour-report.js. Nothing reaches the network.
//   node tools/test-page-stats.js        needs Playwright (global or in NODE_PATH); --unit runs the totals only
//   CDN_MODULES=/tmp/cdn/node_modules  serves the unpkg.com files from there (npm i d3@7.8.5 topojson-client@3.1.0
//                                      react@18.3.1 react-dom@18.3.1 world-atlas@2.0.2) when unpkg is blocked
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const R = require("./behaviour-report.js");
const ROOT = path.resolve(__dirname, "..");
let n = 0;
const ok = (name, c, extra) => { assert(c, name + (extra ? ": " + JSON.stringify(extra) : "")); n++; console.log("  ✓ " + name); };

// ---- totals ----
const view = (o) => Object.assign({ v: 1, part: 0, page: "/visa/jp/", from: "search", lang: "en", dev: "phone", secs: 40, depth: 50, first: 5, act: true, sec: "top:10:1|faq:30:1", clicks: "page>/passport/tr/|nothing>stamp" }, o);
const A = R.aggregate([view(), view({ part: 1, secs: 20, sec: "faq:20:0", clicks: "page>/visa/" }), view({ page: "/tr/visa/fr/", secs: 4, first: -1, clicks: "", sec: "top:4:1" }),
  view({ act: false }), view({ page: "/x?<b>" }), view({ page: "/", from: "/visa/jp/", clicks: "country_open>JP-map|__proto__>x|<img>", sec: "__proto__:9:1" })]);
const c = A.types["country pages"];
ok("views are counted once, later parts only add time", A.views === 3 && c.v === 2 && c.s === 64, c);
ok("a view without any interaction is left out", A.silent === 1);
ok("section time and reach", c.sec.faq[0] === 1 && c.sec.faq[1] === 50 && c.sec.top[0] === 2, c.sec);
ok("links are grouped by page type", c.clk["page>passport pages"] === 1 && c.clk["page>/visa/"] === 1, c.clk);
ok("a short view without a click counts as left", c.left === 1);
ok("map choices and page-to-page", A.picks["country_open>JP"] === 1 && A.flow["country pages > map (home)"] === 1);
ok("hostile labels are dropped", Object.keys(A.types["map (home)"].clk).every((k) => !/[<]/.test(k)) && !A.types["map (home)"].sec["<img>"]);
const M = R.merge([R.trim(A), JSON.parse(JSON.stringify(A))]);
ok("days add up", M.views === 6 && M.types["country pages"].sec.faq[1] === 100 && M.types["country pages"].b[2] === 2 && M.pages["/visa/jp/"][1] === 120);
ok("text and Turkish mail line", /country pages: 4 views/.test(R.compose(M, "t")) && /^Sayfa kullanımı/.test(R.morningLine(A)) && R.morningLine(null) === "");
if (process.argv.includes("--unit")) { console.log(`${n} passed`); process.exit(0); }

// ---- browser ----
const { chromium, devices } = require("playwright");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
(async () => {
  // One local HTTPS server plays travelnow.info, unpkg.com and firestore.googleapis.com. Playwright's own request
  // interception is not used: it loses the requests a page sends while it is closing, which is the case under test.
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "stats-"));
  require("child_process").execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=localhost", "-keyout", tmp + "/k", "-out", tmp + "/c"], { stdio: "ignore" });
  const got = [], CDN = process.env.CDN_MODULES;
  const srv = require("https").createServer({ key: fs.readFileSync(tmp + "/k"), cert: fs.readFileSync(tmp + "/c") }, (q, r) => {
    const host = q.headers.host.split(":")[0], url = decodeURIComponent(q.url.split("?")[0]);
    if (host === "firestore.googleapis.com") {
      let body = ""; q.on("data", (x) => (body += x)).on("end", () => { if (/pagestats/.test(body)) got.push({ method: q.method, headers: q.headers, body: JSON.parse(body) }); r.end("{}"); });
      return;
    }
    let f = host === "unpkg.com" ? path.join(CDN || "/nonexistent", url.replace(/@[\d.]+/, "")) : path.join(ROOT, url);
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "access-control-allow-origin": "*" }); r.end(fs.readFileSync(f));
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const to = "127.0.0.1:" + srv.address().port;
  const b = await chromium.launch({ proxy: { server: "http://127.0.0.1:9", bypass: "travelnow.info,firestore.googleapis.com,unpkg.com" }, args: ["--ignore-certificate-errors",
    `--host-resolver-rules=MAP travelnow.info ${to}, MAP firestore.googleapis.com ${to}, ` + (CDN ? `MAP unpkg.com ${to}, ` : "EXCLUDE unpkg.com, ") + "MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"] });
  let visits = 0;
  async function visit(url, act, opt) {
    const tag = "/visit-" + ++visits + "/";   // travels as the referring page
    const ctx = await b.newContext(Object.assign({ locale: "en-US", ignoreHTTPSErrors: true }, (opt || {}).device));
    await ctx.addInitScript(() => { window.__statsTest = 1; });
    if ((opt || {}).gpc) await ctx.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
    const page = await ctx.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("https://travelnow.info" + url, { waitUntil: "load", referer: "https://travelnow.info" + tag });
    await page.waitForTimeout(800);
    await act(page);
    await page.goto("about:blank"); await page.waitForTimeout(700);
    await ctx.close();
    const sent = got.filter((x) => x.body.writes[0].update.fields.from.stringValue === tag);
    return { errors, raw: sent, docs: sent.map((s) => Object.fromEntries(Object.entries(s.body.writes[0].update.fields).map(([k, v]) => [k, "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue : v.stringValue]))) };
  }
  const scrollTo = (p, sel) => p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel);
  const noNav = (p) => p.evaluate(() => addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); }));
  const [country, phone, map, left, gpc, account, off] = await Promise.all([
    visit("/visa/jp/", async (p) => { await noNav(p); await p.mouse.move(200, 200); await scrollTo(p, ".faq"); await p.waitForTimeout(3300); await p.locator(".plus-later").click({ timeout: 5000 }); await p.waitForTimeout(3300); await p.locator("h1").click({ timeout: 5000 }); await p.locator('.faq a, .other-passports a').first().click({ timeout: 5000 }); }),
    visit("/tr/passport/tr/", async (p) => { await p.touchscreen.tap(100, 300); await scrollTo(p, "#g-ev"); await p.waitForTimeout(3300); }, { device: devices["iPhone 13"] }),
    visit("/", async (p) => { await p.waitForSelector("#panel", { timeout: 15000 }); await p.mouse.move(300, 300); await p.evaluate(() => window.atlasTrack("country_open", { destination: "JP", via: "search" })); await p.locator("#panel button").first().click({ timeout: 5000 }); await p.waitForTimeout(3300); }),
    visit("/visa/jp/", async () => {}),
    visit("/visa/jp/", async (p) => { await p.mouse.move(200, 200); await p.waitForTimeout(1500); }, { gpc: true }),
    visit("/account/", async (p) => { await p.mouse.move(200, 200); await p.waitForTimeout(1500); }),
    visit("/visa/jp/?stats=off", async (p) => { await p.mouse.move(200, 200); await p.waitForTimeout(1500); }),
  ]);
  await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true });
  if (process.argv.includes("--show")) console.log(JSON.stringify([country.docs, phone.docs, map.docs], null, 1));
  const d = country.docs[0];
  ok("a country page sends one document", country.docs.length === 1 && d.page === "/visa/jp/" && d.dev === "desktop" && d.act === true, country.docs);
  ok("seconds go to the section in view", /faq:[2-5]:1/.test(d.sec), d.sec);
  ok("the Plus window is its own section, and closing it is a click", /plus-window:\d/.test(d.sec) && /plus-window>plus-later/.test(d.clicks), d);
  ok("clicks are named by link, text clicks are marked", /nothing>/.test(d.clicks) && /page>\/(visa|passport)\//.test(d.clicks), d.clicks);
  ok("simple request without credentials", /^text\/plain/.test(country.raw[0].headers["content-type"]) && !country.raw[0].headers.cookie);
  ok("phone, Turkish page", phone.docs.length === 1 && phone.docs[0].dev === "phone" && phone.docs[0].lang === "tr" && /g-/.test(phone.docs[0].sec), phone.docs);
  ok("map: country choice and panel clicks", map.docs.length === 1 && /country_open>JP-search/.test(map.docs[0].clicks) && /panel>/.test(map.docs[0].clicks), map.docs);
  ok("a page left at once sends nothing", left.docs.length === 0);
  ok("Global Privacy Control, /account/ and ?stats=off send nothing", !gpc.docs.length && !account.docs.length && !off.docs.length);
  ok("no script error from page-stats", ![country, phone, map].some((x) => x.errors.some((e) => /atlasStat|page-stats/.test(e))));
  console.log(`${n} passed`);
})().catch((e) => { console.error("FAILED " + e.message); process.exit(1); });
