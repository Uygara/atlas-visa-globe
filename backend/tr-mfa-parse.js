// tr-mfa-parse.js — reads the Turkish Ministry of Foreign Affairs page
// "Türk Vatandaşlarının Tabi Olduğu Vize Uygulamaları" (plain text) and returns,
// per destination and per Turkish passport type, what the ministry says.
//
//   https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa
//
// Passport types: O = umuma mahsus (ordinary, burgundy), D = diplomatik (black),
// H = hizmet (service, grey), S = hususi (special, green).
//
// The page is one paragraph per destination ("İrlanda: Umuma mahsus, hizmet ve hususî
// pasaport hamilleri vizeye tabidir. Diplomatik pasaport hamilleri ... 90 gün süreyle
// vizeden muaftır. Bakan heyetine dahil olarak ... vizeden muaftır."). Each sentence that
// names passport types AND an outcome sets those types. Sentences with a condition we cannot
// show on a map (travelling with a minister, transit, ID cards, insurance) are ignored, so a
// conditional exemption never turns into a plain "visa-free". A type no sentence names stays
// out of the result: the site then falls back to another source, never to a guess.
//
// Pure function, no I/O: used by backend/fetch-tr-mfa.js on the runner and by tests.

"use strict";

const TYPE_WORDS = [
  [/umuma\s+mahsus/i, ["O"]],
  [/diplomatik/i, ["D"]],
  [/hizmet/i, ["H"]],
  [/hus[uû]s[iî]/i, ["S"]],
  [/resm[iî]\s+pasaport/i, ["D", "H", "S"]],
];

// A sentence carrying one of these is a special case, not the general rule for the type.
const CONDITIONAL = /bakan\s+heyeti|heyete?\s+dahil|resm[iî]\s+ziyaret|resm[iî]\s+g[öo]rev|transit\s+(?:vize|uçuş)|kimlik\s+kart|sigorta|akredite|g[öo]revli\s+olarak|hamili\s+e[şs]ler|mürettebat|gemi\s+adam/i;

const lowerTr = (s) => s.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();

