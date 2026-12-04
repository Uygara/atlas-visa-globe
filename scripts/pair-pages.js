// Passport + destination pages: /visa/<dest>/<passport>/ ("Georgia visa for Indian citizens").
// English only (Turkish readers get the Turkish answer at the top of /tr/visa/<cc>/ already).
// Rolled out in batches (docs/TRAFFIC-PLAN.md): only the passports in PAIR_PASSPORTS get pages, and a batch
// grows only when Search Console shows Google indexing the previous one.
//
// Accuracy rules (a wrong answer costs more than a missing page):
//   - no page when the sources disagree (confidence "conflict" in open-data/visa-matrix.csv, from
//     backend/cross-check.js) and none for "entry not allowed"
//   - the page says how many independent sources back the answer
//   - fees only when verified (DATA.visaFee), conditions only when hand-checked (DATA.visaCondition)
// Called from scripts/generate-seo.js main(), which passes its helpers in `h`.

const fs = require("fs");
const path = require("path");

// Batch 1 (2026-12-01): IN PH NG. Batch 2 (2026-12-04, batch 1 sample 90% indexed): PK BD EG GH KE VN. Add codes here to publish the next batch; a demonym is required for each.
const PAIR_PASSPORTS = ["IN", "PH", "NG", "PK", "BD", "EG", "GH", "KE", "VN"];
const DEMONYM = {
  IN: "Indian", PH: "Filipino", NG: "Nigerian", PK: "Pakistani", BD: "Bangladeshi", EG: "Egyptian",
  GH: "Ghanaian", KE: "Kenyan", VN: "Vietnamese", CN: "Chinese", ID: "Indonesian", TR: "Turkish",
  US: "American", GB: "British",
};
const SCHENGEN_NOTE_STATUSES = new Set(["vf", "eta"]);

function readConfidence(root) {
  const out = {};
  const file = path.join(root, "open-data", "visa-matrix.csv");
  if (!fs.existsSync(file)) return out;
  const split = (line) => {   // CSV with quoted cells ("Korea, South")
    const cells = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ",") { cells.push(cur); cur = ""; } else cur += ch;
    }
    cells.push(cur); return cells;
  };
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  const head = split(lines[0]);
  const iP = head.indexOf("passport_iso2"), iD = head.indexOf("destination_iso2");
  const iC = head.indexOf("confidence"), iS = head.indexOf("status_since");
  for (const line of lines.slice(1)) {
    if (!line) continue;
    const c = split(line);
    out[c[iP] + ">" + c[iD]] = { confidence: c[iC] || "", since: c[iS] || "" };
  }
  return out;
}

// Which pairs get a page: batch passports, every mapped destination, no conflicts, no bans.
function pairList(h) {
  const conf = readConfidence(h.ROOT);
  const list = [];
  for (const p of PAIR_PASSPORTS) {
    if (!h.SNAPSHOT[p] || !DEMONYM[p]) continue;
    for (const c of h.COUNTRIES) {
      if (c.iso2 === p || c.continent === "AN") continue;
      const r = h.resolveStatus(p, c.iso2) || {};
      if (!r.status || r.status === "ban" || r.status === "self") continue;
      const k = conf[p + ">" + c.iso2] || { confidence: "", since: "" };
      if (!k.confidence || k.confidence === "conflict") continue;
      list.push({ p, d: c.iso2, dest: c, status: r.status, days: r.days || 0, confidence: k.confidence, since: k.since });
    }
  }
  return list;
}

const STATUS_SHORT = {
  idc: "ID card is enough", vf: "visa-free", eta: "online travel authorization",
  ev: "eVisa", voa: "visa on arrival", vr: "visa required",
};

