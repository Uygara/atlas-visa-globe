// node backend/test-pending.js — parser for the "Future changes" sections (fetch-pending.js).
const { futureSection, parseSection, toPairs, isoDate } = require("./fetch-pending");

let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? "ok  " : "FAIL"} ${msg}`); if (!ok) fail++; };

// Shape of "Visa policy of Azerbaijan" before 29 Nov 2026 (refs shortened).
const az = `== Visa exemption ==
text
=== Future changes ===
Azerbaijan has signed visa exemption agreements with the following countries, but they have not yet been ratified:

{| class="wikitable"
|-
! Country
! Passports
! Agreement signed on
|-
| {{flag|Antigua and Barbuda}}<ref>{{cite web|url=https://www.azernews.az/nation/264427.html|title=x}}</ref>
| All
| 24 September 2026
|-
| {{flag|Benin}}<ref>{{cite web|url=https://www.trend.az/x.html|title=y}}</ref>
| Diplomatic, service
| 23 September 2026
|-
| {{flag|Jordan}}<ref>{{cite web|url=https://amman.mfa.gov.az/en/news/azerbaycan|title=Azerbaijan and Jordan sign agreements}}</ref>
| Ordinary
| 8 July 2026
|}

Azerbaijan plans to introduce visa-free entry for citizens of {{flag|Kuwait}} from 1 January 2027.

== Statistics ==
| more`;

const sec = futureSection(az);
check(sec.includes("Jordan") && !sec.includes("Statistics"), "section stops at the next heading");
const { rows, notes } = parseSection("AZ", "Visa_policy_of_Azerbaijan", sec);
const jo = rows.find((r) => r.nat === "JO");
check(rows.length === 3, `three agreement rows (${rows.length})`);
check(jo && jo.passports === "ordinary" && jo.signed === "2026-07-08", "Jordan: ordinary passports, signed 2026-07-08");
check(jo && jo.refs[0] === "https://amman.mfa.gov.az/en/news/azerbaycan", "Jordan: keeps the reference URL");
check(rows.find((r) => r.nat === "BJ").passports === "non-ordinary", "Benin: diplomatic and service only");
check(rows.find((r) => r.nat === "AG").passports === "ordinary", "'All' counts as ordinary");
check(notes.length === 1 && notes[0].countries[0] === "KW" && notes[0].date === "2027-01-01", "prose plan kept as a note");

// The same agreement listed on both pages becomes one pair.
const pairs = toPairs(rows.concat([{ dest: "JO", nat: "AZ", passports: "ordinary", passportsText: "Ordinary",
  signed: "2026-07-08", note: "", refs: ["https://example.org/jo"], page: "Visa_policy_of_Jordan" }]));
const p = pairs.find((x) => x.a === "AZ" && x.b === "JO");
check(p && p.pages.length === 2, "both sides merge into one AZ-JO pair");

check(isoDate("09 January 2020") === "2020-01-09", "date with leading zero");
check(isoDate("January 9, 2020") === "2020-01-09", "US-style date");
check(isoDate("signed in 2019") === "2019", "year only");

process.exit(fail ? 1 : 0);