function normName(s) {
  return lowerTr(s)
    .replace(/\([^)]*\)/g, " ")
    .replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u")
    .replace(/[’'`\-–.,]/g, " ")
    .replace(/\b(cumhuriyeti|federal|devleti|krallığı|bağımsız|federasyonu|birleşik\s+krallığı)\b/g, (m) => (m === "birleşik krallığı" ? m : " "))
    .replace(/\s+/g, " ").trim();
}

// Names the ministry uses that differ from data/country-names.js (normalised form → ISO2).
const MFA_ALIASES = {
  "kıbrıs rum kesimi": "CY", "gkry": "CY", "güney kıbrıs": "CY",
  "amerika birleşik devletleri": "US", "abd": "US",
  "çin halk": "CN", "çin": "CN",
  "bosna hersek": "BA", "antigua barbuda": "AG", "samoa": "WS",
  "doğu timor": "TL", "fildişi sahili": "CI", "kongo demokratik": "CD",
  "kongo": "CG", "birleşik krallık": "GB", "ingiltere": "GB",
  "birleşik krallık büyük britanya ve kuzey irlanda": "GB",
  "kore": "KR", "güney kore": "KR", "kuzey kore": "KP", "kore demokratik halk": "KP",
  "cabo verde": "CV", "yeşil burun adaları": "CV", "esvatini": "SZ", "svaziland": "SZ",
  "çekya": "CZ", "çek": "CZ", "vatikan": "VA", "papalık": "VA",
  "makedonya": "MK", "kuzey makedonya": "MK", "myanmar": "MM", "burma": "MM",
  "saint kitts ve nevis": "KN", "saint kitts nevis": "KN", "st kitts ve nevis": "KN",
  "saint vincent ve grenadinler": "VC", "saint lucia": "LC", "st lucia": "LC",
  "sao tome ve principe": "ST", "trinidad ve tobago": "TT", "trinidad tobago": "TT",
  "papua yeni gine": "PG", "solomon adaları": "SB", "marshall adaları": "MH",
  "mikronezya": "FM", "palau": "PW", "tayvan": "TW", "hong kong": "HK", "makao": "MO",
  "filistin": "PS", "kosova": "XK", "rusya": "RU", "moldova": "MD", "belarus": "BY",
  "beyaz rusya": "BY", "birleşik arap emirlikleri": "AE", "bae": "AE",
  "orta afrika": "CF", "dominik": "DO", "dominika": "DM", "ekvator ginesi": "GQ",
  "gine bissau": "GW", "güney afrika": "ZA", "güney sudan": "SS", "suudi arabistan": "SA",
  "yeni zelanda": "NZ", "kırgızistan": "KG", "tacikistan": "TJ", "türkmenistan": "TM",
  "lübnan": "LB", "ürdün": "JO", "katar": "QA", "umman": "OM", "yemen": "YE",
  "laos": "LA", "laos demokratik halk": "LA", "vietnam": "VN", "kamboçya": "KH",
  "nepal": "NP", "bhutan": "BT", "butan": "BT", "maldivler": "MV", "sri lanka": "LK",
  "komorlar": "KM", "komor adaları": "KM", "seyşeller": "SC", "mauritius": "MU", "morityus": "MU",
  "madagaskar": "MG", "mozambik": "MZ", "zimbabve": "ZW", "zambiya": "ZM", "malavi": "MW",
  "tanzanya": "TZ", "uganda": "UG", "ruanda": "RW", "burundi": "BI", "kenya": "KE",
  "somali": "SO", "cibuti": "DJ", "eritre": "ER", "etiyopya": "ET", "sudan": "SD",
  "lesotho": "LS", "botsvana": "BW", "namibya": "NA", "angola": "AO", "gabon": "GA",
  "kamerun": "CM", "nijerya": "NG", "nijer": "NE", "çad": "TD", "mali": "ML",
  "moritanya": "MR", "senegal": "SN", "gambiya": "GM", "gine": "GN", "sierra leone": "SL",
  "liberya": "LR", "gana": "GH", "togo": "TG", "benin": "BJ", "burkina faso": "BF",
  "bahamalar": "BS", "barbados": "BB", "grenada": "GD", "jamaika": "JM", "haiti": "HT",
  "küba": "CU", "kosta rika": "CR", "panama": "PA", "nikaragua": "NI", "honduras": "HN",
  "el salvador": "SV", "guatemala": "GT", "belize": "BZ", "meksika": "MX",
  "kolombiya": "CO", "venezuela": "VE", "guyana": "GY", "surinam": "SR", "ekvador": "EC",
  "peru": "PE", "bolivya": "BO", "şili": "CL", "arjantin": "AR", "uruguay": "UY",
  "paraguay": "PY", "brezilya": "BR", "kiribati": "KI", "nauru": "NR", "tuvalu": "TV",
  "tonga": "TO", "vanuatu": "VU", "fiji": "FJ", "avustralya": "AU", "japonya": "JP",
  "moğolistan": "MN", "kazakistan": "KZ", "özbekistan": "UZ", "afganistan": "AF",
  "pakistan": "PK", "hindistan": "IN", "bangladeş": "BD", "endonezya": "ID",
  "malezya": "MY", "singapur": "SG", "tayland": "TH", "filipinler": "PH", "brunei": "BN",
  "irak": "IQ", "iran": "IR", "suriye": "SY", "israil": "IL", "mısır": "EG", "libya": "LY",
  "tunus": "TN", "cezayir": "DZ", "fas": "MA", "kuveyt": "KW", "bahreyn": "BH",
  "ekvator": "EC", "hong kong özel idare bölgesi": "HK", "makao özel idare bölgesi": "MO",
  "komorlar birliği": "KM", "marşal adaları": "MH", "st christopher st kitts ve nevis": "KN",
  "st vincent grenadines": "VC", "venezuella": "VE",
  "azerbaycan": "AZ", "gürcistan": "GE", "ermenistan": "AM", "ukrayna": "UA",
};

function buildNameIndex(trNames) {
  const idx = new Map(Object.entries(MFA_ALIASES));
  for (const [iso, name] of Object.entries(trNames || {})) {
    const k = normName(name);
    if (k && !idx.has(k)) idx.set(k, iso);
  }
  return idx;
}

function nameToIso(raw, idx) {
  const k = normName(raw);
  if (!k) return null;
  if (idx.has(k)) return idx.get(k);
  // "Kıbrıs Rum Kesimi (GKRY)" → try the bracket content too.
  const br = /\(([^)]+)\)/.exec(raw);
  if (br && idx.has(normName(br[1]))) return idx.get(normName(br[1]));
  return null;
}