function renderPair(x, all, h) {
  const { DATA, SNAPSHOT, escapeHtml: e, fmtDate, fmtMonth, theEn, cn, passportName, nearest, VLOC, LOC, SITE_URL, ads } = h;
  const V = VLOC.en, L = LOC.en;
  const { p, d, dest, status, days } = x;
  const enPath = `/visa/${d.toLowerCase()}/${p.toLowerCase()}/`;
  const canonical = SITE_URL + enPath;
  const label = cn(d, "en"), the = theEn(d, label);
  const dem = DEMONYM[p];
  const ppName = passportName(p, "en");
  const snap = DATA.SNAPSHOT_DATE;
  const needs = status === "vr" || status === "ev";
  const verdict = { idc: "No visa needed: a national ID card is enough", vf: "No visa needed", eta: "No visa, but an online travel authorization is required",
    ev: "Yes, an eVisa, applied for online", voa: "Yes, a visa on arrival", vr: "Yes, a visa arranged in advance" }[status];
  const stay = days ? ` Stay up to ${days} days.` : "";
  const title = `${label} visa for ${dem} citizens (${fmtMonth(snap, "en")}): ${STATUS_SHORT[status]}${days ? `, ${days} days` : ""}`;
  const description = `Do ${dem} citizens need a visa for ${the}? ${verdict}.${stay} Sources, passport validity, travel advice and the official application link. Checked ${fmtDate(snap, "en")}.`;

  // How well the answer is backed (backend/cross-check.js).
  const srcLine = {
    official: `A government list we check covers ${dem} passports for ${the} and gives the same answer.`,
    agree: `Two independent sources agree: the list of visa requirements for ${dem} citizens and ${the}'s own visa policy list.`,
    single: `One source so far: the list of visa requirements for ${dem} citizens, read daily. We have not matched it with ${the}'s own list yet, so confirm on the official site before you book.`,
  }[x.confidence] || "";
  const since = x.since ? ` This answer has been on record since ${fmtDate(x.since, "en")}.` : "";
  const changes = (DATA.CHANGELOG || []).filter(c => c && c.affects && c.affects.dest === d && (c.affects.passports || []).includes(p)).slice(0, 3);
  const changesHtml = changes.length
    ? `<p>Recent changes for this route: ${changes.map(c => `${e(fmtDate(c.date, "en"))}, ${e(L.status[c.statusFrom] || c.statusFrom)} to ${e(L.status[c.statusTo] || c.statusTo)}`).join("; ")}.</p>`
    : "";

  const details = [];
  const cond = DATA.visaCondition && DATA.visaCondition(p, d);
  if (cond) {
    DATA.ATLAS_LANG = "en";
    for (const r of cond) {
      const holds = DATA.conditionHoldsLabels ? DATA.conditionHoldsLabels(r.ifHolds) : r.ifHolds.join(", ");
      const text = r.noteEn ? r.noteEn.trim().replace(/([^.])$/, "$1.")
        : `With a valid ${[].concat(holds).join(", ")} visa: ${V.phrase[r.then] || r.then}${r.days ? `, up to ${r.days} days` : ""}.`;
      details.push(`${e(text)}${r.source ? ` <a href="${e(r.source)}" rel="nofollow noopener">Source</a>.` : ""}`);
    }
  }
  const fee = DATA.visaFee && DATA.visaFee(p, d);
  if (fee && fee.fee) details.push(`Fee for ${dem} citizens: ${e(fee.fee)}${fee.source ? ` (<a href="${e(fee.source)}" rel="nofollow noopener">official page</a>)` : ""}.`);
  // The official portal is mechanism-specific (an eTA, an eVisa, a visitor visa): link it only when it matches
  // this passport's answer, so an Indian visitor is never sent to the ESTA or eTA site.
  const offAll = DATA.officialSource && DATA.officialSource(d);
  const kind = offAll ? (/\b(K-ETA|ETA|eTA|ESTA)\b/.test(offAll.portal.name) ? "eta" : /e-?visa/i.test(offAll.portal.name) ? "ev" : "vr") : "";
  const off = offAll && kind === status ? offAll : null;
  if (off) details.push(`<a href="${e(off.portal.url)}" rel="nofollow noopener">${e(V.officialApply(off.portal.name))}</a>. Details we read from it are on the <a href="/visa/${d.toLowerCase()}/">${e(label)} page</a>.`);
  const rule = DATA.PASSPORT_VALIDITY && DATA.PASSPORT_VALIDITY[d];
  if (rule != null) details.push(`${e(V.validity(the, rule))} <a href="/passport-validity/">${e(V.validityLink)}</a>.`);
  const adv = DATA.TRAVEL_ADVISORIES && DATA.TRAVEL_ADVISORIES.countries && DATA.TRAVEL_ADVISORIES.countries[d];
  if (adv) {
    const items = ["uk", "us", "ca"].filter(k => adv[k] && adv[k].level >= 1 && adv[k].level <= 4)
      .map(k => `${e(V.advisoryNames[k])}: ${e(V.levels[adv[k].level])}`);
    if (items.length) details.push(`${V.advisory(items.join("; "))} ${e(V.advisoryMore(fmtDate(DATA.TRAVEL_ADVISORIES.generated, "en")))} <a href="/safety-map/">${e(V.safetyLink)}</a>.`);
  }
  const ETIAS = DATA.ETIAS;
  const schengen = !!(ETIAS && ETIAS.schengenStates.includes(d));
  if (schengen && SCHENGEN_NOTE_STATUSES.has(status)) {
    details.push(`${e(V.etias(the, ETIAS, ETIAS.launchDate ? fmtDate(ETIAS.launchDate, "en") : null))} <a href="/etias/">${e(V.etiasLink)}</a>.`);
  }
  if (d === "US" && status === "eta" && DATA.ESTA) details.push(`${e(V.esta(DATA.ESTA))} <a href="/esta-rules/">${e(V.estaLink)}</a>.`);
  // Airport transit: only when this nationality is on the destination's own transit-visa list.
  const area = DATA.transitAreaForDest && DATA.transitAreaForDest(d);
  const trRule = area && DATA.TRANSIT_RULES && DATA.TRANSIT_RULES[area];
  if (trRule && Array.isArray(trRule.requiredFor)) {
    const nat = area === "SCHENGEN" && DATA.SCHENGEN_NATIONAL_ATV ? DATA.SCHENGEN_NATIONAL_ATV.byNationality : {};
    if (trRule.requiredFor.includes(p) || (nat[p] || []).includes(d)) {
      details.push(`Changing planes in ${e(the)} without entering: ${e(dem)} citizens need an airport transit visa. <a href="/transit-map/">Transit map</a>.`);
    }
  }

  const iv = (DATA.AFFILIATES || []).find(a => a.id === "ivisa" && a.url);
  const ivisaHtml = iv && needs
    ? `<section class="card aff"><p class="ad-label">${e(V.affNote)}</p><h2>${e(V.affHead)}</h2><p>${e(V.affBody(the))}</p>` +
      `<p class="cta-row"><a class="primary" href="${e(iv.url)}" target="_blank" rel="sponsored noopener noreferrer" ` +
      `onclick="window.gtag&&gtag('event','affiliate_click',{partner:'ivisa',destination:'${d}',placement:'pair_page'})">${e(V.affBtn)}</a></p></section>`
    : "";
  const insHtml = schengen && status === "vr"
    ? `<section class="card aff"><p class="ad-label">${e(V.insNote)}</p><h2>${e(V.insHead)}</h2><p>${e(V.insBody)}</p>` +
      `<p class="cta-row"><a class="primary" href="/go/axa-schengen" target="_blank" rel="sponsored noopener" ` +
      `onclick="window.gtag&&gtag('event','affiliate_click',{partner:'axa-schengen',destination:'${d}',placement:'pair_page'})">${e(V.insBtn)}</a></p></section>`
    : "";

  // Internal links: the same passport to nearby destinations that have a page, and the passport overview.
  const hasPage = (pp, dd) => all.has(pp + ">" + dd);
  const near = nearest(dest, 30, c => hasPage(p, c.iso2)).slice(0, 8);
  const nearHtml = near.map(c => {
    const r = h.resolveStatus(p, c.iso2) || {};
    return `<li><a href="/visa/${c.iso2.toLowerCase()}/${p.toLowerCase()}/"><span class="flag" aria-hidden="true">${c.flag}</span> ${e(cn(c.iso2, "en"))}</a> <span class="days">${e(L.status[r.status] || "")}</span></li>`;
  }).join("");
  const others = Object.keys(DEMONYM).filter(pp => pp !== p && hasPage(pp, d))
    .map(pp => `<a href="/visa/${d.toLowerCase()}/${pp.toLowerCase()}/">${e(DEMONYM[pp])} citizens</a>`);

  const faqs = [
    { q: `Do ${dem} citizens need a visa for ${the}?`, a: `${verdict}.${stay} ${srcLine}` },
  ];
  if (off) faqs.push({ q: `Where do ${dem} citizens apply?`, a: `On the official site: ${off.portal.name} (${off.portal.url}).` });
  const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", "inLanguage": "en",
    "mainEntity": faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })) };
  const crumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "travelnow.info", "item": SITE_URL + "/" },
    { "@type": "ListItem", "position": 2, "name": V.crumb, "item": SITE_URL + "/visa/" },
    { "@type": "ListItem", "position": 3, "name": label, "item": SITE_URL + `/visa/${d.toLowerCase()}/` },
    { "@type": "ListItem", "position": 4, "name": `${dem} citizens` },
  ] };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${canonical}">
