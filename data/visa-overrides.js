// Curated corrections layer — consulted by resolveStatus (backend/frontend-tail.js)
// BEFORE the scraped data, so these survive the daily re-scrape (which only
// rewrites passports.js). Add ONLY entries backed by an authoritative source —
// never invent visa data.

// ───────────────────────────────────────────────────────────────────────────
// 1) Per-pair status overrides.  STATUS_OVERRIDES[passportIso2][destIso2] = { status, days }
//
// Cuba e-visa (tarjeta del turista): a fixed list of nationalities is INELIGIBLE
// for the online e-visa and must apply in person at a Cuban embassy/consulate
// (= visa required). Wikipedia lists Cuba as "eVisa" for these passports, which
// is misleading. Source: https://cubavisa.uk/countries-that-need-to-apply-directly
// (the list is set by the Cuban government and applies to all e-visa providers;
// confirmed by the reporter against the official https://evisacuba.cu portal).
const CUBA_EVISA_INELIGIBLE = [
  "AF", // Afghanistan
  "DZ", // Algeria
  "BD", // Bangladesh
  "CM", // Cameroon
  "ER", // Eritrea
  "ET", // Ethiopia
  "GH", // Ghana
  "GN", // Guinea
  "HT", // Haiti
  "IR", // Iran
  "IQ", // Iraq
  "KE", // Kenya
  "NP", // Nepal
  "NG", // Nigeria
  "PK", // Pakistan
  "PH", // Philippines
  "SL", // Sierra Leone
  "SO", // Somalia
  "LK", // Sri Lanka
  "SY", // Syria
  "UZ", // Uzbekistan
  "YE", // Yemen
];

window.STATUS_OVERRIDES = window.STATUS_OVERRIDES || {};
CUBA_EVISA_INELIGIBLE.forEach((pp) => {
  (window.STATUS_OVERRIDES[pp] = window.STATUS_OVERRIDES[pp] || {})["CU"] = { status: "vr", days: null };
});

// South Korea exempts 22 countries and regions from the K-ETA until 31 Dec 2027, so they
// enter without any prior authorisation. Extension notice (23 Nov 2026), "countries and
// regions that are currently exempt":
// https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332884&locale=en&pageIndex=1&tmpltNm=notice
// The 22 are enumerated by the Korean MOFA (30 Mar 2023):
// https://overseas.mofa.go.kr/gb-en/brd/m_23721/view.do?seq=33&page=1
// The scraped tables still read "ETA" (eVisa) for part of the list. Days are those of the
// scraped row.
["AU", "AT", "BE", "CA", "DK", "FI", "FR", "DE", "HK", "IT", "JP", "MO", "NL", "NZ", "NO", "PL", "SG", "ES", "SE", "TW", "GB", "US"].forEach((pp) => {
  (window.STATUS_OVERRIDES[pp] = window.STATUS_OVERRIDES[pp] || {})["KR"] = {
    status: "vf", days: pp === "TW" ? null : 90,
    note: "K-ETA requirement temporarily waived through 31 Dec 2027.",
  };
});

// Turkish ordinary passports: rows where the Turkish Ministry of Foreign Affairs list names the
// mechanism or the number of days and the scraped table disagreed. Read 2026-11-27:
// https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa
// Rows where the MFA only says "visa required" but the destination's own policy offers an eVisa
// or visa on arrival are left alone (the MFA list does not mention those options everywhere).
// tools/audit-data.js re-checks every row ("turkish passport answers").
window.TR_MFA_SOURCE = "https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa";
window.TR_MFA_ROWS = {
  KR: { status: "eta", days: 90, note: "Visa-free for 90 days, but a K-ETA is required before travel." },
  TW: { status: "ev", days: 30, note: "Free 30-day single-entry eVisa. The visa on arrival ended on 15 Jan 2026." },
  ID: { status: "vf", days: 30, note: "Visa-free for 30 days; submit the All Indonesia arrival declaration (QR code)." },
  LB: { status: "vf", days: 90, note: "Visa-free for 90 days in any 180." },
  WS: { status: "vf", days: 90 }, PW: { status: "vf", days: null }, TO: { status: "vf", days: 30 }, TV: { status: "vf", days: 30 },
  KN: { status: "vf", days: 90 },
  HT: { status: "voa", days: 90, note: "Tourist card on arrival, 90 days, USD 10." },
  KW: { status: "voa", days: 90, note: "Free 90-day visa issued at the border." },
  CV: { status: "voa", days: null, note: "Visa at the border or before travel." },
  AG: { status: "vf", days: 90 }, BH: { status: "ev", days: 30 }, FJ: { status: "vf", days: 90 },
  KZ: { status: "vf", days: 90, note: "90 days in any 180. From 1 Jul 2027 an electronic permit (qazeta.kz) is required at least 72 hours before travel." },
  CR: { status: "vf", days: 30, note: "30 days in any 180, can be extended to 90." },
  MO: { status: "vf", days: 30 }, MU: { status: "vf", days: 30 },
  MX: { status: "ev", days: 30, note: "30-day single-entry eVisa for arrivals by air." },
  PE: { status: "vf", days: 90 }, LC: { status: "vf", days: 42 }, TT: { status: "vf", days: 30 },
  VU: { status: "vf", days: 30 }, ZM: { status: "vf", days: 30 }, GE: { status: "vf", days: 365 },
};
Object.assign((window.STATUS_OVERRIDES["TR"] = window.STATUS_OVERRIDES["TR"] || {}), window.TR_MFA_ROWS);

// Montenegrin ordinary passports → Türkiye: the 2008 visa exemption agreement is suspended for
// ordinary ("umuma mahsus") passports by Presidential Decision 12026 of 26 Nov 2026, in force on
// publication in the Official Gazette 33443 of 27 Nov 2026 (reply to Montenegro's visa requirement
// for Turkish citizens from 1 Nov 2026). Diplomatic, service and special passports are not covered.
// Wikipedia still listed 90 days visa-free when this was added (2026-11-28).
// Date corrected 2026-12-03 (rule watch issue #56): the Turkish MFA pages now say ordinary passport holders
// need a visa "as of 7 December 2026" (https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa,
// https://www.mfa.gov.tr/yabancilarin-tabi-oldugu-vize-rejimi.tr.mfa). The row stays "vr" (the scraped
// table already says vr); the note gives the start date for anyone arriving before it.
(window.STATUS_OVERRIDES["ME"] = window.STATUS_OVERRIDES["ME"] || {})["TR"] = {
  status: "vr", days: null,
  note: "Visa required from 7 Dec 2026: Türkiye suspended visa-free entry for Montenegrin ordinary passports (Presidential Decision 12026). Official passports stay visa-free for 90 days in 180.",
};

// Belize → Uzbekistan: the Uzbek MFA list "List of countries for whose citizens visa-free regime has
// been introduced in the Republic of Uzbekistan" puts Belize under "Up to 30 days" (no. 68).
// https://gov.uz/en/mfa/pages/o-zbekiston-respublikasi-vizasi (latest update 2026-06-01), read 2026-12-01
// after the rule watch cross-check (issue #48). Wikipedia's Belizean page still said eVisa.
(window.STATUS_OVERRIDES["BZ"] = window.STATUS_OVERRIDES["BZ"] || {})["UZ"] = {
  status: "vf", days: 30,
  note: "Visa-free for up to 30 days (Uzbek Ministry of Foreign Affairs list).",
};

// Albania → Kosovo: the Kosovo MFA page "Who needs a Kosovo visa" lists Albania: visit or transit without a
// visa for up to 90 days within 6 months with a travel document or identity card.
// https://arkivi.mfa-ks.net/al/sherbimet_konsullore/503/kush-ka-nevoj-pr-viza-t-kosovs/503.html, read
// 2026-12-05 after the rule watch cross-check (issue #65). Albania's Wikipedia page has no Kosovo row, so the
// pair fell back to that page's default (eVisa). Not a rule change: our answer was wrong.
(window.STATUS_OVERRIDES["AL"] = window.STATUS_OVERRIDES["AL"] || {})["XK"] = {
  status: "vf", days: 90,
  note: "Visa-free for up to 90 days in 6 months; an identity card is enough (Kosovo Ministry of Foreign Affairs).",
};

// Türkiye → Equatorial Guinea: the Turkish MFA notice "Ekvator Ginesi'ne Seyahat Edecek Türk Vatandaşlarının
// Dikkatine" says the 2021 agreement (in force 18 Nov 2021) covers diplomatic, official, service and special
// passports only; ordinary passports still need a visa from the Embassy in Ankara. The MFA country list agrees.
// https://www.mfa.gov.tr/ekvator-ginesi-seyahat-edecek-turk-vatandaslarinin-dikkatine.tr.mfa, read 2026-12-22
// (rule watch issue #109). The Turkish passport page on Wikipedia said visa-free.
(window.STATUS_OVERRIDES["TR"] = window.STATUS_OVERRIDES["TR"] || {})["GQ"] = {
  status: "vr", days: null,
  note: "Visa required for ordinary passports; apply at the Embassy of Equatorial Guinea in Ankara. The visa waiver covers diplomatic, service and special passports only (Turkish MFA).",
};

// Türkiye → The Gambia: the Gambian government page "Immigration and Visa Information" exempts only UK, EU,
// Commonwealth and ECOWAS citizens and nations with a reciprocal exemption agreement; others get a visa from a
// Gambian mission (there is one in Ankara). The Turkish MFA list also says visa required.
// https://gambia.gov.gm/?p=8640, read 2026-12-22 (rule watch issue #109). Wikipedia's Turkish page said visa-free.
(window.STATUS_OVERRIDES["TR"] = window.STATUS_OVERRIDES["TR"] || {})["GM"] = {
  status: "vr", days: null,
  note: "Visa required; apply at the Embassy of The Gambia in Ankara (Gambian government page, Turkish MFA list).",
};

// Iraq → Egypt: Egypt's e-Visa portal (Ministry of Interior) lists Iraq among the nationalities that
// "may be issued with an e-Visa" and says a foreign citizen "generally must first obtain an e-Visa".
// https://www.visa2egypt.gov.eg/eVisa/FAQ ("Who requires a visa"), read 2026-12-01. Wikipedia's Iraqi
// page said visa-free, probably from the Egypt-Iraq exemption agreement reported signed on 23 Nov 2026 (rule watch, not read in an official text); its entry
// into force has not been announced. Re-check when it is (TODO rule watch).
(window.STATUS_OVERRIDES["IQ"] = window.STATUS_OVERRIDES["IQ"] || {})["EG"] = {
  status: "ev", days: null,
  note: "e-Visa required: Egypt's official e-Visa portal lists Iraq among eligible nationalities.",
};

// Vanuatu → Malawi: the Malawi government tourism page lists Vanuatu among visa-exempt countries
// ("VISA Free", https://visitmalawi.mw/?p=2119, read 2026-12-22). The Malawi High Commission in London
// (https://malawihighcommission.co.uk/index.php/visa, read 2026-12-22) does not list Vanuatu and exempts
// nationals of countries that charge Malawians no visa fee; Malawians are visa-free in Vanuatu. Our table
// said eVisa from the passport page. Not a rule change: our answer was wrong (rule watch issue #109).
// Neither page gives a length of stay, so days stay empty.
(window.STATUS_OVERRIDES["VU"] = window.STATUS_OVERRIDES["VU"] || {})["MW"] = {
  status: "vf", days: null,
  note: "Visa-free: Malawi's official tourism page lists Vanuatu among visa-exempt countries (subject to reciprocity).",
};

// Panama → Serbia: the Serbian Ministry of Foreign Affairs page for Panama says of ordinary passports "No visas
// required for visits of up to 90 days within period of 180 days"
// (https://mfa.gov.rs/en/citizens/travel-serbia/visa-regime/panama, read 2026-12-22). The two countries signed a
// visa-free travel agreement, reported by the same ministry on 24 Jun 2026:
// https://mfa.gov.rs/en/press-service/statements/djuric-successful-visit-panama-serbia-continues-strengthen-its-global-network-partnerships
// Neither page gives the date it took effect. The passport page still said "visa required" (rule watch issue #115).
(window.STATUS_OVERRIDES["PA"] = window.STATUS_OVERRIDES["PA"] || {})["RS"] = {
  status: "vf", days: 90,
  note: "Visa-free for up to 90 days within 180 days (Serbian Ministry of Foreign Affairs).",
};