// Days a sentence grants: "180 gün içinde 90 gün" → 90, "bir yıla kadar" → 365, "6 aya kadar" → 180.
function daysOf(s) {
  const t = lowerTr(s).replace(/\((\d+)\)/g, " $1 ");
  const nums = [];
  const re = /(\d+)\s*gün([a-zçğıöşü]*)/g;
  let m;
  while ((m = re.exec(t)) !== null) {
    const after = t.slice(m.index + m[0].length, m.index + m[0].length + 14);
    if (m[2] === "de" || m[2] === "den" || m[2] === "dan" || /^\s*(içinde|içerisinde|zarfında)/.test(after)) continue; // the window, not the stay
    nums.push(Number(m[1]));
  }
  if (nums.length) return Math.min(...nums);
  if (/bir\s+yıl(a|lık)/.test(t)) return 365;
  const ay = /(\d+)\s*ay(a|lık)\b/.exec(t);
  if (ay) return Number(ay[1]) * 30;
  return null;
}

function outcomeOf(s) {
  const t = lowerTr(s);
  if (/vizeden\s+muaf|vize\s+muafiyeti|vize\s+uygulanma|vizesiz|eta\s+sistem\w*\s+muaf/.test(t)) return { status: "vf", days: daysOf(s) };
  if (/e-?vize|elektronik\s+vize/.test(t)) return { status: "ev", days: daysOf(s) };
  if (/(sınır\s+kapı|havaliman|havaalan|varışta|kapıda)[^.]{0,80}vize|vize\w*\s[^.]{0,60}(sınır\s+kapı|havaliman|havaalan|varışta)/.test(t)) return { status: "voa", days: daysOf(s) };
  if (/vizeye\s+tabi/.test(t)) return { status: "vr", days: null };
  return null;
}

function typesOf(s) {
  const out = new Set();
  for (const [re, ts] of TYPE_WORDS) if (re.test(s)) ts.forEach((x) => out.add(x));
  return out;
}

// text: the page's visible text. trNames: ISO2 → Turkish name (data/country-names.js).
// → { rows: { ISO2: { name, text, O?, D?, H?, S? : {status, days} } }, unmatched: [names] }
function parseTrMfa(text, trNames) {
  const idx = buildNameIndex(trNames);
  const start = text.search(/Seyahat\s+Edecekleri\s+Ülke\s+Bakımından\s+Vize\s+Yükümlülükleri/i);
  const body = (start >= 0 ? text.slice(start) : text).split(/\r?\n/).slice(1);
  const blocks = [];
  let cur = null;
  for (const lineRaw of body) {
    const line = lineRaw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const m = /^([^:]{2,70}?)\s*:\s*(.*)$/.exec(line);
    const iso = m ? nameToIso(m[1], idx) : null;
    // "Resmi ziyaretlerde: …" / "Özel ziyaretlerde: …" are sub-paragraphs of the destination above.
    if (m && /ziyaret/i.test(m[1]) && cur) { cur.text += " " + line; continue; }
    if (m && iso) { cur = { iso, name: m[1].trim(), text: m[2] }; blocks.push(cur); continue; }
    if (m && /^[A-ZÇĞİÖŞÜ]/.test(m[1]) && m[1].split(" ").length <= 6 && !/hamil|pasaport|vatandaş/i.test(m[1])) {
      cur = { iso: null, name: m[1].trim(), text: m[2] }; blocks.push(cur); continue;
    }
    if (cur) cur.text += " " + line;
  }
  const rows = {}, unmatched = [];
  for (const b of blocks) {
    if (!b.iso) { unmatched.push(b.name); continue; }
    const row = rows[b.iso] || (rows[b.iso] = { name: b.name, text: "" });
    row.text = (row.text + " " + b.text).trim();
    // Sentence split on ". " followed by a capital letter (keeps "ABD Doları", "1.000").
    const sentences = b.text.split(/(?<=\.)\s+(?=['"“‘’]*[A-ZÇĞİÖŞÜ0-9'"“‘’])/);
    for (const s of sentences) {
      // "Hollanda Antilleri (Curacao, …): …" inside the Netherlands paragraph: a territory with its
      // own rules starts here, so nothing after it belongs to the main destination.
      const lab = /^([^:.]{2,90}):\s/.exec(s);
      if (lab && !/pasaport|hamil|vatandaş|ziyaret/i.test(lab[1])) break;
      if (CONDITIONAL.test(s)) continue;
      const types = typesOf(s);
      if (!types.size) continue;
      const out = outcomeOf(s);
      if (!out) continue;
      types.forEach((t) => { row[t] = out; });
    }
  }
  return { rows, unmatched };
}

if (typeof module !== "undefined") module.exports = { parseTrMfa, normName, daysOf, outcomeOf };
if (typeof window !== "undefined") window.parseTrMfa = parseTrMfa;
