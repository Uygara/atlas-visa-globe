// Passport type variants — diplomatic / service / special passports get
// dramatically different visa treatment than the ordinary passport. Most
// passports we ship today only carry the ordinary policy because that's
// the only Wikipedia article the scraper currently reads.
//
// This file merges the generated variant maps and holds the frontend helpers:
// resolveVariantStatus() / tallyVariant() overlay a variant onto the ordinary map,
// falling back to ordinary when a destination isn't enumerated.
//
// Each variant entry mirrors the compact schema of the main passports.js:
//   { vf: [iso|[iso,days], …], ev: [...], voa: [...], vr: [...] }

// No hand-typed visa rows here. Every variant map comes from a generated file with its source:
// Türkiye from the Turkish MFA list (data/tr-passport-types.js), other passports from Wikipedia
// (data/passport-variants-data.js), British classes from data/passport-variants-gb.js.
// tools/audit-data.js fails if a variant appears without a source and a date.
window.PASSPORT_VARIANTS = {};

// ── Türkiye: green (hususi), grey (hizmet) and black (diplomatik) passports ──
// Built from the Turkish Ministry of Foreign Affairs list, re-read every day by
// backend/fetch-tr-mfa.js into data/tr-passport-types.js. The ministry names every
// destination and every Turkish passport type, so nothing here is typed by hand.
// (Until 18 Dec 2026 this was a hand-written list that assumed "Schengen + EU" for the
// green passport and showed Ireland and Cyprus visa-free; the ministry says both need a visa.)
// A destination the ministry does not cover for a type falls back to the Wikipedia
// lists merged below, then to the ordinary passport.
// A plain "visa required" from the ministry does not replace an e-visa, visa on arrival or
// ETA the ordinary passport already has (vrDefers): the ministry list often leaves those out.
(function () {
  const T = window.TR_PASSPORT_TYPES;
  if (!T || !T.rows) return;
  const meta = {
    hususi:     { k: "S", label: "Hususi (Yeşil)", labelEn: "Special (Green)", sub: "Devlet memurları ve emeklileri", subEn: "Civil servants and retirees" },
    hizmet:     { k: "H", label: "Hizmet (Gri)", labelEn: "Service (Grey)", sub: "Resmi görevle seyahat eden personel", subEn: "Official-duty travel" },
    diplomatik: { k: "D", label: "Diplomatik (Siyah)", labelEn: "Diplomatic (Black)", sub: "Diplomatik temsilciler", subEn: "Diplomatic officials" },
  };
  const tr = (window.PASSPORT_VARIANTS.TR = {});
  for (const vk of Object.keys(meta)) {
    const m = meta[vk];
    const e = { label: m.label, labelEn: m.labelEn, sub: m.sub, subEn: m.subEn,
      source: T.source, checked: T.checked, mfa: true, vrDefers: ["ev", "voa", "eta"],
      vf: [], ev: [], voa: [], vr: [] };
    e.vrHard = {}; e.vrSameAsO = {};
    for (const iso of Object.keys(T.rows)) {
      const row = T.rows[iso], r = row[m.k];
      if (r && e[r[0]]) e[r[0]].push([iso, r[1]]);
      // The ministry discusses an e-visa or visa on arrival for this destination, so its
      // "visa required" for this type is deliberate (Taiwan: paper visa for grey and black).
      if (r && r[0] === "vr" && Object.values(row).some((x) => x[0] === "ev" || x[0] === "voa")) e.vrHard[iso] = true;
      // The ministry gives this type the same "visa required" as the ordinary passport: show
      // whatever the ordinary passport shows, so the two maps never contradict each other.
      else if (r && r[0] === "vr" && row.O && row.O[0] === "vr") e.vrSameAsO[iso] = true;
    }
    // Andorra, San Marino and Vatican City are reached only through Spain/France or Italy
    // (the ministry says so for Andorra and lists none of the three per passport type), so a
    // type that enters the gateway state visa-free enters them too.
    for (const [micro, gate] of [["AD", "ES"], ["SM", "IT"], ["VA", "IT"]]) {
      if (T.rows[micro] && T.rows[micro][m.k]) continue;
      const g = T.rows[gate] && T.rows[gate][m.k];
      if (g && g[0] === "vf") e.vf.push([micro, g[1]]);
    }
    tr[vk] = e;
  }
})();

