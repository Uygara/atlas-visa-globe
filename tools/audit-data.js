#!/usr/bin/env node
// Daily accuracy audit (runs in .github/workflows/daily-refresh.yml; a failure opens a GitHub issue).
// Checks the data layer the site actually shows against the official lists encoded in
// data/visa-overrides.js and data/etias-rules.js, flags rules about to expire and official
// lists that have not been re-read for too long. One line per check; exit 1 on any FAIL.
//
//   node tools/audit-data.js
//
// When an official list changes, update it in the data file AND its date in OFFICIAL_LISTS here.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["countries.js", "country-names.js", "passports.js", "visa-overrides.js", "source-conflicts.js", "visa-conditions.js",
                 "visa-fees.js", "etias-rules.js", "esta-rules.js", "changelog.js", "official-sources.js",
                 "transit-visa-data.js", "transit-visa-rules.js", "passport-variants-data.js", "passport-variants-gb.js",
                 "tr-passport-types.js", "passport-variants.js"]) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, "data", f), "utf8"), ctx, { filename: f });
}
const SNAP = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "passports-snapshot.json"), "utf8"));
const P = Object.keys(SNAP);
const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
const days = (iso) => Math.round((new Date(iso + "T00:00:00Z") - today) / 86400000);

let fails = 0, warns = 0;
const ok = (name, detail = "") => console.log(`ok    ${name}${detail ? ": " + detail : ""}`);
const fail = (name, detail) => { fails++; console.log(`FAIL  ${name}: ${detail}`); };
const warn = (name, detail) => { warns++; console.log(`WARN  ${name}: ${detail}`); };
const check = (name, bad, detail) => (bad.length ? fail(name, `${bad.length} ${detail}: ${bad.slice(0, 12).join(" ")}`) : ok(name));
const st = (p, d) => (ctx.resolveStatus(p, d) || {}).status;

// 1. Rules with an end date. Past the date: FAIL. Within 30 days: WARN.
const EXPIRING = [
  { what: "Korea K-ETA exemption for 22 countries and regions (KR rows, data/visa-overrides.js)", ends: "2027-12-31" },
  // Extended on 1 Dec 2026 for 49 countries to 31 Dec 2028 (cs.mfa.gov.cn/zyxx/202612/t20261201_12070696.html).
  { what: "China unilateral visa-free scheme (ENTRY_CAVEATS.CN note)", ends: "2028-12-31" },
  // Government Resolution 498 of 16 Dec 2026 replaces "2026" with "2028": legalinfo.mn/mn/detail?lawId=17977881221482 (read 2 Jan 2027, #163).
  { what: "Mongolia visa-free entry for 34 countries (scraped MN rows)", ends: "2028-12-31" },
  // Korean embassy in Ulaanbaatar, notice of 22 Dec 2026; end date from ikon.mn/n/3sh9, which quotes it (read 2 Jan 2027, #163).
  { what: "Mongolia visa-free entry for South Korea, tourism (KR → MN)", ends: "2027-12-31" },
  { what: "Vietnam Resolution 229/NQ-CP 45-day exemption (CZ/LU/SK → VN overrides; 12 countries)", ends: "2028-08-14" },
  // mfa.gov.mk/mk-MK/konzularni-uslugi/informacii-za-vlez-vo-rsm: US, UK and CA documents, 1 Jan to 31 Dec 2027 (read 1 Jan 2027, #158).
  { what: "North Macedonia entry with a US, UK or Canadian visa or permit (_PERMIT_GLOBAL_UPGRADES MK rows)", ends: "2027-12-31" },
  // S.I. No. 691 of 2026 (read 1 Jan 2027, #158).
  { what: "Ireland Short Stay Visa Waiver Programme (IE rows in data/visa-conditions.js)", ends: "2027-03-31" },
  // mfa.gov.by/en/visa/freemove/europe/ (read 13 Dec 2026): "until December 31, 2027 inclusive" (rule-change #86).
  { what: "Belarus visa-free entry for 38 European countries (scraped BY rows)", ends: "2027-12-31" },
  // mfa.gov.az/en/category/visa/visa-free-countries, group IV (read 23 Dec 2026, rule-change #119).
  { what: "Azerbaijan visa-free entry for Bosnia and Herzegovina and Singapore (BA, SG → AZ)", ends: "2027-08-01" },
];
for (const e of EXPIRING) {
  const d = days(e.ends);
  if (d < 0) fail("expiry", `${e.what} ended ${e.ends}; re-check the official source and update the data`);
  else if (d <= 30) warn("expiry", `${e.what} ends ${e.ends} (${d} days); check for an extension`);
  else ok("expiry", `${e.what} ends ${e.ends}`);
}

