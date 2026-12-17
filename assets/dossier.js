// Schengen application dossier builder (/tr/schengen-dosyasi/olustur/).
// Everything runs in the browser: the form is never sent anywhere. Output is one printable document
// (cover page, contents, cover letter in English and Turkish, day-by-day itinerary, document list),
// saved as PDF through the browser's print dialog.
// The document list comes from data/visa-checklists.js (the same list as /tr/visa-checklist/tr-schengen/);
// this file adds no visa facts of its own, only templates filled with what the user typed.
(function () {
  "use strict";
  // Access: buyers get a link with ?k=<code>. The code is checked against a SHA-256 hash so it is not in
  // the source as plain text. This keeps casual visitors out; it is not meant to stop a determined one.
  const CODE_HASH = "9294096b258f8fa4f24da52c6d2798f5c0b774fb92d37e41f0725eb8d127af32";
  const KEY = "atlas.dossier.access";
  const FORM_KEY = "atlas.dossier.form";

  const COUNTRIES = [
    ["DE", "Almanya", "Germany"], ["AT", "Avusturya", "Austria"], ["BE", "Belçika", "Belgium"],
    ["BG", "Bulgaristan", "Bulgaria"], ["HR", "Hırvatistan", "Croatia"], ["CZ", "Çekya", "Czechia"],
    ["DK", "Danimarka", "Denmark"], ["EE", "Estonya", "Estonia"], ["FI", "Finlandiya", "Finland"],
    ["FR", "Fransa", "France"], ["GR", "Yunanistan", "Greece"], ["NL", "Hollanda", "the Netherlands"],
    ["ES", "İspanya", "Spain"], ["SE", "İsveç", "Sweden"], ["CH", "İsviçre", "Switzerland"],
    ["IT", "İtalya", "Italy"], ["IS", "İzlanda", "Iceland"], ["LV", "Letonya", "Latvia"],
    ["LI", "Lihtenştayn", "Liechtenstein"], ["LT", "Litvanya", "Lithuania"], ["LU", "Lüksemburg", "Luxembourg"],
    ["HU", "Macaristan", "Hungary"], ["MT", "Malta", "Malta"], ["NO", "Norveç", "Norway"],
    ["PL", "Polonya", "Poland"], ["PT", "Portekiz", "Portugal"], ["RO", "Romanya", "Romania"],
    ["SK", "Slovakya", "Slovakia"], ["SI", "Slovenya", "Slovenia"],
  ];
  const cTr = (c) => (COUNTRIES.find((x) => x[0] === c) || [c, c])[1];
  const cEn = (c) => (COUNTRIES.find((x) => x[0] === c) || [c, c, c])[2];
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const fTr = (d) => `${d.getUTCDate()} ${MONTHS_TR[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const fEn = (d) => `${d.getUTCDate()} ${MONTHS_EN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const addDays = (d, n) => new Date(d.getTime() + n * 864e5);

  async function sha256(s) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s.trim().toUpperCase()));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  async function unlocked() {
    // travelnow Plus members (assets/plus-offer.js) get the builder without a code.
    // Buyers of the one-time file (atlas.dosya) too.
    function on(k) { try { var p = JSON.parse(localStorage.getItem(k) || "null"); return !!(p && p.ok); } catch (e) { return false; } }
    function plusOn() { return on("atlas.plus") || on("atlas.dosya"); }
    if (plusOn()) return true;
    const q = new URLSearchParams(location.search).get("k");
    if (q && (await sha256(q)) === CODE_HASH) { try { localStorage.setItem(KEY, CODE_HASH); } catch (e) {} return true; }
    try { return localStorage.getItem(KEY) === CODE_HASH; } catch (e) { return false; }
  }

  // ---- Route stops ----
  function stopRow(v) {
    v = v || {};
    const opts = COUNTRIES.map((c) => `<option value="${c[0]}"${v.country === c[0] ? " selected" : ""}>${c[1]}</option>`).join("");
    const div = document.createElement("div");
    div.className = "dz-stop";
    div.innerHTML = `<label>Şehir<input data-k="city" maxlength="40" value="${esc(v.city)}"></label>
      <label>Ülke<select data-k="country">${opts}</select></label>
      <label>Gece<input data-k="nights" type="number" min="1" max="90" value="${esc(v.nights || "")}"></label>
      <label>Konaklama (otel adı ya da ev sahibi)<input data-k="stay" maxlength="80" value="${esc(v.stay)}"></label>
      <button type="button" class="dz-del" aria-label="Durağı sil">Sil</button>`;
    div.querySelector(".dz-del").onclick = () => { div.remove(); save(); };
    $("dz-stops").appendChild(div);
  }
  const stops = () => Array.from(document.querySelectorAll(".dz-stop")).map((r) => {
    const o = {}; r.querySelectorAll("[data-k]").forEach((i) => { o[i.dataset.k] = i.value.trim(); }); o.nights = Number(o.nights) || 0; return o;
  }).filter((s) => s.city);

  function values() {
    const f = $("dz-form"), v = {};
    new FormData(f).forEach((val, k) => { v[k] = String(val).trim(); });
    v.minor = f.minor.checked; v.stops = stops();
    return v;
  }
  function save() { try { localStorage.setItem(FORM_KEY, JSON.stringify(values())); } catch (e) {} }
  function restore() {
    let v = null; try { v = JSON.parse(localStorage.getItem(FORM_KEY) || "null"); } catch (e) {}
    const f = $("dz-form");
    if (v) {
      for (const [k, val] of Object.entries(v)) {
        const el = f.elements[k]; if (!el || k === "stops") continue;
        if (el.type === "checkbox") el.checked = !!val;
        else if (el.length && el[0] && el[0].type === "radio") Array.from(el).forEach((r) => { r.checked = r.value === val; });
        else el.value = val;
      }
    }
    (v && v.stops && v.stops.length ? v.stops : [{}]).forEach(stopRow);
  }
  function toggles() {
    const f = $("dz-form"), st = f.status.value, fund = f.funding.value;
    document.querySelectorAll("[data-st]").forEach((e) => { e.hidden = e.dataset.st !== st; });
    document.querySelectorAll("[data-fund]").forEach((e) => { e.hidden = e.dataset.fund !== fund; });
  }

  // ---- Output ----
  const PURPOSE = {
    tourism: ["turistik bir gezi", "tourism"], family: ["aile ve arkadaş ziyareti", "visiting family and friends"],
    business: ["iş görüşmeleri", "business meetings"], event: ["bir etkinliğe katılmak", "attending an event"],
  };
  function letters(v, from, to, nights, route) {
    const p = PURPOSE[v.purpose] || PURPOSE.tourism;
    const routeEn = route.map((s) => `${esc(s.city)}, ${cEn(s.country)} (${s.nights} ${s.nights === 1 ? "night" : "nights"})`).join("; ");
    const routeTr = route.map((s) => `${esc(s.city)}, ${cTr(s.country)} (${s.nights} gece)`).join("; ");
    const back = fEn(addDays(to, 1)), backTr = fTr(addDays(to, 1));
    const work = esc((v.work || "").trim());
    const workEnd = work.replace(/\.+$/, ""); // the sentence adds its own full stop: "A.Ş." must not become "A.Ş.."
    const stEn = {
      employed: `I am employed${work ? " at " + workEnd : ""}. ${v.leave === "yes" ? "My employer has approved my leave for these dates (letter attached)" : "My employer's leave letter for these dates is attached"}, and I will return to work on ${back}.`,
      "self-employed": `I run my own business${work ? " (" + work + ")" : ""}. Proof of my business activity is attached, and I will resume work on ${back}.`,
      student: `I am a student${work ? " at " + work : ""}. My student certificate is attached, and I will continue my studies after the trip.`,
      retired: `I am retired${work ? " (" + work + ")" : ""}. Proof of my pension is attached.`,
    }[v.status];
    const stTr = {
      employed: `${work ? work + " bünyesinde " : ""}çalışıyorum. ${v.leave === "yes" ? "İşverenim bu tarihler için iznimi onayladı (izin yazısı ektedir)" : "İşverenimin bu tarihler için izin yazısı ektedir"} ve ${backTr} tarihinde işime döneceğim.`,
      "self-employed": `Kendi işimi yürütüyorum${work ? " (" + work + ")" : ""}. Faaliyet belgelerim ektedir ve ${backTr} tarihinde işimin başına döneceğim.`,
      student: `${work ? work + " öğrencisiyim" : "Öğrenciyim"}. Öğrenci belgem ektedir ve seyahatten sonra eğitimime devam edeceğim.`,
      retired: `Emekliyim${work ? " (" + work + ")" : ""}. Emekli maaşımı gösteren belge ektedir.`,
    }[v.status];
    const fundEn = v.funding === "sponsor" ? `The costs of this trip will be covered by ${esc(v.sponsor) || "my sponsor"}; the sponsor's letter and financial documents are attached.` : "I will cover all costs of this trip myself; my bank statements are attached.";
    const fundTr = v.funding === "sponsor" ? `Bu seyahatin masraflarını ${esc(v.sponsor) || "sponsorum"} karşılayacaktır; sponsor yazısı ve mali belgeleri ektedir.` : "Bu seyahatin tüm masraflarını kendim karşılayacağım; banka hesap dökümlerim ektedir.";
    const comp = esc(v.companions);
    const today = new Date(); const t = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    const sign = `<p class="dz-sign">${esc(v.name)}<br>${esc(v.address)}<br>${esc(v.phone)}${v.email ? " · " + esc(v.email) : ""}</p><p class="dz-sigline">İmza / Signature</p>`;
    const en = `<section class="dz-page" id="dz-letter-en"><p class="dz-right">${esc(v.city)}, ${fEn(t)}</p>
      <p>To the Visa Section<br>Embassy / Consulate General of ${cEn(v.country)}</p>
      <p><strong>Subject: Application for a short-stay Schengen visa (type C)</strong></p>
      <p>Dear Sir or Madam,</p>
      <p>I, ${esc(v.name)}${v.dob ? ", born on " + fEn(parse(v.dob)) : ""}, holder of Turkish passport no. ${esc(v.passport) || "........"}, am applying for a short-stay Schengen visa for ${p[1]}. I plan to travel from ${fEn(from)} to ${fEn(to)} (${nights} nights)${comp ? ", together with " + comp : ""}.</p>
      <p>My route: ${routeEn}. ${cEn(v.country)} is my main destination. My day-by-day itinerary, travel reservations and accommodation are attached.</p>
      <p>${stEn}</p><p>${fundEn}</p>${v.extra ? `<p>${esc(v.extra)}</p>` : ""}
      <p>I will return to Türkiye on ${fEn(to)} and will respect the conditions and duration of the visa. Thank you for considering my application.</p>
      <p>Yours faithfully,</p>${sign}</section>`;
    const tr = `<section class="dz-page" id="dz-letter-tr"><p class="dz-right">${esc(v.city)}, ${fTr(t)}</p>
      <p>${cTr(v.country)} Büyükelçiliği / Başkonsolosluğu<br>Vize Bölümüne</p>
      <p><strong>Konu: Kısa süreli Schengen vizesi (C tipi) başvurusu</strong></p>
      <p>Sayın Yetkili,</p>
      <p>${v.dob ? fTr(parse(v.dob)) + " doğumlu, " : ""}${esc(v.passport) || "........"} numaralı Türkiye Cumhuriyeti pasaportu sahibi ben ${esc(v.name)}, ${p[0]} amacıyla kısa süreli Schengen vizesi için başvuruyorum. ${fTr(from)} ile ${fTr(to)} arasında (${nights} gece)${comp ? " " + comp + " ile birlikte" : ""} seyahat etmeyi planlıyorum.</p>
      <p>Rotam: ${routeTr}. Ana varış ülkem ${cTr(v.country)}. Gün gün seyahat planım, ulaşım ve konaklama rezervasyonlarım ektedir.</p>
      <p>${stTr}</p><p>${fundTr}</p>${v.extra ? `<p>${esc(v.extra)}</p>` : ""}
      <p>${fTr(to)} tarihinde Türkiye'ye döneceğim ve vizenin koşullarına ve süresine uyacağım. Başvurumu değerlendirdiğiniz için teşekkür ederim.</p>
      <p>Saygılarımla,</p>${sign}</section>`;
    return { en, tr };
  }

  function itinerary(v, from, to, route) {
    const rows = [];
    let d = from, i = 0, left = route[0] ? route[0].nights : 0;
    const total = Math.round((to - from) / 864e5);
    for (let n = 0; n <= total; n++) {
      const s = route[Math.min(i, route.length - 1)] || {};
      let what = "";
      if (n === 0) what = `Türkiye'den hareket${v.outbound ? " (" + esc(v.outbound) + ")" : ""}. ${esc(s.city)} varış.`;
      else if (n === total) what = `${esc(s.city)} çıkış, Türkiye'ye dönüş${v.inbound ? " (" + esc(v.inbound) + ")" : ""}.`;
      else if (left === 0 && route[i + 1]) { i++; left = route[i].nights; what = `${esc(route[i - 1].city)} → ${esc(route[i].city)} yolculuğu.`; }
      const cur = route[Math.min(i, route.length - 1)] || {};
      rows.push(`<tr><td>${n + 1}</td><td>${fTr(d)}<br><span class="dz-muted">${DAYS_TR[d.getUTCDay()]}</span></td><td>${esc(cur.city)}, ${cTr(cur.country)}</td><td>${n === total ? "" : esc(cur.stay)}</td><td>${what}</td></tr>`);
      if (n < total) left--;
      d = addDays(d, 1);
    }
    return `<section class="dz-page" id="dz-plan"><h2>Seyahat planı / Travel itinerary</h2>
      <p>${esc(v.name)} · ${fTr(from)} - ${fTr(to)}</p>
      <table class="dz-table"><thead><tr><th>Gün</th><th>Tarih</th><th>Şehir</th><th>Konaklama</th><th>Not</th></tr></thead><tbody>${rows.join("")}</tbody></table></section>`;
  }

  // Items this file already contains: ticked in the list so the buyer does not look for them elsewhere.
  const HERE = /^(Detailed day-by-day itinerary|Cover letter explaining)/;
  function checklist(v) {
    const data = window.VISA_CHECKLISTS && window.VISA_CHECKLISTS["TR-SCHENGEN"];
    if (!data) return "";
    const active = new Set([v.status]); if (v.minor) active.add("minor");
    let n = 0;
    const secs = data.sections.map((s) => {
      const items = s.items.filter((it) => !it.conditional || active.has(it.conditional));
      if (!items.length) return "";
      return `<h3>${esc(s.nameTr || s.name)}</h3><ol start="${n + 1}">` + items.map((it) => { n++; const done = HERE.test(it.label || ""); return `<li><span class="dz-box">${done ? "✓" : ""}</span>${esc(it.labelTr || it.label)}${done ? " <strong>(bu dosyada hazır)</strong>" : ""}${it.descTr || it.desc ? `<br><span class="dz-muted">${esc(it.descTr || it.desc)}</span>` : ""}</li>`; }).join("") + "</ol>";
    }).join("");
    return `<section class="dz-page" id="dz-list"><h2>Belge listesi ve dosya sırası</h2>
      <p class="dz-muted">Belgeleri bu sırayla diz. Liste, travelnow.info'daki Türk vatandaşları için Schengen kontrol listesinden senin durumuna göre süzüldü. Başvurmadan önce ${cTr(v.country)} için vize merkezinin güncel listesine bak; konsolosluklar ek belge isteyebilir.</p>${secs}</section>`;
  }

  function build(e) {
    e.preventDefault();
    const v = values(), err = $("dz-err");
    const fail = (m) => { err.textContent = m; err.hidden = false; };
    err.hidden = true;
    if (!v.name) return fail("Adını yaz.");
    if (!v.from || !v.to) return fail("Gidiş ve dönüş tarihlerini seç.");
    const from = parse(v.from), to = parse(v.to), nights = Math.round((to - from) / 864e5);
    if (nights < 1) return fail("Dönüş tarihi gidişten sonra olmalı.");
    if (nights > 89) return fail("Kısa süreli Schengen vizesi en fazla 90 günlük kalış içindir.");
    const route = v.stops.filter((s) => s.nights > 0);
    if (!route.length) return fail("En az bir durak ekle: şehir ve gece sayısı.");
    const sum = route.reduce((a, s) => a + s.nights, 0);
    if (sum !== nights) return fail(`Duraklardaki gece toplamı ${sum}, ama tarihlerin arasında ${nights} gece var. Gece sayılarını düzelt.`);
    // EU Visa Code art. 5(1): apply to the state of the main destination (longest stay), or the state of
    // first entry when no main destination stands out. Warn once; a second click builds anyway, because
    // the main purpose of the trip can also decide.
    const per = {}; route.forEach((s) => { per[s.country] = (per[s.country] || 0) + s.nights; });
    const top = Math.max(...Object.values(per));
    const mains = Object.keys(per).filter((c) => per[c] === top);
    const firstIn = route[0] && route[0].country;
    const ok = mains.length === 1 ? mains[0] === v.country : (mains.includes(v.country) && (v.country === firstIn || !mains.includes(firstIn)));
    if (!ok && build.warned !== v.country + JSON.stringify(per)) {
      build.warned = v.country + JSON.stringify(per);
      const want = mains.length === 1 ? cTr(mains[0]) : cTr(mains.includes(firstIn) ? firstIn : mains[0]);
      return fail(`Başvuru ülkesi olarak ${cTr(v.country)} seçili, ama en uzun kalışın: ${want} (${top} gece). Schengen kuralına göre başvuru, en uzun kalacağın ülkenin konsolosluğuna yapılır; süreler eşitse ilk giriş yaptığın ülkeye. Ülkeyi ya da gece sayılarını düzelt. Gezinin asıl amacı ${cTr(v.country)} ise (örneğin orada bir etkinlik) dosyayı yine oluşturmak için tekrar bas.`);
    }
    save();
    const L = letters(v, from, to, nights, route);
    const cover = `<section class="dz-page dz-cover"><p class="dz-muted">Schengen vize başvurusu · C tipi</p><h2>${esc(v.name)}</h2>
      <p>Pasaport: ${esc(v.passport) || "........"}<br>Başvuru: ${cTr(v.country)} · ${esc(v.city)}<br>Seyahat: ${fTr(from)} - ${fTr(to)} (${nights} gece)</p>
      <h3>İçindekiler</h3><ol><li>Niyet mektubu (İngilizce)</li><li>Niyet mektubu (Türkçe)</li><li>Seyahat planı</li><li>Belge listesi ve dosya sırası</li></ol></section>`;
    $("dz-doc").innerHTML = cover + L.en + L.tr + itinerary(v, from, to, route) + checklist(v);
    $("dz-form").hidden = true; $("dz-out").hidden = false;
    window.scrollTo(0, 0);
    if (window.gtag) window.gtag("event", "dossier_generate", { country: v.country, status: v.status });
  }

  async function init() {
    const sel = $("dz-country");
    sel.innerHTML = COUNTRIES.map((c) => `<option value="${c[0]}">${c[1]}</option>`).join("");
    if (!(await unlocked())) {
      $("dz-gate").hidden = false;
      $("dz-code-go").onclick = async () => {
        const v = $("dz-code").value.trim();
        if ((await sha256(v)) === CODE_HASH) { try { localStorage.setItem(KEY, CODE_HASH); } catch (e) {} location.reload(); return; }
        // A Gumroad license key: the one-time file or a Plus membership (assets/plus-offer.js).
        const r = window.atlasPlus && v ? await window.atlasPlus.activate(v).catch(() => null) : null;
        if (r && r.ok) location.reload(); else $("dz-code-err").hidden = false;
      };
      return;
    }
    const f = $("dz-form");
    f.hidden = false;
    restore(); toggles();
    f.addEventListener("change", () => { toggles(); save(); });
    f.addEventListener("submit", build);
    $("dz-add").onclick = () => stopRow({});
    $("dz-print").onclick = () => window.print();
    $("dz-edit").onclick = () => { $("dz-out").hidden = true; f.hidden = false; };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
