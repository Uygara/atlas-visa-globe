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
process.exit(fail ? 1 : 0);