// 2. Official lists: re-read at least every 180 days (WARN), 365 days (FAIL).
const OFFICIAL_LISTS = [
  { what: "Schengen Annex II (Reg. 2018/1806)", checked: "2026-11-21", url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02018R1806-20251230" },
  { what: "UK visa national list", checked: "2026-11-21", url: "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-visitor-visa-national-list" },
  { what: "US Visa Waiver Program countries", checked: "2026-11-21", url: "https://www.dhs.gov/visa-waiver-program" },
  { what: "Canada eTA list + select visa-required countries", checked: "2026-11-21", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/entry-requirements-country.html" },
  { what: "Australia ETA 601 + eVisitor 651 passports", checked: "2026-11-21", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601" },
  { what: "New Zealand visa waiver countries", checked: "2026-11-21", url: "https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/" },
  { what: "ETIAS status and fee", checked: "2026-11-21", url: "https://travel-europe.europa.eu/en/etias" },
  { what: "ESTA fee", checked: "2026-11-21", url: "https://www.cbp.gov/travel/international-visitors/esta" },
  { what: "Thailand exemption and VoA lists (MFA, 15 Sep 2026)", checked: "2026-11-21", url: "https://image.mfa.go.th/mfa/0/zE6021nSnu/0303/%E0%B8%9C.30.pdf" },
  // Hand-curated datasets: update `checked` here (and the date shown on the page) after each review.
  { what: "Citizenship by investment (data/citizenship-by-investment.js, /citizenship-by-investment/)", checked: "2026-11-21", url: "data/citizenship-by-investment.js" },
  { what: "Digital nomad visas (data/digital-nomad-visas.js, /digital-nomad-visa/)", checked: "2026-11-30", url: "data/digital-nomad-visas.js" },
  { what: "Passport validity rules (data/passport-validity-rules.js, /passport-validity/)", checked: "2026-11-21", url: "data/passport-validity-rules.js" },
  { what: "Turkish Schengen visa checklist (data/visa-checklists.js)", checked: "2026-11-21", url: "/visa-checklist/tr-schengen/" },
  { what: "Transit hubs other than Schengen/UK (data/transit-visa-rules.js)", checked: "2026-11-21", url: "data/transit-visa-rules.js" },
  { what: "Schengen airport transit visa common list and exemptions (Visa Code Annex IV, Art. 3)", checked: "2026-11-27", url: "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02009R0810-20200202" },
  { what: "Schengen national airport transit visa lists (Visa Code Handbook Annex 7B, SCHENGEN_NATIONAL_ATV)", checked: ctx.SCHENGEN_NATIONAL_ATV.checked, url: ctx.SCHENGEN_NATIONAL_ATV.source },
  { what: "UK DATV exemptions (Transit Visa Order 2014, art. 4)", checked: "2026-11-27", url: "https://www.legislation.gov.uk/uksi/2014/2702/article/4" },
  { what: "Turkish MFA visa list for Turkish citizens (TR_MFA_ROWS)", checked: "2026-11-27", url: ctx.TR_MFA_SOURCE },
  { what: "Ireland transit visa list", checked: "2026-11-27", url: "https://www.irishimmigration.ie/at-the-border/transit-including-transfer-visa-advice/" },
  { what: "Australia transit without visa list", checked: "2026-11-27", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/transit-771/travellers-eligible-to-transit-without-visa" },
  { what: "New Zealand transit visa waiver list", checked: "2026-11-27", url: "https://www.immigration.govt.nz/visit/transiting-through-new-zealand/transit-visa-waiver-countries-and-territories/" },
  { what: "Singapore transit rule (ICA)", checked: "2026-11-27", url: "https://www.ica.gov.sg/enter-transit-depart/transiting-singapore" },
  { what: "Invitation-letter rules (data/loi-required.js)", checked: "2026-11-21", url: "data/loi-required.js" },
  { what: "Residence-permit upgrades (_PERMIT_GLOBAL_UPGRADES in data/visa-overrides.js)", checked: "2026-11-27", url: "data/visa-overrides.js" },
  { what: "Greenland entry for Schengen residence-permit holders (Danish Immigration Service)", checked: "2026-11-27", url: "https://www.nyidanmark.dk/en-GB/You-want-to-apply/short-stay-visa/Visa-to-the-Faroe-Island-or-Greenland" },
];
for (const l of OFFICIAL_LISTS) {
  const age = -days(l.checked);
  if (age > 365) fail("official list", `${l.what} last read ${l.checked} (${age} days ago): ${l.url}`);
  else if (age > 180) warn("official list", `${l.what} last read ${l.checked} (${age} days ago): ${l.url}`);
}
ok("official lists", `${OFFICIAL_LISTS.length} tracked`);

// 3. Invariants on what the map shows.
const EU = new Set(["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","CH"]);
{
  const bad = [];
  for (const p of P) {
    if (EU.has(p) || p === "NR") continue;
    for (const d of ctx.SCHENGEN_AREA) {
      const s = st(p, d), free = s === "vf" || s === "idc";
      if (s === "ban" || s === "self") continue;
      if (free !== ctx.SCHENGEN_ANNEX_II.has(p)) bad.push(`${p}>${d}:${s}`);
    }
  }
  check("schengen common list", bad, "pairs disagree with Annex II");
}
{
  const bad = [];
  for (const p of P) {
    for (const d of ["US", "CA", "AU", "NZ"]) if (p !== d && st(p, d) === "eta" && !ctx.ETA_ELIGIBLE[d].has(p)) bad.push(`${p}>${d}`);
    if (p !== "GB" && st(p, "GB") === "eta" && ctx.UK_VISA_NATIONALS.has(p)) bad.push(`${p}>GB`);
  }
  check("eta only for official lists", bad, "ETA shown for a passport not on the list");
}
{
  const a = [...ctx.ETIAS.affectedNationalities].sort().join(","), b = [...ctx.SCHENGEN_ANNEX_II].sort().join(",");
  check("etias list = annex II", a === b ? [] : ["lists differ"], "");
  if (ctx.ETIAS.launchDate && days(ctx.ETIAS.launchDate) < 0) warn("etias", `launchDate ${ctx.ETIAS.launchDate} has passed; confirm ETIAS really started and update the page copy`);
}
{
  const bad = [];
  for (const [p, t] of Object.entries(ctx.VISA_FEES || {})) for (const d of Object.keys(t)) {
    const e = ctx.visaFee(p, d);
    if (e && !e.verified) bad.push(`${p}>${d}`);
  }
  check("fees shown only when verified", bad, "unverified fees reachable");
}
{
  const R = { idc: 0, vf: 1, eta: 2, ev: 3, voa: 4, vr: 5, ban: 6 };
  const bad = [];
  for (const [p, t] of Object.entries(ctx.VISA_CONDITIONS)) for (const d of Object.keys(t)) {
    for (const row of ctx.visaCondition(p, d) || []) if ((R[row.then] ?? 9) >= (R[st(p, d)] ?? 9)) bad.push(`${p}>${d}`);
    for (const row of t[d]) if (!row.source) bad.push(`${p}>${d}:no source`);
  }
  check("conditions improve the shown status and cite a source", bad, "rows");
}
{
  const bad = [];
  for (const p of P) {
    if (p === "TH") continue;
    const r = ctx.resolveStatus(p, "TH"), e = ctx.TH_ENTRY[p];
    if (r.status === "ban") continue;
    if (e ? (r.status !== e.status || (r.days || null) !== e.days) : (r.status === "vf" || r.status === "voa" || r.status === "idc")) bad.push(`${p}:${r.status}/${r.days}`);
  }
  check("thailand matches the MFA lists", bad, "passports");
}
{
  // Residence permits: known answers from official sources, re-checked on every run.
  const withPermit = (p, d, permits) => {
    ctx.ATLAS_RESIDENCE_PERMITS = permits;
    try { return (ctx.resolveStatus(p, d) || {}).status; } finally { ctx.ATLAS_RESIDENCE_PERMITS = []; }
  };
  const CASES = [
    // [passport, dest, permits, expected status, why]
    ["TR", "GL", ["SCHENGEN"], "vf", "Schengen permit opens Greenland since 20 Mar 2026"],
    ["TR", "GL", [], "vr", "Turkish passport alone needs a Greenland visa"],
    ["TR", "DE", ["SCHENGEN"], "vf", "Schengen permit inside Schengen"],
    ["TR", "IE", ["SCHENGEN"], "vr", "Ireland is outside Schengen"],
    ["TR", "CY", ["SCHENGEN"], "vr", "Cyprus is outside Schengen"],
    ["TR", "ME", ["SCHENGEN"], "vf", "Montenegro accepts Schengen visas and permits"],
    ["TR", "ME", ["GCC"], "vr", "Montenegro does not list GCC permits"],
    ["TR", "MX", ["SCHENGEN"], "ev", "Mexico takes only PERMANENT Schengen permits: caveat, no repaint"],
    ["IN", "XK", ["US"], "vr", "Kosovo accepts only Schengen documents"],
    ["IN", "XK", ["SCHENGEN"], "vf", "Kosovo accepts Schengen documents"],
    ["IN", "UZ", ["US"], "vf", "Uzbekistan: Indians with a US/UK/Schengen/CA/AU visa, 30 days (MFA, from 1 Sep 2026)"],
    ["IN", "UZ", [], "ev", "Uzbekistan: other Indian citizens use the eVisa"],
    ["TR", "UZ", ["US"], ctx.resolveStatus("TR", "UZ").status, "Uzbekistan visa rule is for Indian citizens only"],
    ["IN", "AL", ["CA"], "ev", "Albania does not list Canada"],
    ["TR", "AE", ["GCC-AE"], "vf", "UAE permit: home state"],
    ["TR", "OM", ["GCC-AE"], ctx.resolveStatus("TR", "OM").status, "Oman: no general GCC-resident rule"],
    ["IN", "SA", ["GCC-AE"], "ev", "Saudi e-visa for GCC residents"],
    ["IN", "KW", ["GCC-AE"], "voa", "Kuwait VoA for GCC residents since Aug 2025"],
    ["IR", "BH", ["GCC-AE"], ctx.resolveStatus("IR", "BH").status, "Bahrain excludes Iranians"],
    ["IN", "AE", ["GCC"], ctx.resolveStatus("IN", "AE").status, "GCC without a chosen state: no home"],
    ["PK", "GE", ["SCHENGEN"], "vf", "Georgia accepts EU/EFTA documents"],
    ["XK", "GE", ["US"], ctx.resolveStatus("XK", "GE").status, "Georgia refuses Kosovo passports"],
    ["IN", "CO", ["US"], "vf", "Colombia list includes India"],
    ["PK", "CO", ["US"], ctx.resolveStatus("PK", "CO").status, "Colombia list excludes Pakistan"],
    ["TR", "IE", ["GB"], "vr", "Irish waiver needs a UK C visa: card only, no repaint"],
  ];
  const bad = CASES.filter(([p, d, h, want]) => withPermit(p, d, h) !== want)
    .map(([p, d, h, want, why]) => `${p}>${d}+${h.join("/") || "none"}=${withPermit(p, d, h)} (want ${want}: ${why})`);
  // Canada + green card: the card shows the exemption, the map is not repainted (the bloc also covers US visas).
  const gc = (p) => (ctx.visaCondition(p, "CA") || []).some((r) => r.cardOnly && r.then === "vf");
  for (const [p, want] of [["IN", true], ["TR", true], ["DE", true], ["BR", true], ["US", false], ["CA", false]])
    if (gc(p) !== want) bad.push(`${p}>CA green card note=${gc(p)}`);
  if (withPermit("IN", "CA", ["US"]) !== "vr") bad.push("IN>CA+US repainted");
  check("residence-permit answers", bad, "wrong");
  const STATUSES = new Set(["vf", "eta", "ev", "voa"]), badRows = [];
  for (const [bloc, m] of Object.entries(ctx._PERMIT_GLOBAL_UPGRADES || {}))
    for (const [d, r] of Object.entries(m)) if (!STATUSES.has(r.status) || !ctx.byIso2[d]) badRows.push(`${bloc}>${d}`);
  check("permit table rows valid", badRows, "rows");
}
{
  // Airport transit: known answers from the official lists, re-checked on every run.
  const CASES = [
    // [passport, transit country, expected status, why]
    ["TR", "DE", "atv", "Annex 7B: Germany lists Turkey"],
    ["TR", "NL", "atv", "Annex 7B: Netherlands lists Turkey"],
    ["TR", "FR", "atv", "Annex 7B: France lists Turkey"],
    ["TR", "BE", "atv", "Annex 7B: Belgium lists Turkey"],
    ["TR", "ES", "atv", "Annex 7B: Spain lists Turkey"],
    ["TR", "CZ", "atv", "Annex 7B: Czechia lists Turkey"],
    ["TR", "CH", "atv", "Annex 7B: Switzerland lists Turkey"],
    ["TR", "NO", "atv", "Annex 7B: Norway lists Turkey"],
    ["TR", "IT", "free", "Italy has no ATV for Turkish citizens"],
    ["TR", "AT", "free", "Austria has no ATV for Turkish citizens"],
    ["TR", "GR", "free", "Greece has no ATV for Turkish citizens"],
    ["TR", "GB", "atv", "UK DATV list (Transit Visa Order 2014, Schedule 1) includes Turkey"],
    ["TR", "US", "vr", "US has no airside transit; Turkish citizens need a visa"],
    ["DE", "US", "auth", "Visa Waiver passports need ESTA"],
    ["US", "DE", "free", "Visa-free into Schengen"],
    ["PK", "IT", "atv", "Pakistan is on the EU-wide list (Annex IV)"],
    ["SY", "DE", "atv", "Annex 7B: Germany lists Syria"],
    ["SY", "PT", "free", "Syria is not on the EU-wide list; Portugal has no national ATV for it"],
    ["IN", "CZ", "atv", "Annex 7B: Czechia lists India"],
    ["IN", "DE", "free", "Germany dropped India from its list"],
    ["RU", "FR", "atv", "Annex 7B: France lists Russia (conditional)"],
    ["EG", "ES", "atv", "Annex 7B: Spain lists Egypt"],
    ["TR", "IE", "twov", "Dublin: no transit visa for Turkey, but only via Terminal 2, 04:00 to 20:00"],
    ["ZA", "IE", "atv", "Ireland's transit visa list includes South Africa"],
    ["TR", "AU", "atv", "Australia: Turkey is not on the transit-without-visa list"],
    ["DE", "AU", "twov", "Australia: Germany may transit without a visa for 8 hours"],
    ["TR", "NZ", "atv", "New Zealand: Turkey is not a (transit) visa waiver country"],
    ["DE", "NZ", "auth", "New Zealand: visa waiver passports transit with an NZeTA"],
    ["CN", "NZ", "auth", "New Zealand: China is on the transit visa waiver list"],
    ["TR", "SG", "free", "Singapore: no specific requirements to transit airside"],
    ["DE", "PR", "auth", "Puerto Rico follows the US rule"],
  ];
  const bad = CASES.filter(([p, d, want]) => (ctx.transitStatusForGlobe(p, d) || {}).status !== want)
    .map(([p, d, want, why]) => `${p}>${d}=${(ctx.transitStatusForGlobe(p, d) || {}).status} (want ${want}: ${why})`);
  check("airport transit answers", bad, "wrong");
  // Turkish passport: rows taken from the Turkish MFA list (TR_MFA_ROWS in data/visa-overrides.js) and two
  // rows that already matched it. vf may show as idc where an ID-card agreement exists.
  const trWant = { ...ctx.TR_MFA_ROWS, RU: { status: "ev", days: 30 }, TH: { status: "vf", days: 30 } };
  const trBad = Object.entries(trWant).filter(([d, w]) => {
    const r = ctx.resolveStatus("TR", d) || {};
    const st = r.status === "idc" ? "vf" : r.status;
    return st !== w.status || (w.days != null && r.days !== w.days);
  }).map(([d, w]) => `TR>${d}=${(ctx.resolveStatus("TR", d) || {}).status}/${(ctx.resolveStatus("TR", d) || {}).days} (want ${w.status}/${w.days})`);
  check("turkish passport answers (MFA list)", trBad, "wrong");
  // Recent rule changes taken from official decisions (newer than the scraped tables).
  const RECENT = [
    ["ME", "TR", "vr", "Türkiye: Montenegrin ordinary passports need a visa from 7 Dec 2026 (MFA)"],
    ["TR", "ME", "vr", "Montenegro requires visas from Turkish ordinary passports since 1 Nov 2026"],
    ["PH", "MO", "vf", "Macao exemption list (gov.mo), checked 30 Nov 2026"],
    ["TH", "HK", "vf", "Hong Kong Immigration table, updated Aug 2026"],
    ["MD", "HK", "vr", "Hong Kong Immigration table: Moldova needs a visa"],
    ["IN", "HK", "eta", "Hong Kong: Indian nationals register online (PAR) first"],
    ["BZ", "UZ", "vf", "Uzbek MFA visa-free list (up to 30 days), read 1 Dec 2026"],
    ["IQ", "EG", "ev", "Egypt e-Visa portal lists Iraq as e-Visa eligible, read 1 Dec 2026"],
    ["TR", "GQ", "vr", "Turkish MFA notice: waiver covers non-ordinary passports only, read 22 Dec 2026"],
    ["TR", "GM", "vr", "Gambian government page: Turkey not in an exempt group, read 22 Dec 2026"],
    ["PA", "RS", "vf", "Serbian MFA visa regime page for Panama: no visa up to 90 days in 180, read 22 Dec 2026"],
    ["LC", "RS", "vf", "Serbian MFA visa regime page for Saint Lucia: no visa up to 90 days in 180, read 22 Dec 2026"],
    ["BA", "AZ", "vf", "Azerbaijani MFA group IV: visa-free 1 Aug 2026 to 1 Aug 2027, read 23 Dec 2026"],
    ["ME", "AZ", "ev", "Azerbaijani MFA: Montenegro not visa-free for ordinary passports, on the e-visa list, read 23 Dec 2026"],
    ["SR", "CL", "vf", "Chilean consular visa table 2025: no visa, agreement in force since 20 May 2022, read 23 Dec 2026"],
    ["LC", "VE", "vf", "Venezuelan Consulate General in Bilbao: no tourist visa up to 90 days, read 23 Dec 2026"],
    ["CN", "UY", Date.now() < Date.parse("2027-01-01T03:00:00Z") ? "vr" : "vf", "Uruguay: visa-free from 1 Jan 2027 (Xinhua, 24 Dec 2026)"],
    ["KW", "AL", "ev", "Albanian Council of Ministers, 18 Dec 2026: visa needed from 1 Jan 2027, read 1 Jan 2027"],
    ...["SA", "QA"].map((p) => [p, "AL", "ev", "Albanian Interior Ministry: tourist exemption ended 31 Dec 2026, read 1 Jan 2027"]),
    ...["ZA", "NG", "MA", "SN", "RW", "ET", "CD", "AO"].map((p) => [p, "CG", "eta", "Congo, law 23-2026 and Council of Ministers of 28 Dec 2026: no visa from 1 Jan 2027, e-TA needed, read 1 Jan 2027"]),
    ["CM", "CG", "vf", "Cameroon was already visa-free for the Congo"],
    ...["ZA", "NG", "MA", "EG", "KE", "ET", "AO", "CD"].map((p) => [p, "TD", "vf", "Chad, decree 2249 of 29 Sep 2026 and evisa.td exempt list: no visa from 1 Jan 2027, read 1 Jan 2027"]),
    ...["BB", "DM", "FM", "KW", "VC", "SR"].map((p) => [p, "TD", "vf", "evisa.td exempt list, read 1 Jan 2027"]),
    ["HK", "TD", "ev", "not on the evisa.td exempt list, read 1 Jan 2027"],
    ["ME", "RU", "vr", "Russian embassy in Podgorica: visas for all passport types from 30 Dec 2026, read 30 Dec 2026"],
    ["IN", "MY", Date.now() < Date.parse("2026-12-31T16:00:00Z") ? "vf" : "ev", "High Commission of Malaysia, New Delhi: visa needed from 1 Jan 2027, read 30 Dec 2026"],
    ...["ST", "DJ", "FM"].map((p) => [p, "BB", "vf", "Barbados MFA visa list, August 2022: no visa, 90 days, read 24 Dec 2026"]),
    ["ST", "AO", "vf", "Angolan Presidential Decree 153/21: ordinary passports, 90 days, read 24 Dec 2026"],
    ["UA", "RU", "vf", "Russian Decree 734 of 29 Sep 2023, explained on a gosuslugi.ru page, read 24 Dec 2026"],
    ...["AO", "TN", "ZM"].map((p) => [p, "SR", "ev", "Suriname entry fee site (icf.sr): on the e-VISA list, read 25 Dec 2026"]),
    ["SB", "TN", "vf", "Tunisian MFA visa table: no entry visa, read 25 Dec 2026"],
    ["KG", "TN", "vr", "Tunisian MFA visa table: exempt only in an organised group, read 25 Dec 2026"],
    ...["BZ", "GY", "WS"].map((p) => [p, "TZ", "vf", "Tanzanian Embassy in the USA: nationals do not require a visa, read 26 Dec 2026"]),
    ...["BH", "KW", "OM", "GY", "TL"].map((p) => [p, "XK", "vf", "Kosovo MFA list of countries that need no visa (ambasadat.net), read 26 Dec 2026"]),
    ...["GQ", "MC", "VA", "WS"].map((p) => [p, "AO", "vf", "Angolan Presidential Decree 189/23: tourism, 30 days per entry, read 26 Dec 2026"]),
    ...["BF", "GW"].map((p) => [p, "MR", "vf", "Mauritanian MFA: mutual visa waiver list, read 26 Dec 2026"]),
    ["TW", "XK", "vf", "Kosovo MFA: Taiwanese documents exempt with 2 weeks' notice to a mission, read 28 Dec 2026"],
    ...["NI", "PW"].map((p) => [p, "GD", "vf", "Embassy of Grenada in the USA, list of April 2024: no visa, read 28 Dec 2026"]),
    ...["AZ", "BA", "EG", "KG", "KZ", "TM"].map((p) => [p, "GD", "voa", "Embassy of Grenada in the USA, list of April 2024: visa at port of entry, read 28 Dec 2026"]),
    ["BJ", "GD", "vr", "Embassy of Grenada in the USA, list of April 2024: visa before arrival, read 28 Dec 2026"],
    ...["LI", "MW"].map((p) => [p, "SZ", "vf", "Embassy of Eswatini in Brussels: no visa, read 28 Dec 2026"]),
    ...["AZ", "NR", "IS"].map((p) => [p, "SZ", "vf", "High Commission of Eswatini, Kuala Lumpur: exempt from entry visa, read 30 Dec 2026"]),
    ["TV", "RS", "vf", "Serbian MFA visa regime page for Tuvalu: no visa up to 90 days in 180, read 30 Dec 2026"],
    ["UA", "MN", "vr", "Mongolian consular service: exempt only with an official invitation, read 30 Dec 2026"],
    ["CU", "MN", "vr", "Mongolian consular service: only diplomatic and official Cuban passports are exempt, read 30 Dec 2026"],
    ["MN", "CU", "vf", "Mongolian MFA list (ikon.mn, Mar 2026) and Cuban MFA agreement list: ordinary passports, 30 days, read 30 Dec 2026"],
    ["PS", "MN", "vr", "Mongolian immigration agency: not on the e-visa country list, and not exempt, read 31 Dec 2026"],
    ...["LT", "LV", "SK"].map((p) => [p, "BY", "vf", "President of Belarus: visa-free regime for 38 countries extended for 2027, read 31 Dec 2026"]),
    ["TG", "MA", "vf", "Embassy of Togo in Morocco: in force since 9 Sep 2022, ordinary passports, 90 days, read 2 Jan 2027"],
    ...["JP", "KR", "NZ", "PE"].map((p) => [p, "CN", Date.now() < Date.parse("2027-03-31T16:00:00Z") ? "vf" : "eta", "Chinese embassies: C-ETA required from 1 Apr 2027, read 2 Jan 2027"]),
    ["ML", "MA", "vf", "Malian government: Morocco ended the AEVM for all Malians on 27 Apr 2026, read 31 Dec 2026"],
    ...["BS", "GD", "VA", "ER"].map((p) => [p, "MN", "ev", "Mongolian immigration agency e-visa country list, read 30 Dec 2026"]),
    ...["TW", "TL"].map((p) => [p, "MO", "voa", "Macao Public Security Police: not exempt, entry permit at the border, read 30 Dec 2026"]),
    ["CM", "VU", "ev", "Vanuatu immigration: on the list that needs a visitor visa, read 28 Dec 2026"],
    ...["DZ", "EG", "KE", "ZA", "RW", "ST", "CF", "CM", "ET", "SC", "ZW"].map((p) => [p, "TG", "vf", "Togo, Council of Ministers of 26 May 2026: Africans visa-free for 30 days, read 29 Dec 2026"]),
    ["RW", "BW", "vf", "gov.bw: visa abolition with Rwanda takes immediate effect (May 2026), read 29 Dec 2026"],
    ...["XK", "PS", "TW"].map((p) => [p, "JM", "voa", "Jamaican MFA country listing, March 2025: visa at port of entry, read 29 Dec 2026"]),
    ...["NR", "KI"].map((p) => [p, "BZ", "vf", "Belize Immigration Department country table: visa not required, read 27 Dec 2026"]),
    ...["MU", "MH"].map((p) => [p, "UA", "vf", "Visa waiver agreement in force (iplex.com.ua treaty text), read 27 Dec 2026"]),
    ...["MA", "NO", "DK", "FR", "PL", "CN", "KR", "ZA", "UA", "ST"].map((p) => [p, "CV", "vf", "gov.cv list of visa-exempt countries, read 27 Dec 2026"]),
    ...["MR", "PH", "MX", "DZ", "IR", "PS"].map((p) => [p, "CV", "vr", "gov.cv list of countries that need a visa, read 27 Dec 2026"]),
    ["ZW", "BZ", "vr", "Belize Immigration Department country table: visa required, read 27 Dec 2026"],
    ["VU", "MW", "vf", "visitmalawi.mw lists Vanuatu as visa-exempt; High Commission reciprocity rule, read 22 Dec 2026"],
    ["AL", "XK", "idc","Kosovo MFA 'who needs a visa' page lists Albania (90 days, ID card), read 5 Dec 2026"],
    ...["BE", "BG", "HR", "CZ", "HU", "LU", "NL", "PL", "RO", "SK", "SI", "CH"].map((p) =>
      [p, "VN", "vf", "Vietnam Resolution 229/NQ-CP, visa-free 45 days 15 Aug 2025 to 14 Aug 2028"]),
  ];
  const recentBad = RECENT.filter(([p, d, want]) => (ctx.resolveStatus(p, d) || {}).status !== want)
    .map(([p, d, want, why]) => `${p}>${d}=${(ctx.resolveStatus(p, d) || {}).status} (want ${want}: ${why})`);
  check("recent official rule changes", recentBad, "wrong");
  const ANNEX_IV = "AF BD CD ER ET GH IR IQ NG PK SO LK";
  const common = (ctx.TRANSIT_RULES.SCHENGEN.requiredFor || []).slice().sort().join(" ");
  check("Schengen ATV common list = Visa Code Annex IV", common === ANNEX_IV.split(" ").sort().join(" ") ? [] : [common], "differs");
  const S = new Set(ctx.ETIAS.schengenStates), badStates = [];
  for (const [n, list] of Object.entries(ctx.SCHENGEN_NATIONAL_ATV.byNationality))
    for (const st of list) if (!S.has(st) || !ctx.byIso2[n]) badStates.push(`${n}>${st}`);
  check("national ATV rows valid", badStates, "rows");
}
// 5. Passport types (diplomatic / service / special). Until 18 Dec 2026 no check covered them, and a
// hand-written Turkish list showed Ireland and Cyprus visa-free for green passports for seven months.
{
  // a) No hand-typed rows: every variant map must come from a generated file that names its source.
  const vsrc = fs.readFileSync(path.join(ROOT, "data", "passport-variants.js"), "utf8").replace(/\/\/.*$/gm, "");
  const typed = vsrc.match(/\[\s*"[A-Z]{2}"\s*,\s*\d+\s*\]/g) || [];
  check("passport types: no hand-typed visa rows in data/passport-variants.js", typed.slice(0, 12), "rows");
  const noSource = [];
  for (const [p, types] of Object.entries(ctx.PASSPORT_VARIANTS)) for (const [k, v] of Object.entries(types))
    if (!/^https:\/\//.test(v.source || "")) noSource.push(`${p}/${k}`);
  check("passport types: every map names its source", noSource, "maps without a source");
  // b) The Turkish maps come from the ministry list and are re-read daily (backend/fetch-tr-mfa.js).
  const T = ctx.TR_PASSPORT_TYPES || {};
  const n = Object.keys(T.rows || {}).length, age = T.checked ? -days(T.checked) : 999;
  if (n < 170) fail("turkish passport types (MFA list)", `only ${n} destinations`);
  else if (age > 7) fail("turkish passport types (MFA list)", `last read ${T.checked}, ${age} days ago: backend/fetch-tr-mfa.js is failing`);
  else if (age > 2) warn("turkish passport types (MFA list)", `last read ${T.checked}`);
  else ok("turkish passport types (MFA list)", `${n} destinations, read ${T.checked}`);
  // c) Known answers, each read on the official page.
  const V = (p, d, k) => { const r = ctx.resolveVariantStatus(p, d, k) || {}; return r.status; };
  const CASES = [
    ["TR", "IE", "hususi", "vr", "Turkish MFA: green and grey passports need a visa for Ireland"],
    ["TR", "IE", "hizmet", "vr", "Turkish MFA: green and grey passports need a visa for Ireland"],
    ["TR", "IE", "diplomatik", "vf", "Turkish MFA: black passports 90 days in 180"],
    ["TR", "CY", "hususi", "vr", "Turkish MFA: every Turkish passport needs a visa for Cyprus"],
    ["TR", "CY", "diplomatik", "vr", "Turkish MFA: every Turkish passport needs a visa for Cyprus"],
    ["TR", "DE", "hususi", "vf", "Turkish MFA: green passports 90 days in 180 in Germany"],
    ["TR", "GB", "hususi", "vr", "Turkish MFA: all Turkish passports need a UK visa"],
    ["TR", "US", "diplomatik", "vr", "Turkish MFA: all Turkish passports need a US visa"],
    ["CN", "IE", "hizmet", "vr", "Ireland: service passports exempt only with a minister on an official visit"],
  ];
  const vBad = CASES.filter(([p, d, k, want]) => V(p, d, k) !== want).map(([p, d, k, want, why]) => `${p}/${k}>${d}=${V(p, d, k)} (want ${want}: ${why})`);
  check("passport type answers", vBad, "wrong");
  // d) Residence permits and Cyprus: Schengen documents count, except for TR and AZ citizens.
  const permitBad = [];
  const saved = ctx.ATLAS_RESIDENCE_PERMITS;
  ctx.ATLAS_RESIDENCE_PERMITS = ["SCHENGEN"];
  for (const [p, want] of [["TR", "vr"], ["AZ", "vr"], ["IN", "vf"], ["CN", "vf"]]) {
    const got = (ctx.applyResidenceUpgrade(ctx.resolveStatus(p, "CY"), p, "CY") || {}).status;
    if (got !== want) permitBad.push(`${p}>CY with a Schengen permit = ${got} (want ${want})`);
  }
  const ie = (ctx.applyResidenceUpgrade(ctx.resolveStatus("IN", "IE"), "IN", "IE") || {}).status;
  if (ie !== "vr") permitBad.push(`IN>IE with a Schengen permit = ${ie} (want vr: Ireland accepts no Schengen document)`);
  ctx.ATLAS_RESIDENCE_PERMITS = saved;
  check("Schengen permit answers for Cyprus and Ireland", permitBad, "wrong");
  // e) Turkish ordinary map against the ministry's own column. The site must never be MORE generous
  // than the ministry: backend/source-conflicts.js shows the stricter answer until the pair is settled
  // on the destination's own source. The ministry often leaves e-visas out, and a free stamp at the
  // border reads as visa-free, so those are not conflicts.
  const FREE_STAMP = new Set(["SZ", "ZA"]); // MFA: "kaşe tatbiki şeklinde ve harçsız" (free stamp at the border)
  const R = { idc: 0, vf: 1, eta: 2, ev: 3, voa: 4, vr: 5, ban: 6 };
  const fresh = [];
  // A pair settled on the destination's own official source (data/conflict-reviews.json) is not a conflict.
  let reviews = {};
  try { reviews = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "conflict-reviews.json"), "utf8")).reviews || {}; } catch (e) { /* none */ }
  for (const [d, row] of Object.entries(T.rows || {})) {
    if (!row.O || !ctx.byIso2[d]) continue;
    const r = ctx.resolveStatus("TR", d); if (!r) continue;
    const site = r.status === "idc" ? "vf" : r.status, mfa = row.O[0];
    if (R[site] >= R[mfa]) continue;
    if (reviews[`TR>${d}>${mfa}`]) continue;
    if (["ev", "voa", "eta"].includes(site)) continue;
    if (site === "vf" && mfa === "voa" && FREE_STAMP.has(d)) continue;
    fresh.push(`${d}: site ${site}, MFA ${mfa}`);
  }
  check("turkish ordinary map not more generous than the MFA list", fresh, "conflicts");
  // f) The review queue (docs/RULE-WATCH.md): strong conflicts nobody has settled on an official source.
  let cc = {}; try { cc = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "cross-check.json"), "utf8")); } catch (e) {}
  const openStrong = (cc.conflicts || []).filter((c) => c.strong && !c.reviewed);
  const shown = Object.values((ctx.SOURCE_CONFLICTS || {}).rows || {}).reduce((a, m) => a + Object.keys(m).length, 0);
  if (openStrong.length) warn("source conflicts waiting for review", `${openStrong.length} strong (rule-change issue lists the oldest ten daily); ${shown} shown at the stricter official answer`);
  else ok("source conflicts", `none open; ${shown} shown at the stricter official answer`);
}