// ── Auto-scraped diplomatic variants ────────────────────────────────────────
// backend/fetch-variants.js writes data/passport-variants-data.js with
// confidently-parsed diplomatic visa-free lists from Wikipedia. We merge those
// in here. Türkiye's ministry rows win; Wikipedia only fills the gaps (see the TR branch below).
// Each scraped entry only carries { diplomatik: { vf, source } }; we attach
// generic labels so the UI's PassportTypeSelector renders correctly.
if (window.PASSPORT_VARIANTS_DATA) {
  const labels = {
    diplomatik: { label: "Diplomatik", labelEn: "Diplomatic", sub: "Diplomatik pasaport hamilleri", subEn: "Diplomatic passport holders" },
    hizmet:     { label: "Hizmet / resmi", labelEn: "Service / official", sub: "Hizmet, resmi ve özel pasaport hamilleri", subEn: "Official, service and special passport holders" },
  };
  for (const iso of Object.keys(window.PASSPORT_VARIANTS_DATA)) {
    if (iso === "lastUpdated") continue;
    const scraped = window.PASSPORT_VARIANTS_DATA[iso];
    const existing = window.PASSPORT_VARIANTS[iso] || (window.PASSPORT_VARIANTS[iso] = {});
    // Türkiye: the ministry rows win; Wikipedia only fills destinations the ministry leaves out.
    // The green passport has no Wikipedia list of its own, so it borrows the official/service one.
    if (iso === "TR") {
      for (const [vk, from] of [["diplomatik", "diplomatik"], ["hizmet", "hizmet"], ["hususi", "hizmet"]]) {
        const e = existing[vk], sc = scraped[from];
        if (!e || !sc) continue;
        const have = new Set(["vf", "ev", "voa", "vr"].flatMap((s) => e[s].map((x) => x[0])));
        (sc.vf || []).forEach((x) => { const c = Array.isArray(x) ? x[0] : x; if (!have.has(c)) e.vf.push(Array.isArray(x) ? x : [x, null]); });
      }
      continue;
    }
    for (const vk of Object.keys(scraped)) {
      if (existing[vk]) continue; // never clobber hand-curated data
      const e = scraped[vk];
      existing[vk] = {
        ...(labels[vk] || { label: vk, labelEn: vk }),
        source: e.source || null,
        auto: true,
        vf: e.vf || [], ev: e.ev || [], voa: e.voa || [], vr: e.vr || [],
      };
    }
  }
}

