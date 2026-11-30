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
process.exit(fail ? 1 : 0);