<meta name="author" content="Uygar Atalay">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:image" content="${SITE_URL}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE_URL}/assets/og.png">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="${canonical}">
${ads.loader}
<script src="/assets/analytics.js"></script>
<script type="application/ld+json">${JSON.stringify(crumbSchema)}</script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "url": canonical, "name": title, "inLanguage": "en",
  "datePublished": "2026-12-01", "dateModified": snap,
  "publisher": { "@type": "Organization", "name": "travelnow.info", "url": SITE_URL } })}</script>
<script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
${h.headAssets({ enPath, lang: "en" })}
<style>.wrap{max-width:760px}.answer{padding:20px 22px}.answer .big{font-size:1.25rem;font-weight:700;margin:0 0 8px}.answer .src{margin:0;font-size:.95rem}.pair-facts{padding-inline-start:20px}.pair-facts li{margin:0 0 10px}</style>
</head>
<body>
${h.masthead({ path: enPath, i18n: false, lang: "en" })}
<div class="wrap">
  <p class="crumbs"><a href="/">travelnow.info</a> › <a href="/visa/">${e(V.crumb)}</a> › <a href="/visa/${d.toLowerCase()}/">${e(label)}</a> › ${e(dem)} citizens</p>
  <h1><span class="flag" aria-hidden="true">${dest.flag}</span> Do ${e(dem)} citizens need a visa for ${e(the)}?</h1>
  <section class="card answer" aria-label="Answer">
    <p class="big">${e(verdict)}.</p>${stay ? `<p>${e(stay.trim())}</p>` : ""}
    <p class="src">${e(srcLine)}${e(since)} Checked ${e(fmtDate(snap, "en"))}.</p>
  </section>
  ${changesHtml}
  ${details.length ? `<section class="before"><h2>Before you go</h2><ul class="pair-facts">${details.map(li => `<li>${li}</li>`).join("")}</ul></section>` : ""}
  ${insHtml}${ivisaHtml}
  <p class="cta-row"><a class="primary" href="/?p=${p}">See every country on the map for the ${e(ppName)} passport →</a></p>
  <p><a href="/alerts/?watch=${d.toLowerCase()}">${e(V.follow(the))} →</a></p>
  <section class="faq"><h2>Questions</h2>${faqs.map(f => `<div class="qa"><h3>${e(f.q)}</h3><p>${e(f.a)}</p></div>`).join("")}</section>
  ${near.length ? `<div class="other-passports"><h2>${e(dem)} citizens: nearby destinations</h2><ul>${nearHtml}</ul></div>` : ""}
  <p class="fine">${others.length ? `${e(label)} for other passports: ${others.join(" · ")} · ` : ""}<a href="/visa/${d.toLowerCase()}/?p=${p}">All passports for ${e(the)}</a> · <a href="/passport/${p.toLowerCase()}/">${e(ppName)} passport: every destination</a></p>
  ${ads.bottom}