// ── British nationality classes (sourced full maps) ─────────────────────────
// backend/fetch-british-classes.js writes data/passport-variants-gb.js with
// COMPLETE visa maps (each with its OWN default) for BOTC / BOC — passports
// markedly weaker than a full British Citizen. They merge under GB as
// `mode:"full"` so an unlisted destination falls back to the CLASS's own default
// (usually visa-required), never to the strong ordinary GB map. BN(O), British
// subjects and British protected persons have no parseable Wikipedia table, so
// they are intentionally absent — we never invent visa data.
if (window.PASSPORT_VARIANTS_GB) {
  const gbLabels = {
    botc: { label: "Deniz Aşırı Toprak Vatandaşı (BOTC)", labelEn: "Overseas Territories Citizen (BOTC)",
            sub: "British Overseas Territories Citizen pasaportu", subEn: "British Overseas Territories Citizen passport" },
    boc:  { label: "Deniz Aşırı Vatandaş (BOC)", labelEn: "Overseas Citizen (BOC)",
            sub: "British Overseas Citizen pasaportu", subEn: "British Overseas Citizen passport" },
  };
  const gb = window.PASSPORT_VARIANTS["GB"] || (window.PASSPORT_VARIANTS["GB"] = {});
  for (const vk of Object.keys(window.PASSPORT_VARIANTS_GB)) {
    if (vk === "lastUpdated") continue;
    if (gb[vk]) continue; // never clobber a hand-curated entry
    const e = window.PASSPORT_VARIANTS_GB[vk];
    gb[vk] = {
      ...(gbLabels[vk] || { label: vk, labelEn: vk }),
      mode: "full",
      default: e.default || "vr",
      defaultDays: e.defaultDays || null,
      source: e.source || null,
      vf: e.vf || [], ev: e.ev || [], voa: e.voa || [], vr: e.vr || [],
    };
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────
// Build a fast lookup for a variant entry on first access.
function _ensureVariantMap(v) {
  if (v._map) return v._map;
  const m = {};
  ["vf","ev","voa","vr"].forEach(s => (v[s]||[]).forEach(e => {
    const code = Array.isArray(e) ? e[0] : e;
    const days = Array.isArray(e) ? e[1] : null;
    m[code] = { status: s, days };
  }));
  v._map = m;
  return m;
}

// A scraped diplomatic/official list only earns a place in the picker when it opens
// at least MIN_GAIN destinations that the ordinary passport doesn't already give
// (a list of countries the ordinary passport enters freely anyway changes nothing).
// Counted lazily, per passport, the first time its picker is drawn.
const _VARIANT_MIN_GAIN = 5;
const _VARIANT_RANK = { idc: 0, vf: 1, eta: 2, ev: 3, voa: 4, vr: 5, ban: 6 };
const _variantGainCache = {};
function _variantGain(passportIso2, key) {
  const id = passportIso2 + "/" + key;
  if (id in _variantGainCache) return _variantGainCache[id];
  const v = window.PASSPORT_VARIANTS[passportIso2][key];
  let gain = 0;
  ["vf", "voa", "ev"].forEach(status => (v[status] || []).forEach(e => {
    const dest = Array.isArray(e) ? e[0] : e;
    const ord = window.resolveStatus(passportIso2, dest);
    if (!ord || ord.status === "self") return;
    if ((_VARIANT_RANK[ord.status] ?? 9) > _VARIANT_RANK[status]) gain++;
  }));
  return (_variantGainCache[id] = gain);
}

// Returns the list of variant keys defined for a passport (excluding the
// implicit "ordinary"). Used by the UI to decide whether to render the
// variant segmented control.
window.passportVariants = function (passportIso2) {
  const v = window.PASSPORT_VARIANTS[passportIso2];
  if (!v) return [];
  return Object.keys(v).filter(k => !v[k].auto || _variantGain(passportIso2, k) >= _VARIANT_MIN_GAIN);
};

// Generic type names in the other interface languages (native-speaker reviewed).
// The hand-curated TR entries keep their own Turkish/English labels.
const _VARIANT_TEXT = {
  es: { ordinary: "Ordinario", gb: "Ciudadano británico", diplomatik: "Diplomático", hizmet: "Servicio / oficial",
        sub_diplomatik: "Titulares de pasaporte diplomático", sub_hizmet: "Titulares de pasaporte oficial, de servicio o especial" },
  de: { ordinary: "Standard", gb: "Britischer Staatsbürger", diplomatik: "Diplomatenpass", hizmet: "Dienst-/Amtspass",
        sub_diplomatik: "Inhaber eines Diplomatenpasses", sub_hizmet: "Inhaber von Dienst-, Amts- und Sonderpässen" },
  fr: { ordinary: "Ordinaire", gb: "Citoyen britannique", diplomatik: "Diplomatique", hizmet: "Service / officiel",
        sub_diplomatik: "Titulaires d'un passeport diplomatique", sub_hizmet: "Titulaires d'un passeport officiel, de service ou spécial" },
  ar: { ordinary: "عادي", gb: "مواطن بريطاني", diplomatik: "دبلوماسي", hizmet: "خدمة / رسمي",
        sub_diplomatik: "حاملو جوازات السفر الدبلوماسية", sub_hizmet: "حاملو جوازات السفر الرسمية أو الخاصة أو جوازات الخدمة" },
};

// Returns the human label for a variant in the active language.
window.passportVariantLabel = function (passportIso2, variantKey) {
  const lang = window.ATLAS_LANG || "en";
  const T = _VARIANT_TEXT[lang];
  if (!variantKey || variantKey === "ordinary") {
    // The "ordinary" GB passport is the full British Citizen one: name it so the
    // class picker reads "British Citizen · BOTC · BOC" rather than "Ordinary".
    if (passportIso2 === "GB") return lang === "tr" ? "İngiliz Vatandaşı" : T ? T.gb : "British Citizen";
    // TR's own ordinary passport is burgundy ("Bordo"); for every other
    // country just say "Ordinary" so the label isn't TR-specific.
    if (lang === "tr") return passportIso2 === "TR" ? "Bordo (Umuma Mahsus)" : "Umuma Mahsus";
    return T ? T.ordinary : "Ordinary";
  }
  const entry = window.PASSPORT_VARIANTS[passportIso2]
    && window.PASSPORT_VARIANTS[passportIso2][variantKey];
  if (!entry) return variantKey;
  if (lang === "tr") return entry.label || variantKey;
  if (T && entry.auto && T[variantKey]) return T[variantKey];
  return entry.labelEn || entry.label || variantKey;
};

// The short line under the type picker, in the active language.
window.passportVariantSub = function (passportIso2, variantKey) {
  const entry = window.PASSPORT_VARIANTS[passportIso2] && window.PASSPORT_VARIANTS[passportIso2][variantKey];
  if (!entry) return null;
  const lang = window.ATLAS_LANG || "en";
  if (lang === "tr") return entry.sub || null;
  const T = _VARIANT_TEXT[lang];
  if (T && entry.auto && T["sub_" + variantKey]) return T["sub_" + variantKey];
  return entry.subEn || entry.sub || null;
};

// Resolve status honouring the chosen variant. Variant entries override
// the ordinary map; missing destinations fall back to ordinary.
window.resolveVariantStatus = function (passportIso2, destIso2, variantKey) {
  // Self / NA short-circuits stay the same.
  if (passportIso2 === destIso2) return { status: "self", days: null };
  if (!variantKey || variantKey === "ordinary") {
    return window.resolveStatus(passportIso2, destIso2);
  }
  const v = window.PASSPORT_VARIANTS[passportIso2]
    && window.PASSPORT_VARIANTS[passportIso2][variantKey];
  if (!v) return window.resolveStatus(passportIso2, destIso2);
  const aliased = (window.TERRITORY_ALIAS && window.TERRITORY_ALIAS[destIso2]) || destIso2;
  const map = _ensureVariantMap(v);
  const hit = map[aliased] || map[destIso2];
  if (hit) {
    if (hit.status === "vr" && v.vrSameAsO && (v.vrSameAsO[aliased] || v.vrSameAsO[destIso2])) {
      return window.resolveStatus(passportIso2, destIso2);
    }
    if (hit.status === "vr" && v.vrDefers && !(v.vrHard && (v.vrHard[aliased] || v.vrHard[destIso2]))) {
      const ord = window.resolveStatus(passportIso2, destIso2);
      if (ord && v.vrDefers.includes(ord.status)) return ord;
    }
    return hit;
  }
  // Full-map variants (British nationality classes) are COMPLETE on their own: an
  // unlisted destination uses the variant's own default — NOT the ordinary
  // passport, which would wildly overstate a weaker class's access.
  if (v.mode === "full") {
    if (v.default === "vf") return { status: "vf", days: v.defaultDays || null };
    return { status: v.default || "vr", days: null };
  }
  // Overlay variants (diplomatic / service): unlisted destinations fall back to
  // the ordinary map (these classes only ever ADD access).
  return window.resolveStatus(passportIso2, destIso2);
};

// Variant-aware tally. Walks every country and counts variant-resolved
// statuses. Same shape as window.tally().
window.tallyVariant = function (passportIso2, variantKey) {
  if (!passportIso2) return null;
  if (!variantKey || variantKey === "ordinary") return window.tally(passportIso2);
  const counts = { idc: 0, vf: 0, eta: 0, ev: 0, voa: 0, vr: 0, ban: 0 };
  window.COUNTRIES.forEach(c => {
    if (c.iso2 === passportIso2) return;
    if (c.continent === "AN") return;
    const r = window.resolveVariantStatus(passportIso2, c.iso2, variantKey);
    if (counts[r.status] != null) counts[r.status]++;
  });
  return counts;
};
