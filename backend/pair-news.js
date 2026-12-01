// pair-news.js — news searches for one pair of countries, in the languages of both.
//
// The Jordan ↔ Azerbaijan exemption entered into force on 22 Nov 2026. That day the news was in
// Azerbaijani (Day.Az) and Russian; on 24 Nov seven Arabic sites had it. English Google News had
// nothing even a week later. So a pair is searched in each country's own news languages plus
// English, with country names written in that language (Intl.DisplayNames, no word lists to keep).

// Main news languages per country, beyond English. Only countries whose press is mostly not in
// English are listed; everything else is searched in English only.
const LANGS = {
  ar: "AE BH DZ EG IQ JO KW LB LY MA OM PS QA SA SD SY TN YE MR KM DJ TD",
  ru: "RU BY KZ KG TJ UZ TM AM AZ MD",
  fr: "FR BE LU CH MC CI SN ML BF NE TG BJ GN CM GA CG CD CF TD MG HT DJ KM RW BI MU VU SC",
  es: "ES MX GT HN SV NI CR PA CU DO CO VE EC PE BO PY UY AR CL GQ",
  pt: "PT BR AO MZ CV GW ST TL",
  de: "DE AT LI CH LU", it: "IT SM VA CH", nl: "NL BE SR", tr: "TR CY", fa: "IR AF", ps: "AF",
  ur: "PK", hi: "IN", bn: "BD", ne: "NP", si: "LK", id: "ID", ms: "MY BN", vi: "VN", th: "TH",
  zh: "CN TW HK MO SG", ja: "JP", ko: "KR KP", mn: "MN", km: "KH", lo: "LA", my: "MM", he: "IL",
  am: "ET", so: "SO", sw: "KE TZ UG", az: "AZ", uz: "UZ", kk: "KZ", ky: "KG", tg: "TJ", tk: "TM",
  ka: "GE", hy: "AM", uk: "UA", pl: "PL", ro: "RO MD", bg: "BG", mk: "MK", el: "GR CY", cs: "CZ",
  sk: "SK", hu: "HU", hr: "HR BA", sr: "RS ME BA", sq: "AL XK MK", sl: "SI", lt: "LT", lv: "LV",
  et: "EE", fi: "FI", sv: "SE", da: "DK", nb: "NO", is: "IS",
};
const BY_COUNTRY = {};
for (const [lang, list] of Object.entries(LANGS)) {
  for (const cc of list.split(" ")) (BY_COUNTRY[cc] = BY_COUNTRY[cc] || []).push(lang);
}

const VISA_WORD = {
  en: "visa", ar: "تأشيرة", ru: "виза", fr: "visa", es: "visado", pt: "visto", de: "Visum", it: "visto",
  nl: "visum", tr: "vize", fa: "ویزا", ps: "ویزه", ur: "ویزا", hi: "वीज़ा", bn: "ভিসা", ne: "भिसा",
  si: "වීසා", id: "visa", ms: "visa", vi: "thị thực", th: "วีซ่า", zh: "签证", ja: "ビザ", ko: "비자",
  mn: "виз", km: "ទិដ្ឋាការ", lo: "ວີຊາ", my: "ဗီဇာ", he: "ויזה", am: "ቪዛ", so: "fiise", sw: "visa",
  az: "viza", uz: "viza", kk: "виза", ky: "виза", tg: "раводид", tk: "wiza", ka: "ვიზა", hy: "վիզա",
  uk: "віза", pl: "wiza", ro: "viză", bg: "виза", mk: "виза", el: "βίζα", cs: "vízum", sk: "víza",
  hu: "vízum", hr: "viza", sr: "виза", sq: "viza", sl: "vizum", lt: "viza", lv: "vīza", et: "viisa",
  fi: "viisumi", sv: "visum", da: "visum", nb: "visum", is: "vegabréfsáritun",
};

// A headline about visas, in any of the languages above (stems, so plurals and cases match).
const VISA_ANY = /vis[ae]|visto|visado|visum|viza|vize|виз|віз|تأشير|تاشير|ویز|签证|簽證|ビザ|비자|วีซ่า|thị thực|ვიზ|վիզ|ויז|wiza|vízum|víza|vīza|viisa|viisumi|βίζα|भिसा|वीज़ा|ভিসা|ቪዛ|biza|fiise|ទិដ្ឋាការ|ວີຊາ|ဗီဇာ|වීසා|раводид|vegabréfsárit/i;

function langsFor(a, b, max = 4) {
  const out = ["en"];
  const la = BY_COUNTRY[a] || [], lb = BY_COUNTRY[b] || [];
  // Alternate between the two countries so both get their first language before any second one.
  for (let i = 0; i < 3; i++) for (const l of [la[i], lb[i]]) if (l && !out.includes(l)) out.push(l);
  return out.slice(0, max);
}

function countryIn(lang, cc) {
  try {
    let n = new Intl.DisplayNames([lang], { type: "region" }).of(cc);
    // "جمهوری آذربایجان" (Republic of Azerbaijan) and similar long forms miss short headlines.
    n = n.replace(/^(جمهوری|Republic of|République d[eu']\s?)\s*/i, "");
    return n && n !== cc ? n : null;
  } catch (e) { return null; }
}

// Google News RSS URL for one pair in one language.
function pairQuery(a, b, lang, window = "3d") {
  const na = countryIn(lang, a), nb = countryIn(lang, b);
  if (!na || !nb) return null;
  const q = `${na} ${nb} ${VISA_WORD[lang] || "visa"} when:${window}`;
  const gl = lang === "en" ? "US" : ((BY_COUNTRY[a] || []).includes(lang) ? a : b);
  const hl = lang === "en" ? "en-US" : lang;
  return { lang, q, url: `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=${hl}&gl=${gl}&ceid=${gl}:${lang === "en" ? "en" : lang}` };
}

// Does a headline name both countries? Stems absorb case endings (Иорданией, Azərbaycanla) and
// the Arabic article (والعراق). Checked in the search language and in English.
function stem(name) {
  const n = name.replace(/^ال/, "");
  return n.slice(0, Math.max(4, n.length - 2)).toLowerCase();
}
function mentionsBoth(title, lang, a, b) {
  const t = String(title).toLowerCase();
  const has = (cc) => [lang, "en"].some((l) => { const n = countryIn(l, cc); return n && t.includes(stem(n)); });
  return has(a) && has(b);
}

module.exports = { mentionsBoth, LANGS, BY_COUNTRY, VISA_WORD, VISA_ANY, langsFor, countryIn, pairQuery };
