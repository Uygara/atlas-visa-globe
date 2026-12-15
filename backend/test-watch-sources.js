// node backend/test-watch-sources.js — page chrome must never show up as a rule change.
const { htmlToLines } = require("./watch-sources");

const html = `<main><h1>Immigration Rules Appendix Visitor: Visa national list</h1>
<p>Search this manual</p>
<p>Do not include personal or financial information like your National Insurance number or credit card details.</p>
<p>This field is for robots only. Please leave blank</p>
<p>What were you doing?</p><p>What went wrong?</p>
<li>Afghanistan, Albania, Algeria, Angola</li></main>`;
const lines = htmlToLines(html);
let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? "ok  " : "FAIL"} ${msg}`); if (!ok) fail++; };
check(lines.includes("Immigration Rules Appendix Visitor: Visa national list"), "keeps the heading");
check(lines.includes("Afghanistan, Albania, Algeria, Angola"), "keeps list text");
check(lines.length === 2, `drops GOV.UK feedback/search chrome (${lines.length} lines left)`);
const stamps = htmlToLines(`<p>Number of views : 32478</p><p>Counter：1722668</p>
<p>Wednesday : December 02, 2026 - 3.36 pm</p><p>Last updated: 02.12.2026.</p><p>3 months stay (single entry)</p>`);
check(stamps.length === 1 && stamps[0] === "3 months stay (single entry)", `drops view counters and date stamps (${stamps.length} left)`);
// fm.gov.om news sidebar (issue #62): bare dates go globally, headlines via the page's "ignore" list.
const omPage = require("../data/official-pages.json").pages.find((p) => p.url === "https://fm.gov.om/visitors/entry-visas");
const omRes = (omPage.ignore || []).map((s) => new RegExp(s, "i"));
const om = htmlToLines(`<p>4 December 2026</p><p>Minister meets Iranian counterpart in Tehran</p>
<p>His Majesty sends message to Iranian President</p><p>Oman at “Safeguarding Humanity in War” conference</p>
<p>President of Singapore and his wife visit National Museum</p><p>Citizens of Albania may enter visa-free</p>`).filter((l) => !omRes.some((re) => re.test(l)));
check(om.length === 1 && om[0] === "Citizens of Albania may enter visa-free", `drops Oman MFA news feed lines (${om.length} left)`);
// The watcher must carry each page's "ignore" list through (it dropped it until issue #90).
const regOm = require("./watch-sources").registryPages().find((p) => p.url === omPage.url);
check(regOm && Array.isArray(regOm.ignore) && regOm.ignore.length === omPage.ignore.length, "registry pages keep their ignore lists");
// Issue #90: Ethiopia embassy news teasers and New Caledonia photo captions, rule lines kept.
const capRes = require("../data/official-pages.json").pages.find((p) => p.id === "nc-1").ignore.map((s) => new RegExp(s, "i"));
const cap = ["Sailing boat on the Isle of Pines", "© Sailing boat on the Isle of Pines", "Ben Thouard - The Explorers",
  "French nationals do not need a visa", "Stays of up to 90 days without a visa"].filter((l) => !capRes.some((re) => re.test(l)));
check(cap.length === 2, `drops New Caledonia photo captions, keeps rule lines (${cap.length} left)`);
// Pair news (pair-news.js): the Jordan-Azerbaijan headlines of 22-24 Nov 2026 must pass, noise must not.
const pn = require("./pair-news");
check(pn.langsFor("AZ", "JO").join(",") === "en,ru,ar,az", `AZ-JO searched in en, ru, ar, az (${pn.langsFor("AZ", "JO")})`);
const hit = (t, l, a, b) => pn.VISA_ANY.test(t) && pn.mentionsBoth(t, l, a, b);
check(hit("دخول اتفاق الإعفاء من التأشيرة بين الأردن وأذربيجان حيز التنفيذ", "ar", "AZ", "JO"), "Arabic headline matches");
check(hit("Безвизовый режим между Иорданией и Азербайджаном вступил в силу", "ru", "AZ", "JO"), "Russian headline (case endings) matches");
check(hit("Azərbaycan və İordaniya vətəndaşları üçün qarşılıqlı viza tələbi ləğv edilib", "az", "AZ", "JO"), "Azerbaijani headline matches");
check(!hit("Uzbekistan Introduces Temporary Visa Restrictions On Nigerians", "en", "EG", "IQ"), "headline naming neither country is dropped");
const { NEWS_CHANGE } = require("./watch-sources");
check(NEWS_CHANGE.test("Visa-free regime between Jordan and Azerbaijan enters into force"), "general news: entry into force counts as a change");
check(!NEWS_CHANGE.test("Top 10 visa-free beaches for 2027"), "general news: listicle is not a change");
// Destination-page diff: Jordan newly listed as visa-free on Azerbaijan's page is reported once.
(async () => {
  const dl = require("./fetch-destination-lists");
  const ws = require("./watch-sources");
  const page = (revid, vf) => ({ page: "Visa_policy_of_Azerbaijan", revid, vf, voa: {}, ev: { JO: null } });
  const filler = {}; for (let i = 0; i < 120; i++) filler["X" + i] = { page: "p", revid: 1, vf: { TR: 90 }, voa: {}, ev: {} };
  const real = dl.fetchAll;
  const st = {};
  dl.fetchAll = async () => ({ withLists: 121, dests: { ...filler, AZ: page(1, { TR: 90 }) } });
  let out = { destLists: [] }; await ws.checkDestinationLists(st, out);
  check(out.destLists.length === 0, "first destination read stores a baseline");
  dl.fetchAll = async () => ({ withLists: 121, dests: { ...filler, AZ: { ...page(2, { TR: 90, JO: 90 }), ev: {} } } });
  out = { destLists: [] }; await ws.checkDestinationLists(st, out);
  check(out.destLists.length === 1 && /JO→AZ.*eVisa\/ETA → visa-free/.test(out.destLists[0]), `JO moved to AZ's visa-free list is reported (${out.destLists[0] || "none"})`.slice(0, 120));
  dl.fetchAll = real;
  process.exit(fail ? 1 : 0);
})();
