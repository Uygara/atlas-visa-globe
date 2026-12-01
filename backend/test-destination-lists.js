// node backend/test-destination-lists.js — parser for "Visa policy of …" pages (fetch-destination-lists.js).
const { parsePolicyPage } = require("./fetch-destination-lists");

let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? "ok  " : "FAIL"} ${msg}`); if (!ok) fail++; };

// Shape of "Visa policy of Azerbaijan" (shortened).
const az = `Intro
==Visa policy map==
{{flag|Nowhere}}
==Visa exemption==
===Ordinary passports===
Holders of ordinary passports of the following countries may enter Azerbaijan without a visa for the following period:
{| style="x"
|
'''90 days'''
{|
|
*{{flag|Albania}}<sup>1</sup>
*{{flag|Jordan}}
*{{flag|Turkey}}<sup>ID</sup>
|}
'''30 days'''
{|
|
*{{flag|Japan}}<sup>T3</sup>
*{{flag|China}}<ref>{{cite web|url=https://x.org|title=y}}</ref>
|}
|}
===Non-ordinary passports===
*{{flag|India}}
===Future changes===
*{{flag|Benin}}
==Visa on arrival==
*{{flag|Israel}}
==Electronic visa (e-Visa)==
Citizens of all countries except the following may obtain an e-Visa:
*{{flag|Armenia}}
==Visitor statistics==
*{{flag|Iran}}
`;
const r = parsePolicyPage("AZ", az);
check(r.vf.JO === 90 && r.vf.AL === 90 && r.vf.TR === 90, "90-day group read (Jordan, Albania, Turkey)");
check(r.vf.JP === 30 && r.vf.CN === 30, "30-day group read (Japan, China)");
check(r.vf.IN === undefined && r.vf.BJ === undefined, "non-ordinary and future sections ignored");
check(r.voa.IL === null, "visa on arrival section read");
check(r.ev.AM === undefined && r.skipped.length === 1, "an 'all except' e-Visa list is skipped, not read as members");
check(!("IR" in r.vf) && !("IR" in r.voa), "statistics ignored");

// Kenya: "Electronic Travel Authorisation > Exemption" lists countries exempt from the eTA (visa-free).
const ke = `==Electronic Travel Authorisation (eTA)==
All visitors need an eTA.
===Exemption===
Citizens of the following countries do not need an eTA for stays up to 90 days:
*{{flag|Uganda}}
*{{flag|Rwanda}} (30 days)
`;
const k = parsePolicyPage("KE", ke);
check(k.vf.UG === null && k.vf.RW === 30, "eTA exemption counts as visa-free, own-line days read");

process.exit(fail ? 1 : 0);
