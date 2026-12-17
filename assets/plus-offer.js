// travelnow Plus offer: a one-time-per-week window that shows the paid plan, plus "Plus" tags on the
// free pages whose paid version is in the plan. Loaded on every page by assets/analytics.js.
//
// PREVIEW ONLY until checkout works (owner's rule, 17 Dec 2026: no ads and no offer before people can pay).
//   • Turn the preview on in your browser:  any page + ?plus=preview   (remembered in localStorage)
//   • Turn it off again:                     ?plus=off
//   • Go live for everyone: set CHECKOUT_URL to the Gumroad product link and LIVE = true.
// No cookies and no personal data: localStorage atlas.plusPreview and atlas.plus, sessionStorage atlas.plusSeen and atlas.plusPages (a page count for this visit).
(function () {
  "use strict";
  var LIVE = true;
  // One Gumroad membership per currency (same tier, 7-day trial, 30-day refund). Product ids are public by design.
  //   TRY for Turkey (Turkish pages or an Istanbul clock), EUR for European clocks, USD for everyone else.
  var PLANS = {
    TRY: { url: "https://uygar5.gumroad.com/l/plus-tr?wanted=true", id: "n3Lygwc2ByJhL4o3ZQ4wWw==", m: 99, y: 599, sym: "₺", after: true, dec: ",", save: 50 },
    EUR: { url: "https://uygar5.gumroad.com/l/plus?wanted=true", id: "uxf-1dZsvQGSqxVXnYajsA==", m: 4.99, y: 29, sym: "€", after: false, save: 51 },
    USD: { url: "https://uygar5.gumroad.com/l/plus-usd?wanted=true", id: "q76UeycBZUdGvaxkcZygxg==", m: 4.99, y: 29, sym: "$", after: false, save: 51 }
  };
  // One-time Schengen application file (Turkish only, 149 TL). Its key unlocks only the file builder.
  var FILE = { url: "https://uygar5.gumroad.com/l/schengen-dosyasi?wanted=true", id: "D3XhtozPc1tweUSqsGdcqw==", price: 149 };
  var TZ = ""; try { TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  var CUR = (/^\/tr(\/|$)/.test(location.pathname) || TZ === "Europe/Istanbul" || TZ === "Asia/Istanbul") ? "TRY"
    : (/^Europe\//.test(TZ) || /^Atlantic\/(Canary|Madeira|Azores|Reykjavik)$/.test(TZ)) ? "EUR" : "USD";
  var PLAN = PLANS[CUR];
  var CHECKOUT_URL = PLAN.url;
  // Money in the page language: "49,92 ₺" / "€2.42" / "$2.42". Whole numbers stay whole.
  function money(n, tr) {
    var s = (Math.round(n * 100) % 100 === 0) ? String(Math.round(n)) : n.toFixed(2);
    if (tr) s = s.replace(".", ",");
    if (PLAN.after) return s + " " + PLAN.sym;
    return tr ? s + " " + PLAN.sym : PLAN.sym + s;
  }
  // Once per browser session, after the visitor got value (see auto()). Opening it on arrival was tried
  // on 17 Dec 2026 and dropped: it blocks the answer people came from Google for.
  var ENGAGED_MS = 40000, SECOND_PAGE_MS = 4000, ACTION_DELAY_MS = 2500;
  var RECHECK_DAYS = 3;

  var ls = (function () { try { return window.localStorage; } catch (e) { return null; } })();

  // ── Plus membership state ────────────────────────────────────────────────
  // atlas.plus = {k: license key, ok: bool, at: ms of last check, email}. Checked in the browser against
  // Gumroad's license API (CORS allowed). This is a client-side check: good enough for a small site,
  // not tamper-proof. Re-checked every RECHECK_DAYS; a network error keeps the last answer.
  function readPlus() { try { return JSON.parse(ls.getItem("atlas.plus") || "null"); } catch (e) { return null; } }
  function readFile() { try { return JSON.parse(ls.getItem("atlas.dosya") || "null"); } catch (e) { return null; } }
  function writeFile(v) { try { if (v) ls.setItem("atlas.dosya", JSON.stringify(v)); else ls.removeItem("atlas.dosya"); } catch (e) {} }
  function writePlus(v) { try { if (v) ls.setItem("atlas.plus", JSON.stringify(v)); else ls.removeItem("atlas.plus"); } catch (e) {} }
  // A key belongs to one of the three products: try each until one knows it.
  function verifyOne(id, key) {
    var body = new URLSearchParams({ product_id: id, license_key: String(key || "").trim(), increment_uses_count: "false" });
    return fetch("https://api.gumroad.com/v2/licenses/verify", { method: "POST", body: body })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var p = (j && j.purchase) || {};
        var ok = !!(j && j.success) && !p.refunded && !p.chargebacked && !p.disputed &&
          !p.subscription_ended_at && !p.subscription_failed_at;
        return { ok: ok, email: p.email || "", found: !!(j && j.success), kind: id === FILE.id ? "file" : "plus" };
      });
  }
  function verify(key) {
    var ids = [PLAN.id].concat(Object.keys(PLANS).map(function (c) { return PLANS[c].id; }).filter(function (i) { return i !== PLAN.id; })).concat([FILE.id]);
    var i = 0;
    function next() {
      return verifyOne(ids[i], key).then(function (r) { i++; return r.found || i >= ids.length ? r : next(); });
    }
    return next();
  }
  // Checkout opens on our own page: Gumroad's overlay script turns links to the product into an
  // in-page payment window (card, PayPal, Apple/Google Pay). Loaded only when the offer is shown.
  function loadCheckout() {
    if (document.getElementById("gumroad-js")) return;
    var s = document.createElement("script"); s.id = "gumroad-js"; s.async = true;
    s.src = "https://gumroad.com/js/gumroad.js"; document.head.appendChild(s);
  }
  window.atlasPlus = {
    loadCheckout: loadCheckout,
    active: function () { var p = ls && readPlus(); return !!(p && p.ok); },
    status: function () { return ls ? readPlus() : null; },
    checkoutUrl: CHECKOUT_URL,
    currency: CUR,
    priceText: function (tr) {
      return { month: money(PLAN.m, tr), year: money(PLAN.y, tr), yearPerMonth: money(Math.round(PLAN.y / 12 * 100) / 100, tr), save: PLAN.save };
    },
    fileUrl: FILE.url,
    filePrice: FILE.price,
    // The builder opens for Plus members and for buyers of the one-time file.
    fileUnlocked: function () { var f = ls && readFile(); return window.atlasPlus.active() || !!(f && f.ok); },
    activate: function (key) {
      return verify(key).then(function (r) {
        if (r.ok) (r.kind === "file" ? writeFile : writePlus)({ k: String(key).trim(), ok: true, at: Date.now(), email: r.email });
        return r;
      });
    },
    deactivate: function () { writePlus(null); }
  };
  // Plus-only actions (Combine, extra passports) call this first: true means go ahead; false means the
  // offer window was shown instead. Inside the phone app nothing is sold, so nothing is locked there.
  window.plusGate = function (source) {
    if (window.atlasPlus.active() || window.Capacitor) return true;
    try { if (window.gtag) window.gtag("event", "plus_gate", { feature: source || "", page_path: location.pathname }); } catch (e) {}
    if (window.showPlusOffer) window.showPlusOffer("tag");
    return false;
  };
  [[readPlus, writePlus], [readFile, writeFile]].forEach(function (rw) {   // refunds and ended plans close access
    var p = ls && rw[0]();
    if (!p || !p.k || Date.now() - (p.at || 0) < RECHECK_DAYS * 864e5) return;
    verify(p.k).then(function (r) { rw[1]({ k: p.k, ok: r.ok, at: Date.now(), email: r.email || p.email }); }).catch(function () {});
  });
  var isMember = window.atlasPlus.active();
  var q = location.search;
  if (ls) {
    if (/[?&]plus=preview\b/.test(q)) ls.setItem("atlas.plusPreview", "1");
    if (/[?&]plus=off\b/.test(q)) { ls.removeItem("atlas.plusPreview"); ls.removeItem("atlas.plusSeen"); }
  }
  var preview = !!(ls && ls.getItem("atlas.plusPreview") === "1");
  if (isMember) return;                                                 // members see no offer and no tags
  if (!LIVE && !preview) return;
  if (window.Capacitor) return;                                         // not inside the phone app (store rules)
  if (/^\/(tr\/)?(go|embed|account|plus|schengen-dosyasi)\//.test(location.pathname)) return;

  var isTr = /^\/tr(\/|$)/.test(location.pathname) || document.documentElement.lang === "tr";
  var T = isTr ? {
    title: "travelnow Plus",
    sub: "Sık seyahat edenler ve vize başvurusu yapanlar için.",
    f: [
      ["Schengen başvuru dosyası", "Konsolosluğa uygun niyet mektubu, gün gün seyahat planı ve belge listesi. PDF olarak hazır."],
      ["Kural değişince bildirim", "İzlediğin ülkeler, seyahatindeki güvenlik uyarıları ve başvuru hatırlatmaları için bildirim. Kendi pasaportun için bildirimler ücretsiz."],
      ["Schengen 90/180 kaydın", "Seyahatlerini bir kez gir, kalan günlerini her zaman gör."],
      ["Birden fazla pasaport", "Pasaportlarını birleştir, her ülkeye en kolay hangisiyle girdiğini gör; hepsini panelinde tut."]
    ],
    price: "Ayda " + money(Math.round(PLAN.y / 12 * 100) / 100, true), priceNote: "Yıllık ödemede (" + money(PLAN.y, true) + "). Aylık ödersen ayda " + money(PLAN.m, true) + ".",
    trial: "İlk 7 gün ücretsiz. İstediğin zaman iptal et, 30 gün içinde paran iade.",
    once: "Sadece tek bir başvuru dosyası mı lazım? Tek seferlik " + FILE.price + " ₺",
    go: "7 gün ücretsiz dene", later: "Şimdi değil", close: "Kapat", have: "Plus'ın var mı? Etkinleştir",
    soon: "Önizleme: ödeme yakında açılıyor.", tag: "Plus"
  } : {
    title: "travelnow Plus",
    sub: "For people who travel often.",
    // The Schengen file builder is Turkish-only, so it is offered only to visitors on Turkish prices.
    f: [
      ["Alerts for the countries you watch", "Notifications when entry rules or safety warnings change for countries you watch or plan to visit, plus apply-by reminders. Alerts for your own passport are free."],
      ["Your Schengen 90/180 log", "Enter your trips once and see the days you have left on every device."],
      ["More than one passport", "Combine your passports to see the easiest way into every country, and keep them all in your panel."]
    ].concat(CUR === "TRY" ? [["Schengen application file", "Cover letter, day-by-day itinerary and document list for Turkish citizens. Ready as a PDF, in Turkish."]] : []),
    price: money(Math.round(PLAN.y / 12 * 100) / 100) + " a month", priceNote: "Billed yearly (" + money(PLAN.y) + "). Or " + money(PLAN.m) + " month to month.",
    trial: "First 7 days free. Cancel any time, money back within 30 days.",
    once: "Only need one application file? " + FILE.price + " TL, one payment",
    go: "Try 7 days free", later: "Not now", close: "Close", have: "Already have Plus? Activate it",
    soon: "Preview: payments open soon.", tag: "Plus"
  };

  function track(name) { try { if (window.gtag) window.gtag("event", name, { page_path: location.pathname }); } catch (e) {} }

  var CSS = [
    ".plus-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(20,24,28,.45);display:flex;align-items:center;justify-content:center;padding:16px}",
    ".plus-box{background:#fff;color:#14181c;width:100%;max-width:440px;border-radius:14px;box-shadow:0 24px 64px rgba(20,24,28,.28);padding:26px 24px 20px;position:relative;font-family:var(--font-sans,system-ui,sans-serif)}",
    ".plus-x{position:absolute;top:10px;right:10px;width:36px;height:36px;border:0;background:none;font-size:22px;line-height:1;color:#5b6672;cursor:pointer;border-radius:8px}",
    ".plus-x:hover{background:#f2f4f7}",
    ".plus-box h2{margin:0 0 4px;font-size:24px;font-weight:700;letter-spacing:-.02em}",
    ".plus-sub{margin:0 0 18px;color:#5b6672;font-size:15px}",
    ".plus-f{list-style:none;margin:0 0 18px;padding:0;display:grid;gap:12px}",
    ".plus-f li{display:grid;grid-template-columns:22px 1fr;gap:10px;align-items:start}",
    ".plus-f svg{margin-top:2px}",
    ".plus-f b{display:block;font-size:15px}",
    ".plus-f span{display:block;color:#3a434d;font-size:14px;line-height:1.45}",
    ".plus-price{display:flex;align-items:baseline;gap:10px;margin:0 0 14px;padding-top:14px;border-top:1px solid #e3e7ec}",
    ".plus-price{flex-wrap:wrap;row-gap:2px}.plus-price b{font-size:22px;white-space:nowrap}",
    ".plus-price span{color:#5b6672;font-size:13px}",
    ".plus-go{display:block;width:100%;text-align:center;background:#1a5fd0;color:#fff;border:0;border-radius:10px;padding:13px 16px;font-size:16px;font-weight:600;text-decoration:none;cursor:pointer}",
    ".plus-go:hover{background:#154ead}",
    ".plus-later{display:block;width:100%;margin-top:6px;background:none;border:0;color:#5b6672;padding:10px;font-size:14px;cursor:pointer}",
    ".plus-trial{margin:-6px 0 12px;color:#14181c;font-size:14px}",
    ".plus-have{display:block;text-align:center;color:#1a5fd0;font-size:13px;margin-top:2px}",
    ".plus-soon{margin:8px 0 0;text-align:center;color:#5b6672;font-size:12px}",
    ".plus-tag{display:inline-flex;align-items:center;margin-inline-start:10px;vertical-align:middle;padding:2px 9px;border-radius:6px;background:#1a5fd0;color:#fff;font:600 12px/1.6 var(--font-sans,system-ui,sans-serif);letter-spacing:0;border:0;cursor:pointer}",
    "html.theme-dark .plus-box{background:#1c2127;color:#eef1f4}html.theme-dark .plus-sub,html.theme-dark .plus-price span,html.theme-dark .plus-later,html.theme-dark .plus-soon{color:#a9b3bd}html.theme-dark .plus-f span{color:#cfd6dd}html.theme-dark .plus-price{border-color:#2c333b}"
  ].join("");

  var CHECK = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#1a5fd0"/><path d="M5.5 10.3l3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function ensureCss() {
    if (document.getElementById("plus-css")) return;
    var st = document.createElement("style"); st.id = "plus-css"; st.textContent = CSS; document.head.appendChild(st);
  }

  var open = null;
  function show(source) {
    if (open) return;
    ensureCss();
    var href = CHECKOUT_URL || "#";
    var ov = document.createElement("div");
    ov.className = "plus-ov";
    ov.innerHTML =
      '<div class="plus-box" role="dialog" aria-modal="true" aria-labelledby="plus-h">' +
        '<button type="button" class="plus-x" aria-label="' + esc(T.close) + '">×</button>' +
        '<h2 id="plus-h">' + esc(T.title) + '</h2>' +
        '<p class="plus-sub">' + esc(T.sub) + '</p>' +
        '<ul class="plus-f">' + T.f.map(function (x) { return "<li>" + CHECK + "<div><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></div></li>"; }).join("") + "</ul>" +
        '<p class="plus-price"><b>' + esc(T.price) + '</b><span>' + esc(T.priceNote) + '</span></p>' +
        '<p class="plus-trial">' + esc(T.trial) + '</p>' +
        '<a class="plus-go" href="' + esc(href) + '"' + (CHECKOUT_URL ? ' data-gumroad-overlay-checkout="true"' : "") + '>' + esc(T.go) + '</a>' +
        (CUR === "TRY" ? '<a class="plus-have" href="/tr/schengen-dosyasi/?src=offer">' + esc(T.once) + '</a>' : "") +
        '<button type="button" class="plus-later">' + esc(T.later) + '</button>' +
        '<a class="plus-have" href="' + (isTr ? "/tr/plus/" : "/plus/") + '">' + esc(T.have) + '</a>' +
        (LIVE ? "" : '<p class="plus-soon">' + esc(T.soon) + '</p>') +
      "</div>";
    var prevFocus = document.activeElement;
    function close() {
      if (!open) return;
      ov.remove(); open = null; document.removeEventListener("keydown", onKey);
      if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) {}
    }
    function onKey(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {                                   // keep focus inside the window
        var f = ov.querySelectorAll("a,button"), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    ov.querySelector(".plus-x").addEventListener("click", close);
    ov.querySelector(".plus-later").addEventListener("click", close);
    ov.querySelector(".plus-go").addEventListener("click", function (e) {
      track("plus_click");
      if (!LIVE) e.preventDefault();
      setTimeout(close, 400);                             // the Gumroad overlay takes over
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(ov);
    open = ov;
    loadCheckout();
    ov.querySelector(".plus-go").focus();
    track(source === "tag" ? "plus_view_tag" : "plus_view");
  }
  window.showPlusOffer = show;

  // "Plus" tag beside the heading of the free pages whose fuller version is in the plan.
  var TAGGED = /^\/(tr\/)?(schengen-calculator|alerts|panel|schengen-dosyasi|visa-checklist\/tr-schengen)\/?$/;
  function addTag() {
    if (!TAGGED.test(location.pathname)) return;
    var h = document.querySelector("main h1, h1");
    if (!h || h.querySelector(".plus-tag")) return;
    ensureCss();
    var b = document.createElement("button");
    b.type = "button"; b.className = "plus-tag"; b.textContent = T.tag;
    b.addEventListener("click", function () { show("tag"); });
    h.appendChild(b);
  }

  // The window opens once per visit, after the visitor has had their answer: a passport picked or a
  // country opened on the map, a second page in the same visit, most of a long page read, or
  // ENGAGED_MS of visible time. Never on the first screen someone lands on from search.
  function auto() {
    var ss = null; try { ss = window.sessionStorage; } catch (e) {}
    if (ss && ss.getItem("atlas.plusSeen")) return;
    var pages = 0; try { pages = (+ss.getItem("atlas.plusPages") || 0) + 1; ss.setItem("atlas.plusPages", String(pages)); } catch (e) {}
    var fired = false, timer = null, visibleMs = 0, since = Date.now();
    function fire(why) {
      if (fired || open) return;
      if (document.visibilityState === "hidden") return;
      fired = true;
      clearInterval(timer); window.removeEventListener("scroll", onScroll);
      if (ss) ss.setItem("atlas.plusSeen", "1");
      setTimeout(function () { show("auto"); track("plus_trigger_" + why); }, why === "action" ? ACTION_DELAY_MS : 0);
    }
    // 1. A value action in the map app (calls go through window.atlasTrack).
    var t0 = window.atlasTrack;
    window.atlasTrack = function (name) {
      var r = t0 ? t0.apply(this, arguments) : undefined;
      if (name === "passport_select" || name === "country_open") fire("action");
      return r;
    };
    // 2. Second page of the visit.
    if (pages >= 2) { setTimeout(function () { fire("pages"); }, SECOND_PAGE_MS); }
    // 3. Read most of a long page.
    function onScroll() {
      var d = document.documentElement, h = d.scrollHeight - window.innerHeight;
      if (h > window.innerHeight && window.scrollY / h > 0.6) fire("scroll");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    // 4. Time spent with the page in view.
    timer = setInterval(function () {
      var now = Date.now();
      if (document.visibilityState !== "hidden") visibleMs += now - since;
      since = now;
      if (visibleMs >= ENGAGED_MS) fire("time");
    }, 1000);
  }

  function start() { addTag(); setTimeout(addTag, 2500); auto(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