{
  const { reconcile, loadResolver } = require(path.join(ROOT, "backend", "changelog.js"));
  const n = ctx.CHANGELOG.length, m = reconcile(ctx.CHANGELOG, SNAP, loadResolver()).length;
  check("changelog matches the map", n === m ? [] : [`${n - m} broken`], "entries");
}

{
  // Official application facts (data/official-sources.js): every entry names an https page and the
  // date it was read; fee rows that feed structured data carry a number and an ISO currency.
  const KINDS = new Set(["fee", "processing", "stay", "validity", "note"]), bad = [], stale = [];
  for (const [d, e] of Object.entries(ctx.OFFICIAL_SOURCES || {})) {
    if (!ctx.byIso2[d] && d !== "SCHENGEN") bad.push(`${d}: unknown country`);
    if (!e.portal || !/^https:\/\//.test(e.portal.url || "") || !e.portal.name) bad.push(`${d}: portal`);
    if (!/^https:\/\//.test(e.source || "")) bad.push(`${d}: source`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.checked || "") || days(e.checked) > 0) bad.push(`${d}: checked date`);
    else if (days(e.checked) < -120) stale.push(`${d} read ${e.checked}`);
    if (!Array.isArray(e.rows) || !e.rows.length) bad.push(`${d}: no rows`);
    for (const r of e.rows || []) {
      if (!KINDS.has(r.k) || !r.en || !r.tr) bad.push(`${d}: row ${r.k}`);
      if (r.price != null && (!(r.price > 0) || !/^[A-Z]{3}$/.test(r.cur || ""))) bad.push(`${d}: price ${r.price} ${r.cur}`);
      if (/[\u2013\u2014]/.test((r.en || "") + (r.tr || "")) && !/\d\u2013\d/.test(r.en + r.tr)) bad.push(`${d}: dash in copy`);
    }
  }
  check("official sources well formed", bad, "problems");
  if (stale.length) warn("official sources older than 120 days, read the page again", stale.join(", "));
  else ok("official sources fresh", `${Object.keys(ctx.OFFICIAL_SOURCES || {}).length} destinations`);
}
// Official links still answer (CI only: the daily workflow has open network; local runs skip it).
// Many government sites answer bots with 403/429 or a challenge page, so only a 404/410 or a dead
// host counts as broken, and even that is a warning: the entry must be read again by hand.
(async () => {
  if (process.env.CI) {
    const urls = new Set();
    for (const e of Object.values(ctx.OFFICIAL_SOURCES || {})) { urls.add(e.portal.url); urls.add(e.source); }
    const dead = [];
    for (const u of urls) {
      try {
        const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (travelnow.info link check)" } });
        if (r.status === 404 || r.status === 410) dead.push(`${u} (${r.status})`);
      } catch (err) { dead.push(`${u} (${err.cause?.code || err.name})`); }
    }
    if (dead.length) warn("official links not answering", dead.join(" "));
    else ok("official links answer", `${urls.size} urls`);
  }
  console.log(`${fails} failed, ${warns} warnings`);
  process.exit(fails ? 1 : 0);
})();