// Saint Lucia → Serbia: same ministry, page for Saint Lucia, ordinary passports: "No visas required for visits up
// to 90 days within period of 180 days" (https://mfa.gov.rs/en/citizens/travel-serbia/visa-regime/sveta-lucija,
// read 2026-12-22). Agreement signed 27 Jun 2025:
// https://mfa.gov.rs/en/press-service/statements/serbia-and-saint-lucia-sign-visa-liberalization-agreement
(window.STATUS_OVERRIDES["LC"] = window.STATUS_OVERRIDES["LC"] || {})["RS"] = {
  status: "vf", days: 90,
  note: "Visa-free for up to 90 days within 180 days (Serbian Ministry of Foreign Affairs).",
};

// Bosnia and Herzegovina → Azerbaijan: ordinary passports are visa-free from 1 Aug 2026 to 1 Aug 2027, up to three
// entries of up to 30 days each (one-sided Azerbaijani decision, together with Singapore). Sources: Azerbaijani MFA,
// group IV of https://mfa.gov.az/en/category/visa/visa-free-countries (read 2026-12-23), and APA, 1 Aug 2026:
// https://en.apa.az/foreign-policy/azerbaijan-introduces-visa-free-regime-for-citizens-of-bosnia-and-herzegovina-singapore-from-today-518587
// The passport page still said eVisa (rule watch issue #119).
(window.STATUS_OVERRIDES["BA"] = window.STATUS_OVERRIDES["BA"] || {})["AZ"] = {
  status: "vf", days: 30,
  note: "Visa-free until 1 Aug 2027: up to three entries of up to 30 days each (Azerbaijani Ministry of Foreign Affairs).",
};

// Montenegro → Azerbaijan: the same ministry page names Montenegro only for Azerbaijanis travelling there, and its
// visa-free list for foreigners covers Montenegrin diplomatic and service passports only. Montenegro is on the e-visa
// list, stay up to 30 days (https://riga.mfa.gov.az/en/content/59/asan-viza-e-visa, read 2026-12-23). Our table said
// visa-free from the passport page. Not a dated rule change: our answer was wrong (rule watch issue #119).
(window.STATUS_OVERRIDES["ME"] = window.STATUS_OVERRIDES["ME"] || {})["AZ"] = {
  status: "ev", days: 30,
  note: "eVisa for ordinary passports, stay of up to 30 days (Azerbaijani Ministry of Foreign Affairs).",
};

// Suriname → Chile: the Chilean consular visa table (2025 edition) says no visa, 90 days, and that the agreement for
// ordinary passports has been in force since 20 May 2022. Read 2026-12-23 (rule watch issue #119):
// https://www.consulado.gob.cl/consulados/site/docs/20190220/20190220161313/cuadro_de_visas_resumido_2025.pdf
(window.STATUS_OVERRIDES["SR"] = window.STATUS_OVERRIDES["SR"] || {})["CL"] = {
  status: "vf", days: 90,
  note: "Visa-free for up to 90 days (Chilean consular visa table).",
};

// Saint Lucia → Venezuela: the Venezuelan Consulate General in Bilbao lists Saint Lucia among ordinary passports that
// need no tourist visa, up to 90 days (https://www.consulvenbilbao.org/tramites_viajar_venezuela.html, undated, read
// 2026-12-23). El Diario quotes the same entry from the embassy in Madrid (6 Mar 2026). The ministry's own list
// (mppre.gob.ve) could not be opened. The passport page said eVisa (rule watch issue #119).
(window.STATUS_OVERRIDES["LC"] = window.STATUS_OVERRIDES["LC"] || {})["VE"] = {
  status: "vf", days: 90,
  note: "Visa-free for tourist stays of up to 90 days (Venezuelan Consulate General in Bilbao).",
};

// China → Uruguay: visa-free only from 1 Jan 2027 (government resolution announced 23 Dec 2026). Chip-enabled ordinary
// passports, tourism or business, 90 days renewable for another 90, entry only at Carrasco and Laguna del Sauce
// airports and the ports of Montevideo, Colonia and Carmelo. Source: Xinhua, 24 Dec 2026,
// https://www.news.cn/world/20261224/fb286180ecf540b790e809cf2609303e/c.html (rule watch issue #122). Wikipedia switched
// to visa-free on 23 Dec, nine days early, so the date is checked here and the answer changes by itself.
(window.STATUS_OVERRIDES["CN"] = window.STATUS_OVERRIDES["CN"] || {})["UY"] =
  Date.now() < Date.parse("2027-01-01T03:00:00Z") // midnight in Uruguay (UTC-3)
    ? { status: "vr", days: null,
        note: "Visa required until 31 Dec 2026. Visa-free from 1 Jan 2027 for ordinary passports with a chip, tourism or business, up to 90 days." }
    : { status: "vf", days: 90,
        note: "Ordinary passports with a chip, tourism or business. Entry only at Carrasco and Laguna del Sauce airports and the ports of Montevideo, Colonia and Carmelo." };

// Montenegro → Russia: the 2008 travel agreement ends on 30 Dec 2026 after Montenegro left it, and from that day Montenegrins
// enter on visas "with all types of passports". Source: Russian embassy in Podgorica, 30 Oct 2026, https://t.me/ambasadarusije/2297,
// quoted by Tanjug (https://www.tanjug.rs/region/politika/293982/) and RBC. Montenegro is not among the 64 countries on Russia's
// e-visa list (washington.mid.ru e-visa page, read 2026-12-30, #148), so this is a visa from a consulate.
// For the changelog entry once the scrape shows it: effective 2026-12-30, announced 2026-10-30, leadAt 2026-12-29T23:33:04Z.
(window.STATUS_OVERRIDES["ME"] = window.STATUS_OVERRIDES["ME"] || {})["RU"] = {
  status: "vr", days: null,
  note: "Visa required since 30 Dec 2026, for all passport types (Russian embassy in Podgorica). The 2008 visa-free agreement has ended.",
};

// India → Malaysia: the visa exemption ends and a visa is needed before arrival from 1 Jan 2027. Source: High Commission of
// Malaysia in New Delhi, notice of 25 Nov 2026, https://www.kln.gov.my/web/ind_new-delhi/post/-9 (applications on the MyVISA
// portal since 1 Dec). The same mission's page "eVISA of Indian Nationals" describes the eVISA issued through that portal:
// https://www.kln.gov.my/web/ind_new-delhi/post/evisa-of-indian-nationals (both read 2026-12-30, #148).
// The date is checked here, so the answer changes by itself.
(window.STATUS_OVERRIDES["IN"] = window.STATUS_OVERRIDES["IN"] || {})["MY"] =
  Date.now() < Date.parse("2026-12-31T16:00:00Z") // midnight in Malaysia (UTC+8)
    ? { status: "vf", days: 30,
        note: "Visa-free until 31 Dec 2026. From 1 Jan 2027 a visa is needed before arrival: apply for the eVISA on the MyVISA portal." }
    : { status: "ev", days: null,
        note: "Visa needed before arrival since 1 Jan 2027 (High Commission of Malaysia, New Delhi). Apply for the eVISA on the MyVISA portal, malaysiavisa.imi.gov.my." };

// Kuwait → Albania: visa needed from 1 Jan 2027. The Council of Ministers decision of 18 Dec 2026 deletes Kuwait from Annex 3
// (visa-free) of Decision 858/2021 and adds it to Annex 4 (visa), with effect from 1 January 2027:
// https://www.kryeministria.al/newsroom/vendime-te-miratuara-ne-mbledhjen-e-keshillit-te-ministrave-date-18-dhjetor-2026/
// Saudi Arabia, Qatar → Albania: the tourist exemption ran from 15 Apr to 31 Dec 2026 (Interior Ministry visa regime page,
// https://punetejashtme.gov.al/en/regjimi-i-vizave-per-te-huajt/, and the Council of Ministers decision of 19 Mar 2026). No
// extension in the December 2026 decisions. All read 2027-01-01 (rule watch issue #158). If a new seasonal exemption is
// decided (both 2025 and 2026 had one from 15 April), change these rows. Shown as e-visa like every other nationality that
// needs a visa for Albania in this dataset.
// For the changelog entries once the scrape shows them: KW effective 2027-01-01, announced 2026-12-18; SA, QA effective
// 2027-01-01; leadAt 2027-01-01T03:14:00Z for all three.
(window.STATUS_OVERRIDES["KW"] = window.STATUS_OVERRIDES["KW"] || {})["AL"] = {
  status: "ev", days: null,
  note: "Visa needed since 1 Jan 2027 (Albanian Council of Ministers, 18 Dec 2026). The visa-free entry for Kuwaiti citizens has ended.",
};
for (const p of ["SA", "QA"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["AL"] = {
    status: "ev", days: null,
    note: "Visa needed since 1 Jan 2027. The visa-free entry for tourists ran from 15 Apr to 31 Dec 2026 (Albanian Interior Ministry).",
  };
}

// African passports → Republic of the Congo: no visa since 1 Jan 2027, but an electronic travel authorisation (e-TA).
// Law 23-2026 of 26 Dec 2026, in the government's report of the Council of Ministers of 28 Dec 2026, which gives the start
// date: https://www.adiac-congo.com/content/compte-rendu-du-conseil-des-ministres-du-lundi-28-decembre-172986
// The government's report of 14 Oct 2026 says exempt Africans must present the authorisation ("sont tenus de présenter"):
// https://sgg.cg/ccm/compte-rendu-cm-14-octobre-2026.pdf
// Interior ministry e-TA page: for visa-exempt nationals, up to 90 days per entry, valid 24 months, answer within 3 days,
// fee not published yet: https://interieur.gouv.cg/e-services/e-ta (all read 2027-01-01, #158).
// Left out: passports that were already visa-free (CM, CF, TD, GQ, GA, CI).
for (const p of ("DZ AO BJ BW BF BI CV KM CD DJ EG ER SZ ET GM GH GN GW KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW " +
  "ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW").split(" ")) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["CG"] = {
    status: "eta", days: 90,
    note: "No visa since 1 Jan 2027 for African citizens, but an electronic travel authorisation (e-TA) is needed before travel: interieur.gouv.cg/e-services/e-ta. The fee has not been published, and the government has not said how the first weeks will be handled, so ask your airline.",
  };
}