</div>
${h.footer({ lang: "en" })}
</body>
</html>`;
}

// Writes the pages, removes pages of pairs that dropped out (a new conflict, a passport taken out of the batch),
// and returns the English paths for the sitemap.
function writePairPages(h) {
  const list = pairList(h);
  const all = new Set(list.map(x => x.p + ">" + x.d));
  const keep = new Set();
  for (const x of list) {
    const dir = path.join(h.ROOT, "visa", x.d.toLowerCase(), x.p.toLowerCase());
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), renderPair(x, all, h));
    keep.add(dir);
  }
  const visaDir = path.join(h.ROOT, "visa");
  for (const dd of fs.readdirSync(visaDir)) {
    const sub = path.join(visaDir, dd);
    if (!/^[a-z]{2}$/.test(dd) || !fs.statSync(sub).isDirectory()) continue;
    for (const pp of fs.readdirSync(sub)) {
      const dir = path.join(sub, pp);
      if (/^[a-z]{2}$/.test(pp) && fs.statSync(dir).isDirectory() && !keep.has(dir)) fs.rmSync(dir, { recursive: true });
    }
  }
  return list.map(x => ({ path: `/visa/${x.d.toLowerCase()}/${x.p.toLowerCase()}/`, p: x.p, d: x.d }));
}

module.exports = { writePairPages, PAIR_PASSPORTS, DEMONYM };