// African passports → Chad: no visa since 1 Jan 2027. Decree 2249/PR/PM/MSPI/2026 of 29 Sep 2026, Official Gazette of Chad,
// September 2026, pages 7-12 (copy: https://transitionautchad.online/wp-content/uploads/2026/10/JOURNAL-SEPTEMBRE-2026.pdf):
// art. 6 nationals of African states recognised by Chad, every passport type; art. 7 free online travel declaration, not an
// authorisation; art. 11 stay of 30 days; art. 13-16 CEMAC and CEEAC nationals follow the free-movement agreements; art. 70
// in force on 1 Jan 2027. The gazette copy is on a third-party site, so each passport below was also checked against the
// exempt list of the government e-visa portal, https://evisa.td/ (both read 2027-01-01, rule watch issue #161).
// Left out: KM, SZ, MU, ST, SC (covered by the decree's wording, but not on the portal's list) and CM, CF, CG, GA, GQ
// (already visa-free). For the changelog entries once the scrape shows them: effective 2027-01-01, announced 2026-07-16,
// leadAt 2027-01-01T12:42:27Z.
for (const p of ("DZ BJ BW BF CV CI DJ EG ER ET GM GH GN GW KE LS LR LY MG MW ML MR MA MZ NA NE NG SN SL SO ZA SS SD TZ TG " +
  "TN UG ZM ZW").split(" ")) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["TD"] = {
    status: "vf", days: 30,
    note: "No visa for African citizens under a decree in force since 1 Jan 2027 (no. 2249 of 29 Sep 2026). A free online travel declaration is required before departure, and a yellow fever certificate.",
  };
}
// CEEAC members outside CEMAC: the decree's 30-day limit does not apply to them and it ties the stay to agreements, so no number.
for (const p of ["AO", "BI", "CD", "RW"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["TD"] = {
    status: "vf", days: null,
    note: "No visa for African citizens under a decree in force since 1 Jan 2027 (no. 2249 of 29 Sep 2026). The length of stay follows the Central African free-movement agreements: ask the Chadian embassy. A free online travel declaration is required before departure, and a yellow fever certificate.",
  };
}
// Other passports on the same portal list (https://evisa.td/, read 2027-01-01, #161). The portal gives no length of stay.
for (const p of ["BB", "DM", "FM", "KW", "VC", "SR"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["TD"] = {
    status: "vf", days: null,
    note: "On the visa-exempt list of Chad's official e-visa portal, evisa.td (read 1 Jan 2027). The portal does not state the length of stay.",
  };
}
// Hong Kong → Chad: not on that list any more, and everyone not listed applies for an e-visa.
(window.STATUS_OVERRIDES["HK"] = window.STATUS_OVERRIDES["HK"] || {})["TD"] = {
  status: "ev", days: null,
  note: "Not on the visa-exempt list of Chad's official e-visa portal, evisa.td (read 1 Jan 2027).",
};

// São Tomé and Príncipe, Djibouti, Micronesia → Barbados: no visa, maximum 90 days. Source: Barbados Ministry of Foreign
// Affairs visa list, August 2022 (still the ministry's current list, read 2026-12-24, rule watch issue #122):
// https://www.foreign.gov.bb/wp-content/uploads/2022/08/Updated-visa-list-August-2022.pdf
// The passport pages said visa required.
for (const p of ["ST", "DJ", "FM"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["BB"] = {
    status: "vf", days: 90,
    note: "Visa-free for up to 90 days (Barbados Ministry of Foreign Affairs).",
  };
}

// São Tomé and Príncipe → Angola: agreement signed 22 Dec 2020 covers ordinary passports, up to 90 days, in force
// provisionally 30 days after signature, five years with automatic renewal. Source: Angolan Presidential Decree 153/21,
// https://lex.ao/docs/presidente-da-republica/2021/decreto-presidencial-n-o-153-21-de-11-de-junho/ (read 2026-12-24, #122).
(window.STATUS_OVERRIDES["ST"] = window.STATUS_OVERRIDES["ST"] || {})["AO"] = {
  status: "vf", days: 90,
  note: "Visa-free for up to 90 days (Angolan Presidential Decree 153/21).",
};

// Everyone → Cape Verde: the government publishes both lists, read 2026-12-27 (rule watch issue #137).
//   No visa, with the days per country: https://www.gov.cv/en/paises-isentos-de-visto-para-cabo-verde
//   Visa before travel (91 countries): https://www.gov.cv/en/paises-com-visto-obrigatorio-para-cabo-verde, the same list as
//   Despacho 244/GMAI, in force since 1 Jan 2026, corrected on 23 Jan 2026 (https://boe.incv.cv/Bulletins/DownloadAct?id=89461).
// EASE is a pre-registration, not a visa. Cuba is left out: its row says "duration of mission". A country on neither list
// keeps the scraped answer. Puerto Rico and Tokelau are on the visa list but have no passport of their own here.
for (const [days, list] of [
  [180, "AO GW MZ UA"],
  [90, "BJ BF GM GH GN CI LR MO ML NE NG SN SL KR TG"],
  [60, "RU ST"],
  [30, "AD AT BE BR BG CA CN HR CY CZ DK EE FI FR DE GR HK HU IS IE IT LV LI LT LU MT MC MA NL NO PL PT RO SM SG SK SI ZA ES SE CH TL GB US VA"],
]) {
  for (const p of list.split(" ")) {
    (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["CV"] = {
      status: "vf", days,
      note: `Visa-free for up to ${days} days (Government of Cape Verde). Pre-register on the EASE portal before travel.`,
    };
  }
}
for (const p of ("AF DZ AM AZ BH BD BY BO BW BN BI BT KH KZ TD CL CO KM CG KP CR DJ DM EG SV EC ER SZ ET PH GA GT GY HT HN YE " +
  "ID IR IQ JM JO KI LA LS LB LY MG MW MR MX MN MM NA NR NP NI OM PS PW PA PG PK PY PE KG CF CD DO WS SY SO LK SD SS SR TJ TZ " +
  "TO TT TN TM TV UG UZ VU VE VN ZM ZW").split(" ")) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["CV"] = {
    status: "vr", days: null,
    note: "Visa needed before travel, no visa on arrival (Government of Cape Verde, since 1 January 2026).",
  };
}

// Mauritius, Marshall Islands → Ukraine: visa waiver agreements cover ordinary passports, up to 90 days in any 180.
// Mauritius: in force 19 Apr 2025, https://iplex.com.ua/doc.php?code=480_001-24. Marshall Islands: in force 7 May 2020,
// https://iplex.com.ua/doc.php?code=584_001-19 (treaty texts with entry-into-force dates, read 2026-12-27, #137).
for (const p of ["MU", "MH"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["UA"] = {
    status: "vf", days: 90,
    note: "Visa-free for up to 90 days in any 180 (visa waiver agreement with Ukraine).",
  };
}

// Nauru, Kiribati → Belize: "Visa Required: NO"; Zimbabwe → Belize: "Visa Required: YES" in the Belize Immigration
// Department's country table, https://immigration.gov.bz/visa/visa-who-qualify/ (read 2026-12-27, rule watch issue #135;
// Nauru is listed as "Republic of Naoero"). The table states no stay limit for Nauru and Kiribati, so none is shown.
// These correct older errors in the scraped tables; no start date is known.
for (const p of ["NR", "KI"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["BZ"] = {
    status: "vf", days: null,
    note: "No visa needed (Belize Immigration Department). The table does not state a stay limit.",
  };
}
(window.STATUS_OVERRIDES["ZW"] = window.STATUS_OVERRIDES["ZW"] || {})["BZ"] = {
  status: "vr", days: null,
  note: "Visa required (Belize Immigration Department country table).",
};

// Belize, Guyana, Samoa → Tanzania: on the list "Countries which their nationals do not require visa" of the Tanzanian
// Embassy in the USA, https://www.us.tzembassy.go.tz/services/type-of-visa (read 2026-12-26, rule watch issue #132). The
// Embassy in Saudi Arabia's eligibility table says "No Visa Requirements" for Belize too. No stay limit is stated there.
for (const p of ["BZ", "GY", "WS"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["TZ"] = {
    status: "vf", days: null,
    note: "No visa needed (Embassy of Tanzania in the USA). The embassy does not state a stay limit.",
  };
}

// Bahrain, Kuwait, Oman, Guyana, Timor-Leste → Kosovo: on the foreign ministry's current list of countries that need no
// visa, https://ambasadat.net/visas (read 2026-12-26, #132). The ministry's archived page gives 90 days within 6 months
// for Kuwait and Oman; for the other three no stay limit was found, so none is shown. The archived page still asked
// Guyanese for a visa; the current list replaces it.
for (const [p, days] of [["KW", 90], ["OM", 90], ["BH", null], ["GY", null], ["TL", null]]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["XK"] = {
    status: "vf", days,
    note: days ? "Visa-free for up to 90 days within 6 months (Kosovo Ministry of Foreign Affairs)."
      : "No visa needed (Kosovo Ministry of Foreign Affairs). The ministry's list does not state a stay limit.",
  };
}

// Taiwan → Kosovo: the foreign ministry exempts holders of Taiwanese travel documents from the visa, provided they notify
// a Kosovo mission at least two weeks ahead. https://ambasadat.net/visas (read 2026-12-28, rule watch issue #142).
(window.STATUS_OVERRIDES["TW"] = window.STATUS_OVERRIDES["TW"] || {})["XK"] = {
  status: "vf", days: null,
  note: "No visa needed, but you must notify a Kosovo embassy or consulate at least 2 weeks before travel (Kosovo Ministry of Foreign Affairs).",
};

// Grenada: "Visa Requirements for Traveling to Grenada", Embassy of Grenada in the USA, updated April 2024 (read 2026-12-28,
// #142): https://grenadaembassyusa.org/wp-content/uploads/2024/07/Visa-Requirements-for-Grenada-final-UPDATED-April-2024-Approved1.pdf
// The London High Commission's list still says a visa is needed for Nicaragua and Palau, but it dates from June 2019;
// the embassy in Beijing (2021) agrees with the newer one. "Port of Entry" = visa granted on arrival.
for (const [codes, status, note] of [
  [["NI", "PW"], "vf", "No visa needed (Embassy of Grenada in the USA, list of April 2024). The list does not state a stay limit."],
  [["AZ", "BA", "EG", "KG", "KZ", "TM"], "voa", "Visa granted on arrival (Embassy of Grenada in the USA, list of April 2024). Check with a Grenadian mission before you travel: its London office asks for a pre-clearance letter."],
  [["BJ"], "vr", "Visa needed before arrival (Embassy of Grenada in the USA, list of April 2024)."],
]) for (const p of codes) (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["GD"] = { status, days: null, note };

// African passports → Togo: no visa for stays of up to 30 days since 18 May 2026 (Ministry of Security), confirmed by the
// decree adopted in the Council of Ministers of 26 May 2026. A travel declaration on voyage.gouv.tg is still needed at least
// 24 hours before arrival. Source: the government's own site, read 2026-12-29 (rule watch issue #144):
// https://www.republiquetogolaise.tg/gestion-publique/2705-11936-conseil-des-ministres-du-26-mai-2026
// Left out: passports that were already visa-free (the ECOWAS and AES states, BW, TN and MA).
for (const p of ("DZ AO BI CF TD KM CG CD DJ EG GQ ER SZ GA KE LS LY MG MR MU MZ NA RW ST SO ZA SS SD TZ UG ZM " +
  "CM ET MW SC ZW").split(" ")) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["TG"] = {
    status: "vf", days: 30,
    note: "Visa-free for up to 30 days (Government of Togo, since 18 May 2026). File the travel declaration on voyage.gouv.tg at least 24 hours before arrival.",
  };
}

// Rwanda → Botswana: visa abolition for ordinary passports, signed during the state visit of 6 May 2026. The Botswana
// government says it takes immediate effect: https://www.gov.bw/botswana-and-rwanda-sign-six-bilateral-agreements
// Rwanda's foreign ministry confirms that ordinary passports are covered:
// https://minaffet.gov.rw/updates/news-details/minister-nduhungirehe-co-chairs-2nd-jpcc-between-rwanda-and-botswana
// Neither page states a stay limit (read 2026-12-29, #144).
(window.STATUS_OVERRIDES["RW"] = window.STATUS_OVERRIDES["RW"] || {})["BW"] = {
  status: "vf", days: null,
  note: "No visa needed since May 2026 (Government of Botswana). The announcement does not state a stay limit.",
};

// Kosovo, Palestine, Taiwan → Jamaica: "YES - poe, Affidavit of Identity required", poe = visa issued at the port of entry.
// Foreign ministry country listing, March 2025: https://embwashington.mfaft.gov.jm/pdf/Country-Listing-March-3-2025.pdf
// (read 2026-12-29, #144). We showed visa required.
for (const p of ["XK", "PS", "TW"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["JM"] = {
    status: "voa", days: null,
    note: "Visa issued at the port of entry, with an Affidavit of Identity (Jamaican Ministry of Foreign Affairs, March 2025).",
  };
}

// Liechtenstein, Malawi → Eswatini: named under "Nationals of the following countries do not require visas" by the Embassy of
// Eswatini in Brussels, https://www.eswatini-embassy.eu/practical-information/ (undated, read 2026-12-28, #142). That list is
// incomplete (no Germany or France), so a country missing from it proves nothing.
for (const p of ["LI", "MW"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["SZ"] = {
    status: "vf", days: null,
    note: "No visa needed (Embassy of Eswatini in Brussels). The embassy does not state a stay limit.",
  };
}

// Azerbaijan, Nauru, Iceland → Eswatini: on the list of nationals exempt from an entry visa of the High Commission of Eswatini in
// Kuala Lumpur, https://swazilandkualalumpur.org/consular_services/visa.php (undated and old: it still names Yugoslavia; read
// 2026-12-30, #150). Second source: the destination's Wikipedia page for AZ and NR, the Brussels embassy's list for IS.
// Burkina Faso and China are only on the Kuala Lumpur list, so they stay unchanged.
for (const p of ["AZ", "NR", "IS"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["SZ"] = {
    status: "vf", days: null,
    note: "No visa needed (High Commission of Eswatini in Kuala Lumpur). The page does not state a stay limit.",
  };
}

// Tuvalu → Serbia: "No visas required for visits of up to 90 days within period of 180 days", ordinary passports.
// https://www.mfa.gov.rs/en/citizens/travel-serbia/visa-regime/tuvalu (read 2026-12-30, #150). Agreement signed Nov 2024.
(window.STATUS_OVERRIDES["TV"] = window.STATUS_OVERRIDES["TV"] || {})["RS"] = {
  status: "vf", days: 90,
  note: "No visa for up to 90 days within 180 days (Serbian Ministry of Foreign Affairs).",
};

// Ukraine → Mongolia: the exemption (up to 90 days) is only for travellers "with official invitation", so an ordinary visit
// needs a visa. https://en.consul.mn/visa/c/83 (read 2026-12-30, #150). Ukraine is not on the e-visa list either.
(window.STATUS_OVERRIDES["UA"] = window.STATUS_OVERRIDES["UA"] || {})["MN"] = {
  status: "vr", days: null,
  note: "Visa required, unless you hold an official invitation: then up to 90 days without a visa (Mongolian consular service).",
};

// Cuba → Mongolia: the 2001 agreement is not symmetrical. Mongolians enter Cuba with any passport, but Cubans are exempt only
// with diplomatic and official passports: https://en.consul.mn/visa/c/83 (read 2026-12-30, #152), and the Cuban foreign
// ministry's list of waiver agreements (cubaminrex.cu, 2018) leaves ordinary Cuban passports out as well. Cuba is not on the
// e-visa list either (https://immigration.gov.mn/en/evisa-country-list/).
(window.STATUS_OVERRIDES["CU"] = window.STATUS_OVERRIDES["CU"] || {})["MN"] = {
  status: "vr", days: null,
  note: "Visa required for ordinary passports. Only diplomatic and official passports are exempt, up to 30 days (Mongolian consular service).",
};

// Mali → Morocco: the electronic travel authorisation (AEVM) no longer applies to any Malian national since 27 Apr 2026. Source:
// Malian government site, 24 Apr 2026, quoting letter 077/26/FA of the Moroccan embassy in Bamako:
// https://gouvernement.ml/cooperation-mali-maroc-fin-de-lautorisation-electronique-de-voyage-aevm/ (read 2026-12-31, #154).
// The AEVM was a pre-arrival check for visa-exempt travellers, not a visa. The notice names no length of stay; the 90 days are
// the ones the passport page already gave. For the changelog entry once the scrape shows it: effective 2026-04-27,
// announced 2026-04-23, a late correction on our side.
(window.STATUS_OVERRIDES["ML"] = window.STATUS_OVERRIDES["ML"] || {})["MA"] = {
  status: "vf", days: 90,
  note: "Visa-free. The electronic travel authorisation (AEVM) has not been required since 27 Apr 2026 (Government of Mali).",
};

// Togo → Morocco: visa-free for ordinary passports, tourism or business, up to 90 days. Agreement of 21 Jul 2022, in force since
// 9 Sep 2022 according to the Togolese foreign ministry. Source: site of the Togolese embassy in Morocco,
// https://media.ambassadetogo.ma/fr/9/article/1924 (read 2027-01-02, #163); the state agency MAP reported the same ministry
// notice (https://snrtnews.com/fr/article/entree-en-vigueur-de-laccord-de-suppression-de-visas-entre-le-togo-et-le-maroc-53332).
// The passport page said visa required. A late correction on our side: effective 2022-09-09.
(window.STATUS_OVERRIDES["TG"] = window.STATUS_OVERRIDES["TG"] || {})["MA"] = {
  status: "vf", days: 90,
  note: "Visa-free with an ordinary passport for tourism or business, up to 90 days (Embassy of Togo in Morocco).",
};

// Japan, South Korea, New Zealand, Peru → China: the visa-free entry (30 days) stays, but an online authorisation (C-ETA) opens
// on 4 Jan 2027. Until 31 Mar 2027 travellers without it can still enter; from 1 Apr 2027, 00:00 Beijing time, they need the
// C-ETA or a visa. Sources, Chinese embassies, 31 Dec 2026 (read 2027-01-02, #163):
// https://nz.china-embassy.gov.cn/eng/lsfw/zytz/202612/t20261231_12089039.htm
// https://jp.china-embassy.gov.cn/lsfw_0/lsbtz_138411/202612/t20261231_12089097.htm
// https://kr.china-embassy.gov.cn/chn/lsfw/hzlxzyw/zgqz/202612/t20261231_12089612.htm
// https://pe.china-embassy.gov.cn/chn/lsfws/bzzn/qz/202701/t20270101_12089783.htm
// No fee has been published. The date is checked here, so the answer changes by itself.
for (const p of ["JP", "KR", "NZ", "PE"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["CN"] =
    Date.now() < Date.parse("2027-03-31T16:00:00Z") // midnight in Beijing (UTC+8)
      ? { status: "vf", days: 30,
          note: "Visa-free for up to 30 days with an ordinary passport. The online authorisation C-ETA opens on 4 Jan 2027 at consular.mfa.gov.cn/CETA. It is optional until 31 Mar 2027 and required from 1 Apr 2027." }
      : { status: "eta", days: 30,
          note: "No visa for up to 30 days with an ordinary passport, but since 1 Apr 2027 the online authorisation C-ETA is required before travel: consular.mfa.gov.cn/CETA. Without it you need a visa." };
}

// Palestine → Mongolia: not among the 97 countries eligible for the e-visa (https://immigration.gov.mn/en/evisa-country-list/)
// and not on the consular service's list of exemptions (https://en.consul.mn/visa/c/83). Both read 2026-12-31 (#156). We showed e-visa.
(window.STATUS_OVERRIDES["PS"] = window.STATUS_OVERRIDES["PS"] || {})["MN"] = {
  status: "vr", days: null,
  note: "Visa required. Palestine is not on Mongolia's e-visa country list (Mongolian immigration agency).",
};

// Lithuania, Latvia, Slovakia → Belarus: length of stay only. The visa-free regime for 38 countries is extended for 2027: up to
// 90 days from entry for Poland, Lithuania and Latvia, up to 30 days for the others, 90 days in a calendar year in total.
// President of Belarus, 25 Nov 2026 (read 2026-12-31, #156):
// https://president.gov.by/be/events/prezident-prynau-rasenne-ab-padauzenni-na-2027-god-bazvizu-u-adnosinah-da-gramadzan-38-krain
// We showed 30 days for Lithuania and Latvia, and 90 for Slovakia.
for (const [p, days] of [["LT", 90], ["LV", 90], ["SK", 30]]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["BY"] = {
    status: "vf", days,
    note: `Visa-free for up to ${days} days per entry and 90 days per calendar year, extended for 2027 (President of Belarus).`,
  };
}

// Bahamas, Grenada, Vatican City, Eritrea → Mongolia: on the immigration agency's list of countries eligible for the e-visa,
// https://immigration.gov.mn/en/evisa-country-list/ (read 2026-12-30, #150). We showed visa required.
for (const p of ["BS", "GD", "VA", "ER"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["MN"] = {
    status: "ev", days: null,
    note: "Can apply for the e-visa online (Mongolian immigration agency).",
  };
}

// Taiwan, Timor-Leste → Macao: neither is among the 87 exempt countries, and neither is on the list that must get a visa in
// advance, so an entry permit is issued at the border, up to 30 days. Macao has no e-visa, which we showed. Documents issued by
// the PRC authorities, such as the Mainland Travel Permit for Taiwan Residents, are exempt.
// Public Security Police page: https://www.gov.mo/en/?p=31394 (read 2026-12-30, #150).
(window.STATUS_OVERRIDES["TW"] = window.STATUS_OVERRIDES["TW"] || {})["MO"] = {
  status: "voa", days: 30,
  note: "Entry permit at the border with a Taiwan passport. Holders of a Mainland Travel Permit for Taiwan Residents do not need one (Macao Public Security Police).",
};
(window.STATUS_OVERRIDES["TL"] = window.STATUS_OVERRIDES["TL"] || {})["MO"] = {
  status: "voa", days: 30,
  note: "Entry permit issued at the border (Macao Public Security Police).",
};

// Cameroon → Vanuatu: under "Countries that need a visitor visa" on the immigration department's page,
// https://immigration.gov.vu/visa-exempted-countries/ (read 2026-12-28, #142). We showed visa-free. Same answer as the other
// countries on that list: apply online and be approved before travel.
(window.STATUS_OVERRIDES["CM"] = window.STATUS_OVERRIDES["CM"] || {})["VU"] = {
  status: "ev", days: null,
  note: "Visitor visa needed: apply and be approved before you travel (Vanuatu Department of Immigration).",
};

// Equatorial Guinea, Monaco, Vatican City, Samoa → Angola: tourist visa exemption for 98 countries, up to 30 days per
// entry and 90 days a year. Source: Angolan Presidential Decree 189/23 of 29 Sep 2023, annex items 1.4, 3.8, 3.2, 5.10,
// https://lex.ao/docs/presidente-da-republica/2023/decreto-presidencial-n-o-189-23-de-29-de-setembro/ (read 2026-12-26, #132).
for (const p of ["GQ", "MC", "VA", "WS"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["AO"] = {
    status: "vf", days: 30,
    note: "Tourism only: up to 30 days per entry and 90 days a year (Angolan Presidential Decree 189/23).",
  };
}

// Burkina Faso, Guinea-Bissau → Mauritania: on the Mauritanian foreign ministry's list of countries with a mutual visa waiver, with no
// passport-type limit, https://www.diplomatie.gov.mr/fr/node/50 (read 2026-12-26, #132). For Burkina Faso, entry visas were
// dropped by a decision of 5 Jan 2018 (ministry communiqué quoted by burkina24.com, 17 Jan 2018). No stay limit is stated.
for (const p of ["BF", "GW"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["MR"] = {
    status: "vf", days: null,
    note: "No visa needed (Mauritanian Ministry of Foreign Affairs). The ministry does not state a stay limit.",
  };
}

// Ukraine → Russia: Presidential Decree 734 of 29 Sep 2023 lets Ukrainian citizens enter without a visa. Government
// Order 2723-r limits arrivals from third countries to Sheremetyevo airport and the Ludonka road crossing. Source:
// prosecutor's explanation on a Russian municipal government site (read 2026-12-24, #122; the decree itself did not open):
// https://zavolgia73.gosuslugi.ru/deyatelnost/prokuratura-razyasnyaet/novosti_687.html
// The Russian foreign ministry's consular director confirmed in June 2026 that this stays. No stay limit was found.
(window.STATUS_OVERRIDES["UA"] = window.STATUS_OVERRIDES["UA"] || {})["RU"] = {
  status: "vf", days: null,
  note: "No visa needed (Russian Decree 734 of 2023). Arrivals from third countries are let in only at Sheremetyevo airport and the Ludonka road crossing.",
};

// Angola, Tunisia, Zambia → Suriname: all three are on the "e-VISA required" list of Suriname's official entry fee site; every
// other nationality buys the entry fee instead. Source: https://icf.sr/icf-requirements/ (read 2026-12-25, rule watch
// issue #126). The passport pages said visa-free. The page gives no stay limit.
for (const p of ["AO", "TN", "ZM"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["SR"] = {
    status: "ev", days: null,
    note: "eVisa required (Suriname's official entry fee site).",
  };
}

// Solomon Islands → Tunisia: the Tunisian foreign ministry's table "Régime de visas avec les pays tiers" says no entry
// visa ("NON"). Undated scan, older than June 2024 (it still asks Iraqis for a visa), read by eye on 2026-12-25 (rule
// watch issue #126). Wikipedia's Tunisia page, edited 21 Dec 2026, agrees. The table gives no stay limit:
// https://back.diplomatie.gov.tn/storage/files/P5nMb6XXgrCwfKkpTn1HGTz6gglY8yKxRzvDd2Fp.pdf
// The passport page said visa required.
(window.STATUS_OVERRIDES["SB"] = window.STATUS_OVERRIDES["SB"] || {})["TN"] = {
  status: "vf", days: null,
  note: "No visa needed (Tunisian Ministry of Foreign Affairs).",
};

// Czechia, Luxembourg, Slovakia → Vietnam: Government Resolution 229/NQ-CP (8 Aug 2025) exempts citizens
// of 12 countries (Belgium, Bulgaria, Croatia, Czechia, Hungary, Luxembourg, Netherlands, Poland, Romania,
// Slovakia, Slovenia, Switzerland) for up to 45 days, any passport type, 15 Aug 2025 to 14 Aug 2028.
// Sources: Viet Nam Government News https://en.baochinhphu.vn/viet-nam-waives-visas-for-citizens-of-24-countries-from-mid-august-111250815144715035.htm
// and the Vietnamese Embassy in Algeria (mofa.gov.vn), read 2026-12-02 after the rule watch cross-check
// (issue #54). The other nine already resolved to visa-free 45 days; these three still read eVisa.
for (const p of ["CZ", "LU", "SK"]) {
  (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {})["VN"] = {
    status: "vf", days: 45,
    note: "Visa-free for up to 45 days until 14 Aug 2028 (Vietnam Government Resolution 229/NQ-CP).",
  };
}

// Israeli passport — states with no diplomatic relations with Israel that refuse
// Israeli passport holders entry outright. Wikipedia's "Visa requirements for
// Israeli citizens" marks these "Travel illegal under Israeli law" — origin-side
// phrasing the scraper classifies as null (skips) — but the well-documented,
// PRACTICAL reality is mutual: these countries do not admit an Israeli passport at
// all, so the answer to "can I enter?" is no. Marked `ban` (no entry allowed).
// Deliberately NOT applied to "Admission restricted" destinations (Malaysia,
// Pakistan, Saudi Arabia): the source distinguishes them, and they permit
// case-by-case entry with special permission, so those correctly stay `vr`.
// (Also distinct from origin-only *temporary* travel advisories — e.g. South Korea
// → war zones — which we leave as the destination's real visa status.)
// Source: https://en.wikipedia.org/wiki/Visa_requirements_for_Israeli_citizens (verified 2026-06-06).
const ISRAEL_NO_ENTRY = ["IR", "IQ", "LB", "SY", "YE"];
ISRAEL_NO_ENTRY.forEach((dest) => {
  (window.STATUS_OVERRIDES["IL"] = window.STATUS_OVERRIDES["IL"] || {})[dest] = { status: "ban", days: null };
});

// US passports are legally INVALID for travel to/in/through North Korea without
// a special State Department passport validation (Geographic Travel Restriction,
// 22 CFR 51.63, in force since Sept 2017 after the Otto Warmbier case; renewed
// annually). Validations are granted only when travel serves US national-security
// interests — not a normal visa path. Wikipedia's cell reads "Travel restricted
// by U.S. government": an ORIGIN-side prohibition, but the classifier's generic
// "restricted" rule (designed for destination-side cases like India→Pakistan
// "Admission restricted", where visas ARE issued case-by-case) maps it to vr.
// For a US tourist the practical answer is "you cannot go" = ban. The KP floor
// in applyDestFloor only upgrades-to-vr the EASY statuses (_FLOOR_EASY has no
// "ban" key), so this ban passes through untouched.
// Source: https://en.wikipedia.org/wiki/Visa_requirements_for_United_States_citizens
// (North Korea row, audited 2026-06-12 by the visa-data-auditor agent).
(window.STATUS_OVERRIDES["US"] = window.STATUS_OVERRIDES["US"] || {})["KP"] = { status: "ban", days: null };

// ───────────────────────────────────────────────────────────────────────────
// 2) Freedom of movement.  Within the EEA (EU + Iceland / Liechtenstein /
// Norway) plus Switzerland, and inside the UK–Ireland Common Travel Area,
// citizens may live, work and stay indefinitely — this is NOT a time-boxed
// "visa-free 90 days" stay. We still surface it as visa-free (it's the best
// possible access) but with no day cap and an `fom` flag so the UI can label it
// "Freedom of movement" instead of inventing a 90-day limit.
const FOM_EEA = new Set([
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT",
  "LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE", // EU 27
  "IS","LI","NO", // EEA non-EU
  "CH",            // Switzerland (bilateral FoM with the EU/EEA)
]);
const CTA = new Set(["GB", "IE"]); // UK–Ireland Common Travel Area

window.isFreedomOfMovement = function (passportIso2, destIso2) {
  if (!passportIso2 || passportIso2 === destIso2) return false;
  if (FOM_EEA.has(passportIso2) && FOM_EEA.has(destIso2)) return true;
  if (CTA.has(passportIso2) && CTA.has(destIso2)) return true;
  return false;
};

// ───────────────────────────────────────────────────────────────────────────
// 2b) ID-card travel. Some travellers don't even need a passport — a national
// identity card is enough. Wikipedia's status column rarely encodes this (it
// just says "Visa not required" / "Freedom of movement"), so it's curated here
// from the relevant agreements. We surface these as a distinct `idc` status (own
// colour + label) because "you can go on your ID card" is materially easier than
// ordinary visa-free. Sourced blocs:
//   • EEA + Switzerland — EU/EEA citizens travel internally on a national ID card.
//   • GCC (Gulf) — citizens of the six states travel between them on an ID card.
//   • Mercosur — member/associate citizens travel internally on a national ID doc.
//   • Western Balkans — mutual ID-card travel (bilateral agreements / Open Balkan).
//   • Bilateral: Türkiye ↔ Georgia / Ukraine / Northern Cyprus (ID-card agreements).
const IDC_GCC      = new Set(["BH", "KW", "OM", "QA", "SA", "AE"]);
const IDC_MERCOSUR = new Set(["AR", "BO", "BR", "CL", "CO", "EC", "PY", "PE", "UY"]);
const IDC_BALKANS  = new Set(["AL", "BA", "XK", "ME", "MK", "RS"]);
const IDC_BILATERAL = new Set(["TR>GE", "GE>TR", "TR>UA", "UA>TR", "TR>XN", "XN>TR"]);
window.isIdCardTravel = function (passportIso2, destIso2) {
  if (!passportIso2 || passportIso2 === destIso2) return false;
  if (FOM_EEA.has(passportIso2) && FOM_EEA.has(destIso2)) return true; // EEA + CH internal
  if (IDC_GCC.has(passportIso2) && IDC_GCC.has(destIso2)) return true;
  if (IDC_MERCOSUR.has(passportIso2) && IDC_MERCOSUR.has(destIso2)) return true;
  if (IDC_BALKANS.has(passportIso2) && IDC_BALKANS.has(destIso2)) return true;
  return IDC_BILATERAL.has(passportIso2 + ">" + destIso2);
};
// Upgrade a visa-free result to `idc` when ID-card travel applies. Only ever
// upgrades `vf` (the easiest tier) — never overrides eVisa/VoA/visa-required, so
// if a bloc member still needs a visa for a particular partner, the scraped data
// wins. Keeps any `fom` flag so the EEA detail card can still say "no time limit".
window.applyIdcDisplay = function (r, passportIso2, destIso2) {
  if (!r || r.status !== "vf") return r;
  if (window.isIdCardTravel(passportIso2, destIso2)) return { ...r, status: "idc" };
  return r;
};

// ───────────────────────────────────────────────────────────────────────────
// 3) Entry-mode caveats. Our status answers "do I need a visa", but for some
// destinations the answer depends on HOW you arrive (air vs land/sea), or the
// permission is time-limited. These are surfaced as a small caveat line in the
// detail card. Keyed by destination ISO2; `whenStatus` limits the note to the
// statuses it actually applies to (omit = always). Sourced, not invented.
window.ENTRY_CAVEATS = {
  // Cyprus: see SCHENGEN.CY in _PERMIT_GLOBAL_UPGRADES (Cyprus MFA, read 2026-12-18 via Wikipedia).
  CY: { whenStatus: ["vr"],
        note: "Kıbrıs Cumhuriyeti, çift ya da çok girişli Schengen vizesi veya Schengen oturum izni olanları 180 günde 90 güne kadar vizesiz kabul ediyor. Türkiye ve Azerbaycan vatandaşları bu kuralın dışında: Schengen belgesi olsa da Kıbrıs vizesi gerekir.",
        noteEn: "The Republic of Cyprus admits holders of a double- or multiple-entry Schengen visa or a Schengen residence permit visa-free for up to 90 days in 180. Citizens of Türkiye and Azerbaijan are excluded and need a Cypriot visa even with a Schengen document." },
  IN: { whenStatus: ["ev"],
        note: "Hindistan e-Vizesi yalnızca belirli hava/deniz limanlarından girişte geçerlidir. Kara sınırlarında (ör. Attari–Wagah) etiket vize gerekir.",
        noteEn: "India's eVisa is valid only at designated airports/seaports. Land borders (e.g. Attari–Wagah) require a sticker visa." },
  RU: { whenStatus: ["vf", "ev"],
        note: "Bazı vizesiz / e-vize girişleri yalnızca belirli havalimanlarıyla sınırlıdır.",
        noteEn: "Some visa-free / e-visa entries are limited to specific airports only." },
  CA: { whenStatus: ["eta", "ev"],
        note: "eTA yalnızca hava yoluyla girişte gerekir; ABD'den kara/deniz yoluyla girişte gerekmez.",
        noteEn: "The eTA is needed for air arrivals only; entering by land/sea from the US doesn't require it." },
  ZA: { whenStatus: ["ev"],
        note: "Güney Afrika e-Vizesi yalnızca havalimanından girişte geçerlidir.",
        noteEn: "South Africa's e-Visa is valid for entry via airports only." },
  CN: { whenStatus: ["vf"],
        note: "Birçok pasaport için vizesiz giriş geçici bir uygulamadır (şu an 31 Aralık 2028'e kadar); bazı ülkelerin ise Çin'le kalıcı karşılıklı muafiyet anlaşması var.",
        noteEn: "For many passports visa-free entry is a temporary scheme (currently through 31 Dec 2028); some countries have a permanent mutual exemption agreement with China." },
  // Thailand replaced its 60-day visa exemption (93 countries) with a 30-day tourist exemption
  // for 60 countries on 15 September 2026. Per-country lists: applyThailandList below.
  TH: { whenStatus: ["vf"],
        note: "Tayland 15 Eylül 2026'da 60 günlük muafiyeti kaldırdı; 60 ülke için 30 günlük muafiyet yalnızca turizm amaçlı. Turizm dışında bir amaçla gidiyorsan Tayland büyükelçiliğine danış. Kaynak: Tayland Dışişleri Bakanlığı.",
        noteEn: "Thailand ended its 60-day exemption on 15 September 2026; the 30-day exemption for 60 countries covers tourism only. If you travel for another purpose, ask a Thai embassy. Source: Thai Ministry of Foreign Affairs." },
  // Greenland is outside Schengen. Danish Immigration Service, "Entry to the Faroe Islands or
  // Greenland" (updated 06-11-2026) and its news item of 20-03-2026 "New access to entry to the
  // Faroe Islands and Greenland for third-country nationals":
  // https://www.nyidanmark.dk/en-GB/You-want-to-apply/short-stay-visa/Visa-to-the-Faroe-Island-or-Greenland
  GL: { whenStatus: ["vr", "vf"],
        note: "Grönland Schengen alanında değil. Schengen vizesi Grönland'da geçerli değil; vize gereken pasaportlar Danimarka temsilciliğinden Grönland için geçerli vize alır. 20 Mart 2026'dan beri Danimarka'nın ya da başka bir Schengen ülkesinin geçerli oturum izni bu vizenin yerini tutuyor (ulusal D vizesi tutmuyor). Kaynak: Danimarka Göçmenlik Servisi (nyidanmark.dk).",
        noteEn: "Greenland is not in the Schengen Area. A Schengen visa is not valid there; visa-required passports need a visa marked valid for Greenland from a Danish mission. Since 20 March 2026 a valid residence permit from Denmark or another Schengen country replaces that visa (a national D visa does not). Source: Danish Immigration Service (nyidanmark.dk)." },
  // Mexico: a valid multiple-entry visa of CA, JP, UK, US or a Schengen state, or a PERMANENT
  // residence permit of those (and Chile, Colombia), gives 180 days visa-free. Temporary EU
  // residence cards are not accepted, so a Schengen permit does not repaint Mexico on the map.
  // Source: Visa policy of Mexico (Wikipedia, read 2026-11-27), citing the INM.
  MX: { whenStatus: ["ev", "vr"],
        note: "Pasaportunda geçerli çok girişli ABD, Kanada, Birleşik Krallık, Japonya veya Schengen vizesi ya da bu ülkelerden birinin süresiz oturum izni varsa Meksika'ya 180 güne kadar vizesiz girersin. Süreli Schengen oturum kartları kabul edilmiyor.",
        noteEn: "With a valid multiple-entry US, Canadian, UK, Japanese or Schengen visa in your passport, or a permanent residence permit from one of these countries, you can enter Mexico visa-free for up to 180 days. Temporary Schengen residence cards are not accepted." },
};

// Return the caveat note for a (destination, status) pair, or null. Language-aware.
window.entryCaveat = function (destIso2, status) {
  const c = window.ENTRY_CAVEATS[destIso2];
  if (!c) return null;
  if (c.whenStatus && status && c.whenStatus.indexOf(status) === -1) return null;
  const lang = window.ATLAS_LANG || "en";
  return lang === "tr" ? (c.note || c.noteEn) : (c.noteEn || c.note);
};

// ───────────────────────────────────────────────────────────────────────────
// 4) Electronic Travel Authorization (ETA) display bucket. The scraper stores
// ESTA (US), eTA (Canada), eVisitor/ETA (Australia), NZeTA (New Zealand) and the
// UK ETA as `ev` (eVisa). But an ETA is lighter than a full eVisa — a quick
// online pre-authorization, not a consular application — and reporters rightly
// noted it shouldn't read as "eVisa" (let alone "visa-free"). For each of these
// destinations the ONLY electronic option IS an ETA, so any `ev` result to them
// is reclassified to a distinct `eta` status (own colour + label). This is a
// pure DISPLAY relabel keyed on the destination — no re-scrape, no invented data:
// the scraper already determined WHICH passports get the electronic option.
window.ETA_DESTS = { US: 1, CA: 1, AU: 1, NZ: 1, GB: 1 };
// UK visa nationals need entry clearance (a visa) before any visit, so they cannot
// use the UK ETA. Wikipedia now writes "eVisa" for them (UK visas are issued as digital
// eVisas), which the relabel above turned into ETA: India, Ukraine, Moldova, Albania,
// Sri Lanka and Bangladesh read "ETA" until 2026-11-21. Source: Immigration Rules
// Appendix Visitor: Visa National List, VN 1.1(a), updated 29 October 2026,
// https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-visitor-visa-national-list
// Left out on purpose (VN 2.2 exceptions): Taiwan (passport with ID number), Nicaragua and
// St Lucia (exception with an ETA). Hong Kong and Macao are separate codes.
window.UK_VISA_NATIONALS = new Set([
  "AF","AL","AM","AO","AZ","BA","BD","BF","BI","BJ","BO","BT","BW","BY","CD","CF","CG","CI","CM","CN",
  "CO","CU","CV","DJ","DM","DO","DZ","EC","EG","ER","ET","FJ","GA","GE","GH","GM","GN","GQ","GW","HN",
  "HT","ID","IN","IQ","IR","JM","JO","KE","KG","KH","KM","KP","KZ","LA","LB","LK","LR","LS","LY","MA",
  "MD","ME","MG","MK","ML","MM","MN","MR","MW","MZ","NA","NE","NG","NP","NR","PH","PK","PS","RS","RU",
  "RW","SD","SL","SN","SO","SR","SS","ST","SV","SY","SZ","TD","TG","TH","TJ","TL","TM","TN","TR","TT",
  "TZ","UA","UG","UZ","VE","VN","VU","XK","YE","ZA","ZM","ZW",
]);
// Who can actually use the ETA of the US, Canada, Australia and New Zealand: the official
// lists, read 2026-11-21. Wikipedia writes "eVisa" for online visitor-visa applications too,
// so the relabel above showed ETA for e.g. North Korea → Australia (62 passports for AU,
// 9 for NZ, 1 each for US and CA). Anyone else keeps a visa: for AU and NZ the visitor visa
// is applied for online (eVisa stays), for the US and Canada it needs a consulate (vr).
//   US: DHS Visa Waiver Program countries, updated 10/28/2026, https://www.dhs.gov/visa-waiver-program
//   CA: IRCC entry requirements by country (eTA list), modified 2026-07-31,
//       https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/entry-requirements-country.html
//       The conditional-eTA countries (AG AR BR CR ID MY MX MA PA PH KN LC VC SC TH TT UY) qualify only
//       with a past Canadian visa or a valid US visa, so they stay "visa required" here.
//   AU: ETA subclass 601 + eVisitor subclass 651 eligible passports,
//       https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601
//   NZ: visa waiver countries and territories (Kuwait suspended),
//       https://www.immigration.govt.nz/visit/what-you-need-to-visit-new-zealand/visa-waiver-countries-and-territories/
window.ETA_ELIGIBLE = {
  US: new Set("AD AU AT BE BN CL HR CZ DK EE FI FR DE GR HU IS IE IL IT JP KR LV LI LT LU MT MC NL NZ NO PL PT QA SM SG SK SI ES SE CH TW GB".split(" ")),
  CA: new Set("AD AU AT BS BB BE GB BN BG CL HR CY CZ DK EE FI FR DE GR HK HU IS IE IL IT JP LV LI LT LU MT MC NL NZ NO PG PL PT QA KR RO WS SM SG SK SI SB ES SE CH TW AE VA".split(" ")),
  AU: new Set("AD AT BE BN CA DK FI FR DE GR HK IS IE IT JP LI LU MY MT MC NO PT SM SG KR ES SE CH TW NL GB US VA BG HR CY CZ EE HU LV LT PL RO SK SI".split(" ")),
  NZ: new Set("AD AR AT BH BE BR BN BG CA CL HR CY CZ DK EE FI FR DE GR HK HU IS IE IL IT JP KR LV LI LT LU MO MY MT MU MX MC NL NO OM PL PT QA RO SM SA SC SG SK SI ES SE CH TW AE GB US UY VA".split(" ")),
};
const _ETA_FALLBACK = { US: "vr", CA: "vr", AU: "ev", NZ: "ev" };
window.applyEtaDisplay = function (r, destIso2, passportIso2) {
  if (!r || r.status !== "ev") return r;
  const d = (window.TERRITORY_ALIAS && window.TERRITORY_ALIAS[destIso2]) || destIso2;
  if (d === "GB" && passportIso2 && window.UK_VISA_NATIONALS.has(passportIso2)) return { ...r, status: "vr", days: null };
  if (passportIso2 && window.ETA_ELIGIBLE[d] && !window.ETA_ELIGIBLE[d].has(passportIso2)) {
    return _ETA_FALLBACK[d] === "vr" ? { ...r, status: "vr", days: null } : r;
  }
  if (window.ETA_DESTS[d] || window.ETA_DESTS[destIso2]) return { ...r, status: "eta" };
  return r;
};

// ───────────────────────────────────────────────────────────────────────────
// 5) Destination "visa floor". The compact data only lists a passport's
// EXCEPTIONS; everything else inherits that passport's default. For a strong
// passport whose default is `vf`, a destination missing from its Wikipedia table
// then wrongly reads visa-free. North Korea is the textbook case — its table
// omits some nationalities, so e.g. Israel (default vf) resolved IL→North Korea
// as "visa-free", which a reporter correctly flagged. In reality NO nationality
// enters North Korea visa-free: every foreign visitor needs a DPRK visa arranged
// through an approved tour. So floor it to visa-required whenever the resolved
// status is anything easier. Source: Visa policy of North Korea (no visa-exempt
// nationalities). Add a destination here ONLY when it's truly visa-required for all.
//
// AQ (Antarctica): no nationality enters visa-free. Visitors from Antarctic
// Treaty parties need a permit from their own government (US: NSF, UK: FCDO,
// AU: AAD, etc.); visitors from non-parties need authorisation from a Treaty
// state. Strong passports (default `vf`) were wrongly reading "visa-free" for
// AQ because the Wikipedia tables don't list it. Floor it to `vr`. tally* still
// excludes AQ (continent === "AN") so it doesn't pad anyone's score; this is
// purely a globe-paint correctness fix. Source: Visa policy of Antarctica
// (Wikipedia) — Antarctic Treaty Article VII, every visit needs prior permit.
window.VISA_REQUIRED_DESTS = { KP: 1, AQ: 1 };
const _FLOOR_EASY = { idc: 1, vf: 1, eta: 1, ev: 1, voa: 1 };
// Destinations whose free online pre-arrival declaration the scraper misreads as
// an eVisa. Maldives: every tourist gets a free 30-day visa on arrival with no
// pre-approval; the IMUGA traveller declaration (imuga.immigration.gov.mv) is a
// form, not a visa. Wikipedia tables note it next to "visa on arrival", which
// classified 140 passports as `ev`. Visa-exempt (`vf`) and `ban` rows are kept.
// Source: Maldives mission, "Maldives visa information"
// (https://2026.mdvmission.gov.mv/jed/articles/maldives-visa-information-21), checked 2026-11-19.
window.DECLARATION_NOT_EVISA = { MV: { status: "voa", days: 30 } };
window.applyDestFloor = function (r, destIso2) {
  if (!r || r.status === "self") return r;
  if (window.VISA_REQUIRED_DESTS[destIso2] && _FLOOR_EASY[r.status]) {
    return { status: "vr", days: null };
  }
  const decl = window.DECLARATION_NOT_EVISA[destIso2];
  if (decl && r.status === "ev") return { ...r, status: decl.status, days: decl.days };
  return r;
};

// ───────────────────────────────────────────────────────────────────────────
// 6) Residence-permit / second-document upgrades. A traveller who *also* holds
// a Schengen residence permit / US Green Card / UK ILR / Canadian or
// Australian PR / GCC residence often qualifies for an easier status to many
// destinations (e.g. an Indian passport holder with a Schengen residence gets
// visa-free or eVisa to many places). The per-destination upgrade paths are
// already encoded in `data/visa-conditions.js` (used by the detail card). This
// layer applies the SAME rules across the whole map when the user activates
// permits via the panel picker — repainting the globe instead of only showing
// callouts inside one country's detail card.
//
// Source of truth: visa-conditions.js (hand-curated against the destination's
// official "Visa policy of <country>" page). The 6 blocs we expose are the
// ones that appear in real-world bilateral rules; per-country permits are too
// rare and too varied to surface as separate UI options without diluting the
// list.
//
// Activation: `window.ATLAS_RESIDENCE_PERMITS = ["SCHENGEN", "US", ...]` (Set
// or Array). The picker in panel.jsx writes this; resolveStatus consults it.
window.RESIDENCE_PERMIT_BLOCS = ["SCHENGEN", "US", "GB", "CA", "AU", "GCC"];
// GCC expands to its six member states for `ifHolds` matching (visa-conditions
// stores GCC rules per-member).
const _GCC_MEMBERS = ["AE", "SA", "KW", "QA", "BH", "OM"];
// Schengen Area as of 2025: 29 states. NOT the same as EEA (no IE, no CY).
const _SCHENGEN_AREA = new Set([
  "AT","BE","BG","HR","CZ","DK","EE","FI","FR","DE","GR","HU","IT","LV","LT",
  "LU","MT","NL","PL","PT","RO","SK","SI","ES","SE", // EU members in Schengen
  "IS","LI","NO","CH",                                // EFTA Schengen members
]);
window.SCHENGEN_AREA = _SCHENGEN_AREA;

// The Schengen states share one visa list for short stays: Regulation (EU) 2018/1806.
// Annex II nationals are visa-free for 90 days in any 180 in all 29 states; everyone else
// (Annex I) needs a Schengen visa. Wikipedia tables sometimes disagree for one state
// (audit 2026-11-21: Kuwait → Liechtenstein read visa-free, Solomon Islands → Romania
// read visa required). Consolidated text 30 December 2025:
// https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02018R1806-20251230
// Nauru is listed with footnote 11 (exempt only once an EU agreement is in force); not
// confirmed, so Nauru keeps what the data says. Vanuatu was removed from Annex II.
// Diplomatic/service passports are handled by resolveVariantStatus, not here.
window.SCHENGEN_ANNEX_II = new Set(("MK AD AE AG AL AR AU BA BB BN BR BS CA CL CO CR DM FM GD GE GT HN IL JP KI KN KR LC " +
  "MC MD ME MH MU MX MY NI NZ PA PE PW PY RS SB SC SG SM SV TL TO TT TV UA GB US UY VA VC VE WS HK MO TW XK").split(" "));
const _EU_EEA_CH = new Set(["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU",
  "MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","CH"]);
window.applySchengenCommonList = function (r, passportIso2, destIso2) {
  if (!r || !_SCHENGEN_AREA.has(destIso2) || !passportIso2 || _EU_EEA_CH.has(passportIso2)) return r;
  if (passportIso2 === "NR" || r.status === "ban" || r.status === "self") return r;
  const free = r.status === "vf" || r.status === "idc";
  if (window.SCHENGEN_ANNEX_II.has(passportIso2)) return free ? r : { ...r, status: "vf", days: 90 };
  return free || r.status === "ev" || r.status === "voa" || r.status === "eta" ? { ...r, status: "vr", days: null } : r;
};

// Thailand's entry lists for ordinary passports since 15 September 2026, from the Thai
// Ministry of Foreign Affairs (Department of Consular Affairs), read 2026-11-21:
//   30-day tourist exemption (60), list dated 15 Sep 2026:
//     https://image.mfa.go.th/mfa/0/zE6021nSnu/0303/%E0%B8%9C.30.pdf
//   15-day exemption (Seychelles, Mauritius), list dated 15 Sep 2026: same site, ผ.15.pdf
//   Bilateral agreements (14/30/90 days), list dated 12 Dec 2025: Bilat_Ordinary.pdf
//   Visa on arrival (Azerbaijan, Belarus, Serbia): MFA summary "Status as of 31 August 2026",
//     https://image.mfa.go.th/mfa/0/GuK2XatnjK/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7_%E0%B8%9B%E0%B8%8A%E0%B8%AA%E0%B8%9E_%E0%B8%88%E0%B8%B2%E0%B8%81_FB/26-08-69/VISA_Exemption_and_VoA_2026.pdf
// The map showed 60 days for 68 passports and visa-free for countries no longer listed.
// Passports on no list need a visa: an easier scraped status becomes vr; ev and vr are kept,
// since the official e-visa site decides who can apply online. The VoA length is not in
// these documents, so no days are shown for it.
const _TH_LISTS = [
  ["vf", 30, "AU AT BH BE BG BT BN CA HR CY CZ DK EE FJ FI FR GE DE GR HU IS IN ID IE IL IT JP JO KW KG " +
             "LV LI LT LU MT MY MV NL NZ NO OM PH PL PT QA RO SA SG SK SI ZA ES SE CH TW TR UA AE GB US"],
  ["vf", 15, "SC MU"],
  ["vf", 14, "KH MM"],
  ["vf", 30, "CN HK KZ LA MO MN RU TL VN"],
  ["vf", 90, "AR BR CL KR PE"],
  ["voa", null, "AZ BY RS"],
];
window.TH_ENTRY = {};
for (const [status, days, list] of _TH_LISTS) for (const p of list.split(" ")) window.TH_ENTRY[p] = { status, days };
window.applyThailandList = function (r, passportIso2, destIso2) {
  if (!r || destIso2 !== "TH" || !passportIso2 || r.status === "self" || r.status === "ban") return r;
  const e = window.TH_ENTRY[passportIso2];
  if (e) return { ...r, status: e.status, days: e.days };
  return r.status === "ev" || r.status === "vr" ? r : { ...r, status: "vr", days: null };
};
// ───────────────────────────────────────────────────────────────────────────
// Destination-published lists (Hong Kong, Macao). Wikipedia's passport pages often have no row for
// these two (109 of 200 passports lack Macao, 126 lack Hong Kong), so the map fell back to the
// passport's default answer. Both governments publish one complete list; it is applied here.
// Found by the cross-check of 30 Nov 2026 (backend/cross-check.js); both pages are watched every two
// hours by the rule watch, so a change to either list shows up in the rule-change issue.
//   HK: Immigration Department, "Visit Visa / Entry Permit Requirements", table "updated in August 2026",
//       https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html
//       Nationals not in the table: visa-free 7 days. India: pre-arrival registration (PAR) online.
//       Albania: biometric passports only (non-biometric need a visa). Kosovo and Northern Cyprus
//       passports are not recognised by China, so the 7-day rule is not applied to them.
//   MO: Public Security Police, "Visa and Entry Permit Exemption" (88 countries) and "Limit of Stay",
//       https://www.gov.mo/en/services/ps-1474/ps-1474b/ . Passports not on the list keep their scraped
//       answer: Macao issues visas on arrival to many of them, which the page does not list.
const _DEST_LISTS = {
  HK: { others: { status: "vf", days: 7 }, keep: ["CN", "MO", "TW", "HK", "XK", "XN"], lists: [
    ["vr", null, "AF AO AZ BD BI CD CF CG CI CM CU ER ET GH GM GW IQ IR KG KH KP LA LB LK LR LY MD MM NG NP PK PS RW SD SL SN SO SS SY SZ TG TJ TM UZ VN YE"],
    ["vf", 14, "AL BA BF BJ BT DJ DZ FM GA GN GQ HT KM KZ LS ME MG MH MK ML MN MR MZ NE PH PW RU SR ST TD UA VA"],
    ["vf", 30, "AE AM BH BO BY CR CV DO GE GT HN ID JO KW MA NI OM PA PE PY QA SB SV TH TN UG WS ZA"],
    ["vf", 90, "AD AG AR AT AU BB BE BG BN BR BS BW BZ CA CH CL CO CY CZ DE DK DM EC EE EG ES FI FJ FK FR GD GL GR GY HR HU IE IL IS IT JM JP KE KI KN KR LC LI LT LU LV MC MT MU MV MW MX MY NA NL NO NR NZ PG PL PT RO SA SC SE SG SI SK SM TO TR TT TV TZ US UY VC VE VG VU ZM ZW"],
    ["vf", 180, "GB"],
    ["eta", 14, "IN"],
  ] },
  MO: { others: null, lists: [
    ["vf", 14, "BN KZ"],
    ["vf", 90, "AT BE BG HR CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH " +
               "AL AD BA BR CV DM EG GD JP MA KR MK ML MU MX MD MN ME AM RS TZ UY MC CY IL LB NZ"],
    ["vf", 180, "GB"],
    ["vf", 30, "ID PH AU AR BY EC KI CA RU WS SM CL SC SG MY ZA NA TH TR AE US IN SA QA KW BH OM FJ"],
  ] },
};
window.DEST_ENTRY = {};
for (const [d, cfg] of Object.entries(_DEST_LISTS)) {
  const m = window.DEST_ENTRY[d] = { others: cfg.others, keep: new Set(cfg.keep || []), map: {} };
  for (const [status, days, list] of cfg.lists) for (const p of list.split(" ")) m.map[p] = { status, days };
}
window.applyDestinationList = function (r, passportIso2, destIso2) {
  const m = window.DEST_ENTRY[destIso2];
  if (!m || !r || !passportIso2 || r.status === "self" || r.status === "ban" || r.status === "na" || m.keep.has(passportIso2)) return r;
  const e = m.map[passportIso2] || m.others;
  if (!e) return r;
  // "Visa required" keeps a scraped eVisa: Hong Kong issues its visas as e-Visas through an online application.
  if (e.status === "vr" && (r.status === "ev" || r.status === "vr")) return r;
  return { ...r, status: e.status, days: e.days };
};
// European microstates de-facto inside the Schengen travel zone: not formal
// members, but they have no border controls of their own — Andorra is only
// reachable through France/Spain (and re-entering Schengen needs the very
// permit the user holds), Monaco follows French visa rules, San Marino and
// the Vatican have open borders with Italy. A Schengen residence permit
// therefore makes all four reachable. Sources: Visa policy of Andorra /
// Monaco / San Marino / Vatican City (Wikipedia).
const _SCHENGEN_ADJACENT = new Set(["AD", "MC", "SM", "VA"]);
// Outside Schengen but open to Schengen residence-permit holders: Greenland, since 20 March 2026
// (a Schengen VISA is still not valid there). Danish Immigration Service, updated 06-11-2026:
// https://www.nyidanmark.dk/en-GB/You-want-to-apply/short-stay-visa/Visa-to-the-Faroe-Island-or-Greenland
// The map aliases GL to DK for the base status, so without this a Schengen permit left GL red
// (owner report 2026-11-27). The Faroe Islands follow the same rule but are not on the map.
const _SCHENGEN_PERMIT_EXTRA = new Set(["GL"]);
window.SCHENGEN_PERMIT_EXTRA = _SCHENGEN_PERMIT_EXTRA;
// Each bloc's own home territory: holding the bloc's residence permit by
// definition lets you enter that territory (a US Green Card holder enters the
// US; UK ILR enters the UK; …). The third-country tables below deliberately
// never list these, so without this map the bloc's own country stayed
// painted "visa required" — the owner's "TR + Green Card but USA stays red"
// report. AU includes NZ: Australian permanent residents receive a New
// Zealand residence-class visa on arrival (NZ Immigration Act / Trans-Tasman
// arrangements). Caveat documented here: the reverse is NOT true (NZ PR does
// not grant Australian entry), but the picker models one combined "Australia
// / NZ PR" bloc, so an NZ-PR-only holder will see AU slightly over-promised.
// GCC: the picker stores "GCC-<member>" (e.g. "GCC-AE"), so only the state that issued the
// permit counts as home. Until 2026-11-27 a single "GCC" box painted all six states visa-free,
// which is wrong: the other five give GCC residents an e-visa or a visa on arrival at best (see
// _GCC_RESIDENT_ACCESS). A stored plain "GCC" (older picker) gets no home territory.
const _PERMIT_HOME_TERRITORY = {
  US: ["US"],
  GB: ["GB"],
  CA: ["CA"],
  AU: ["AU", "NZ"],
};
// What a resident of one GCC state gets in the other GCC states (Wikipedia "Visa policy of
// <country>", read 2026-11-27): Saudi Arabia e-visa (decree of 1 Sep 2022); Kuwait visa on arrival
// for all GCC residents since 10 Aug 2025 (permit valid 6+ months); Bahrain e-visa or visa on
// arrival (permit held 3+ months, Iranians excluded); Qatar Hayya A2 entry permit (permit held 3+
// months, profession must match). UAE and Oman: no general rule found, so nothing is shown.
const _GCC_RESIDENT_ACCESS = {
  SA: { status: "ev", days: null },
  KW: { status: "voa", days: null },
  BH: { status: "voa", days: null },
  QA: { status: "ev", days: null },
};
window.GCC_RESIDENT_ACCESS = _GCC_RESIDENT_ACCESS;
const _GCC_RESIDENT_EXCLUDED = { BH: new Set(["IR"]) };

const _ACCESS_BETTER = { idc: 0, vf: 1, eta: 2, ev: 3, voa: 4, vr: 5, ban: 6 };

// Global "any-passport" permit upgrades: destinations whose own visa policy says holders of a
// valid {bloc} visa or residence permit get an easier status, for (nearly) every nationality that
// otherwise needs a visa. Per-passport rules in visa-conditions.js still apply on top.
//
// Re-audited 2026-11-27 against each destination's "Visa policy of <country>" page (Wikipedia,
// citing the government source). The earlier table promised entry to any nationality in cases
// that cover only a named list (Philippines, Peru, Bahamas, Taiwan, Oman, Jordan), listed blocs
// the destination does not accept (Kosovo with a US/UK/CA/AU document, Costa Rica with a UK
// document, Albania with a CA/AU/GCC document, Türkiye with a CA/AU/GCC document) and rules not
// found at all (Tunisia, Nicaragua). Those rows are gone. Georgia, Colombia and Morocco were read
// in a browser on 2026-11-27 (their lists do not survive text extraction) and added. Türkiye's conditional e-Visa
// is limited to listed nationalities, so it stays per passport in visa-conditions.js.
// A Schengen permit had no effect outside the Schengen Area before this audit, although the
// Western Balkans, Moldova, Costa Rica, the Dominican Republic and Qatar accept it.
// Rows marked "visa only" accept the bloc's visa but not every residence document; the picker
// bloc covers both, so they are kept.
//
// Georgia (Government Ordinance 256): visas or residence permits of the EU, EFTA, GCC, AU, CA,
//   IL, JP, NZ, KR, UK, US give 90 days in 180. Kosovo, Palestine and Taiwan are refused entry.
// Colombia: visa or residence permit of the US or a Schengen state gives 90 days, but only to
//   passports of KH, CN, IN, MM, NI, TW, TH, VN (row field `only`). US C1 visas excluded.
// Morocco: conditional e-Visa with a visa or permanent residence of a Schengen state, AU, CA, IE,
//   JP, NZ, UAE, UK, US. Not open to IR, XK, PS, SY, TW, TV. The UAE row is left out because the
//   picker has one Gulf bloc.
//
// Uzbekistan (MFA visa page, Section 5 item 10, read 2026-12-03): since 1 Sep 2026 Indian citizens
//   holding a valid multiple-entry business or tourist visa of AU, US, UK, CA, KR, a Schengen state,
//   NZ or JP, with an onward or return air ticket, get up to 30 days visa-free (visa only, not permits).
//   https://gov.uz/en/mfa/pages/o-zbekiston-respublikasi-vizasi
//
// Shape: bloc → destIso2 → { status, days, only? }
const _CO_ONLY = ["KH", "CN", "IN", "MM", "NI", "TW", "TH", "VN"];
window._PERMIT_GLOBAL_UPGRADES = {
  SCHENGEN: {
    CR: { status: "vf", days: 30 },    // Costa Rica: CA, Schengen or US multiple-entry visa or residence.
    DO: { status: "vf", days: 30 },    // Dominican Republic: visa or residence card of Schengen, CA, CY, IE, UK, US.
    AL: { status: "vf", days: 90 },    // Albania: multiple-entry visa (used once) or residence of Schengen, UK, US.
    BA: { status: "vf", days: 30 },    // Bosnia and Herzegovina: multiple-entry visa or residence of Schengen or US.
    ME: { status: "vf", days: 30 },    // Montenegro: visa or residence of Schengen, AU, CA, IE, JP, NZ, UK, US.
    MK: { status: "vf", days: 15 },    // North Macedonia: Schengen rule is permanent; US, UK, CA rows are a temporary decision, 1 Jan to 31 Dec 2027 (mfa.gov.mk, read 2027-01-01).
    RS: { status: "vf", days: 90 },    // Serbia: multiple-entry visa or residence of Schengen, CY, IE, US; UK visa.
    MD: { status: "vf", days: 90 },    // Moldova: visa or residence of Schengen, CA, UK, US (90 in 180).
    XK: { status: "vf", days: 15 },    // Kosovo: only a multiple-entry Schengen visa or Schengen residence.
    QA: { status: "eta", days: null }, // Qatar: Hayya A3 authorisation for Schengen, AU, CA, NZ, UK, US visa or residence.
    GE: { status: "vf", days: 90 },
    CO: { status: "vf", days: 90, only: _CO_ONLY },
    MA: { status: "ev", days: null },
    UZ: { status: "vf", days: 30, only: ["IN"] }, // Uzbekistan: Indian citizens with a multiple-entry visa.
    // Cyprus (EU, not Schengen): a double- or multiple-entry Schengen visa or a Schengen residence
    // permit gives 90 days in 180, except to Turkish and Azerbaijani citizens (_PERMIT_EXCLUDED.CY).
    // Cyprus MFA "Visas" (gov.cy/en/information/visas, blocks bots) as cited by Wikipedia "Visa policy
    // of the Schengen Area", read 2026-12-18; EU Practical Handbook for Border Guards (2022) p. 80.
    // Missing until 2026-12-18: the code treated Cyprus like Ireland, which accepts no Schengen document.
    CY: { status: "vf", days: 90 },
  },
  US: {
    MX: { status: "vf", days: 180 },   // Mexico: multiple-entry visa or permanent residence.
    BZ: { status: "vf", days: 30 },    // Belize: multiple-entry visa or permanent residence.
    CR: { status: "vf", days: 30 },
    PA: { status: "vf", days: 30 },    // Panama: visitor visa used at least once, or residence.
    DO: { status: "vf", days: 30 },
    SV: { status: "vf", days: 180 },   // El Salvador (CA-4); a few nationalities excluded.
    HN: { status: "vf", days: 90 },    // Honduras (CA-4); a few nationalities excluded.
    GT: { status: "vf", days: 90 },    // Guatemala (CA-4); a few nationalities excluded.
    BA: { status: "vf", days: 30 },
    AL: { status: "vf", days: 90 },
    ME: { status: "vf", days: 30 },
    MK: { status: "vf", days: 15 },
    RS: { status: "vf", days: 90 },
    MD: { status: "vf", days: 90 },
    QA: { status: "eta", days: null },
    GE: { status: "vf", days: 90 },
    CO: { status: "vf", days: 90, only: _CO_ONLY },
    MA: { status: "ev", days: null },
    UZ: { status: "vf", days: 30, only: ["IN"] }, // Uzbekistan: Indian citizens with a multiple-entry visa.
  },
  GB: {
    PA: { status: "vf", days: 30 },
    DO: { status: "vf", days: 30 },
    AL: { status: "vf", days: 90 },
    ME: { status: "vf", days: 30 },
    MK: { status: "vf", days: 15 },
    RS: { status: "vf", days: 90 },    // visa only, not a UK residence document.
    MD: { status: "vf", days: 90 },
    QA: { status: "eta", days: null },
    GE: { status: "vf", days: 90 },
    MA: { status: "ev", days: null },
    UZ: { status: "vf", days: 30, only: ["IN"] }, // Uzbekistan: Indian citizens with a multiple-entry visa.
  },
  CA: {
    MX: { status: "vf", days: 180 },
    CR: { status: "vf", days: 30 },
    PA: { status: "vf", days: 30 },
    DO: { status: "vf", days: 30 },
    ME: { status: "vf", days: 30 },
    MK: { status: "vf", days: 15 },
    MD: { status: "vf", days: 90 },
    QA: { status: "eta", days: null },
    GE: { status: "vf", days: 90 },
    MA: { status: "ev", days: null },
    UZ: { status: "vf", days: 30, only: ["IN"] }, // Uzbekistan: Indian citizens with a multiple-entry visa.
  },
  AU: {
    PA: { status: "vf", days: 30 },
    ME: { status: "vf", days: 30 },
    QA: { status: "eta", days: null },
    GE: { status: "vf", days: 90 },
    MA: { status: "ev", days: null },
    UZ: { status: "vf", days: 30, only: ["IN"] }, // Uzbekistan: Indian citizens with a multiple-entry visa.
  },
  // GCC residence: Egypt gives a visa on arrival to holders of a GCC residence permit, except
  // nationals of AF, ET, IR, IL, ML, NE, PS, SD, SY (see _PERMIT_EXCLUDED below).
  GCC: {
    EG: { status: "voa", days: 30 },
    GE: { status: "vf", days: 90 },
  },
};
// Nationalities a destination excludes from its visa-or-permit rule: destIso2 → Set(passports).
window._PERMIT_EXCLUDED = {
  EG: new Set(["AF", "ET", "IR", "IL", "ML", "NE", "PS", "SD", "SY"]),
  BA: new Set(["XK"]),
  GE: new Set(["XK", "PS", "TW"]),
  MA: new Set(["IR", "XK", "PS", "SY", "TW", "TV"]),
  CY: new Set(["TR", "AZ"]),
};

window.applyResidenceUpgrade = function (r, passportIso2, destIso2) {
  if (!r) return r;
  const permits = window.ATLAS_RESIDENCE_PERMITS;
  if (!permits || (Array.isArray(permits) ? permits.length === 0 : permits.size === 0)) return r;
  // Already at the easiest tier — nothing to upgrade.
  if (r.status === "idc" || r.status === "self") return r;
  // Expand the held-permits set. "GCC-AE" → bloc "GCC" + home state AE; a plain "GCC" (older
  // picker) → bloc only. SCHENGEN stays virtual (matches the ifHolds: ["SCHENGEN"] convention).
  const held = new Set();
  let gccHome = null;
  const add = (k) => {
    const m = /^GCC-([A-Z]{2})$/.exec(k);
    if (m && _GCC_MEMBERS.includes(m[1])) { held.add("GCC"); gccHome = m[1]; }
    else held.add(k);
  };
  (Array.isArray(permits) ? permits : Array.from(permits)).forEach(add);

  let best = r, bestRank = _ACCESS_BETTER[r.status] ?? 99, via = null;

  // Schengen permit → Schengen-internal visa-free travel (90/180), regardless
  // of the per-passport visa rule. Mirrors the well-known "Schengen residence
  // permit can substitute for a short-stay visa" rule. NOTE: Schengen Area is
  // narrower than EEA. Ireland and Cyprus are EU but NOT in Schengen: Ireland accepts
  // no Schengen document; Cyprus accepts them for most nationalities through the
  // SCHENGEN.CY row of _PERMIT_GLOBAL_UPGRADES (not for TR or AZ). Bulgaria and Romania
  // joined Schengen in March 2024 (air/sea) and full land in 2025.
  if (held.has("SCHENGEN") &&
      (_SCHENGEN_AREA.has(destIso2) || _SCHENGEN_ADJACENT.has(destIso2) || _SCHENGEN_PERMIT_EXTRA.has(destIso2))) {
    if (_ACCESS_BETTER.vf < bestRank) {
      best = { status: "vf", days: 90 };
      bestRank = _ACCESS_BETTER.vf;
      via = "SCHENGEN";
    }
  }

  // Home territory: the bloc's own country is always enterable on its own
  // residence permit (Green Card → US, ILR → GB, PR → CA, AU/NZ PR → AU+NZ,
  // GCC residence → member states). No days cap — re-entry as a resident.
  for (const code of held) {
    const homes = _PERMIT_HOME_TERRITORY[code];
    if (homes && homes.includes(destIso2) && _ACCESS_BETTER.vf < bestRank) {
      best = { status: "vf", days: null };
      bestRank = _ACCESS_BETTER.vf;
      via = code;
    }
  }

  // GCC: the state that issued the permit is home; the others per _GCC_RESIDENT_ACCESS.
  if (held.has("GCC") && _GCC_MEMBERS.includes(destIso2)) {
    const ex = _GCC_RESIDENT_EXCLUDED[destIso2];
    const up = destIso2 === gccHome ? { status: "vf", days: null }
      : (ex && ex.has(passportIso2) ? null : _GCC_RESIDENT_ACCESS[destIso2]);
    if (up && (_ACCESS_BETTER[up.status] ?? 99) < bestRank) {
      best = { status: up.status, days: up.days };
      bestRank = _ACCESS_BETTER[up.status];
      via = destIso2 === gccHome ? "GCC-" + gccHome : "GCC";
    }
  }

  // Global per-bloc upgrades — applies to ANY nationality whose passport
  // doesn't already have a better status. Held bloc codes (US/GB/CA/AU + the
  // 6 GCC members after expansion) each carry a small destination map; pick
  // the best upgrade across them.
  const excluded = window._PERMIT_EXCLUDED && window._PERMIT_EXCLUDED[destIso2];
  if (window._PERMIT_GLOBAL_UPGRADES && !(excluded && excluded.has(passportIso2))) {
    for (const code of held) {
      const m = window._PERMIT_GLOBAL_UPGRADES[code];
      if (!m) continue;
      const up = m[destIso2];
      if (!up || (up.only && !up.only.includes(passportIso2))) continue;
      const rank = _ACCESS_BETTER[up.status] ?? 99;
      if (rank < bestRank) {
        best = { status: up.status, days: up.days || null };
        bestRank = rank;
        via = code;
      }
    }
  }

  // visa-conditions rules: per-destination "if you hold X" upgrades.
  if (window.VISA_CONDITIONS) {
    const rules = window.VISA_CONDITIONS[passportIso2] && window.VISA_CONDITIONS[passportIso2][destIso2];
    if (rules) {
      for (const rule of rules) {
        // Does any held permit satisfy this rule?
        if (rule.cardOnly) continue; // shown in the detail card only, never repaints the map
        const codes = rule.ifHolds || [];
        const hit = codes.find(c => held.has(c));
        if (!hit) continue;
        const rank = _ACCESS_BETTER[rule.then] ?? 99;
        if (rank < bestRank) {
          best = { status: rule.then, days: rule.days || null };
          bestRank = rank;
          via = hit; // remember which permit triggered it
        }
      }
    }
  }

  if (via) best = { ...best, upgradedBy: via };
  return best;
};
