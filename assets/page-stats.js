// Anonymous page statistics: what people look at on a page, for how long, and what they click.
// Loaded by assets/analytics.js on the production site. Read by tools/behaviour-report.js.
//
// The privacy policy (/privacy/, section 2, "Page use") promises exactly what this does. If this file
// changes, update that paragraph and its Turkish twin in the same commit:
//   - No cookie, no local storage, no visitor id. Two page views cannot be linked to each other.
//     (The only thing ever stored is the opt-out flag, and only when someone opens ?stats=off.)
//   - Sent: the page path, the page on this site (or the kind of site) the visitor came from, language, screen class,
//     visible seconds, scroll depth, seconds per section, and names of the links and buttons used, and on
//     the map the passport and country codes chosen.
//   - Never sent: typed text, button captions, addresses, query strings, pointer positions. Nothing at all
//     on /account/ and /embed/.
//   - Nothing is sent for browsers with Do Not Track or Global Privacy Control on, or after ?stats=off.
//
// One Firestore document per page view, pagestats/{random id}, written when the page is hidden. If the
// visitor comes back to the tab, the later part is a second document with part > 0 that holds only what is new.
// firestore.rules allows create only; nobody can read the collection from the web.
(function () {
  "use strict";
  var host = location.hostname, path = location.pathname, ls = null;
  if (host !== "travelnow.info" && host !== "www.travelnow.info") return;
  if (window.Capacitor || window.top !== window || /^\/(tr\/)?(account|embed)(\/|$)/.test(path)) return;
  try { ls = window.localStorage; } catch (e) {}
  try {
    if (/[?&]stats=off\b/.test(location.search)) ls.setItem("atlas.noStats", "1");
    if (/[?&]stats=on\b/.test(location.search)) ls.removeItem("atlas.noStats");
    if (ls.getItem("atlas.noStats")) return;
  } catch (e) {}
  if (navigator.webdriver && !window.__statsTest) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  if (!/^\/[A-Za-z0-9/_.-]{0,119}$/.test(path)) return;

  var PROJECT = "travelnow-a0cf3", KEY = "AIzaSyCG-tMhJcXK3M6FpJDmBLbsAl56mxOc-X4";   // public by design, see account-config.js
  var IDLE_MS = 60000, MAX_SECS = 1800, MAX_PARTS = 5, MAX_CLICKS = 40, MAX_TEXT = 1900;
  // Pages where headings can hold the visitor's own words (trip names): headings are never read there.
  var PRIVATE = /^\/(tr\/)?(panel|itinerary)(\/|$)/.test(path);
  var S, lastActive, lastArea;

  function reset() {
    S = { part: 0, secs: 0, depth: 0, sec: {}, seen: {}, clicks: [], first: -1, act: false, total: 0, from: from() };
    lastActive = Date.now(); lastArea = "map";
  }
  function slug(s) {
    return String(s || "").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-$/, "");
  }

  // Where the visitor came from: a page of this site, or only the kind of site.
  function from() {
    var r = document.referrer; if (!r) return "direct";
    try {
      var u = new URL(r), h = u.hostname;
      if (/(^|\.)travelnow\.info$/.test(h)) return /^\/[A-Za-z0-9/_.-]{0,119}$/.test(u.pathname) ? u.pathname : "site";
      if (/(^|\.)(google|bing|yandex|duckduckgo|yahoo|ecosia|baidu|brave|qwant|startpage)\./.test(h) && !/^(gemini|mail)\./.test(h)) return "search";
      if (/(chatgpt|openai|perplexity|claude|gemini|copilot|mistral|deepseek)\./.test(h)) return "ai";
      if (/(^|\.)(facebook|instagram|reddit|youtube|linkedin|pinterest|tiktok|twitter|x|t|whatsapp|threads)\.(com|co|net)$/.test(h)) return "social";
      return "other";
    } catch (e) { return "other"; }
  }

  // ---- Which section is being looked at ----
  var WRAPPERS = /^(wrap|card|qa|legal|grp|lead|aff|p-sec)$/;
  function sectionName(h) {
    if (h.closest(".plus-ov")) return "";
    if (h.closest("footer, .foot, .site-footer")) return "footer";
    if (h.id) return slug(h.id);
    var p = h.parentElement;
    if (p && p.id && p.id !== "root") return slug(p.id);
    var c = p && Array.prototype.filter.call(p.classList, function (x) { return !WRAPPERS.test(x); })[0];
    if (c) return slug(c);
    return PRIVATE ? "section" : slug(h.textContent);
  }
  function visible(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }
  function looking() {
    if (document.querySelector(".plus-ov")) return "plus-window";
    var hs = document.querySelectorAll("h2, h3"), line = innerHeight * 0.5, name = "";
    var app = document.getElementById("panel") || document.querySelector("aside.panel");
    for (var i = 0; i < hs.length; i++) {
      if (hs[i].closest(".qa") || (app && app.contains(hs[i]))) continue;
      var r = hs[i].getBoundingClientRect();
      if (r.width && r.top + scrollY > 0 && r.top < line) name = sectionName(hs[i]) || name;
    }
    if (app && visible(app)) {
      var card = app.querySelector(".entry");
      if (card && visible(card)) return "country-card";
      if (!name || lastArea === "panel") return lastArea;
    }
    return name || (app ? "map" : "top");
  }

  // ---- What was clicked ----
  var CONTROL = "a,button,summary,select,input,textarea,label,[role=button],[role=tab],[role=option],[data-stat]";
  var GENERIC = /^(btn|btn-.*|active|on|open|is-.*|primary|secondary|flag|card|overlay-card)$/;
  function firstClass(el) {
    return slug(Array.prototype.filter.call(el.classList || [], function (x) { return !GENERIC.test(x); })[0] || "");
  }
  function area(el) {
    if (el.closest(".plus-ov")) return "plus-window";
    if (el.closest(".entry")) return "country-card";
    if (el.closest("#panel, aside.panel")) return "panel";
    if (el.closest("footer")) return "footer";
    if (el.closest("header, .mast, .mh, nav")) return "menu";
    return "page";
  }
  function position(el) {
    var p = el.parentElement; if (!p) return "";
    var same = Array.prototype.filter.call(p.children, function (x) { return x.tagName === el.tagName; });
    return same.length > 1 && same.length < 13 ? "-" + (same.indexOf(el) + 1) : "";
  }
  function controlName(el) {
    var t = el.tagName.toLowerCase(), stat = el.getAttribute("data-stat");
    if (stat) return slug(stat);
    if (t === "a" && el.getAttribute("href")) {
      try {
        var u = new URL(el.href);
        if (!/^https?:$/.test(u.protocol)) return slug(u.protocol);
        if (u.hostname !== host) return "out:" + u.hostname.replace(/^www\./, "").slice(0, 60);
        if (u.pathname === path && u.hash) return "jump:" + slug(u.hash);
        return /^\/[A-Za-z0-9/_.-]{0,119}$/.test(u.pathname) ? u.pathname : "link";
      } catch (e) { return "link"; }
    }
    if (el.id) return slug(el.id);
    var c = firstClass(el), p = el.parentElement;
    return (c || (p && (slug(p.id) || firstClass(p))) || t) + (t === "button" || t === "summary" ? position(el) : "");
  }
  function addClick(label) {
    if (S.first < 0) S.first = S.total;
    if (S.clicks.length < MAX_CLICKS) S.clicks.push(label.slice(0, 120));
  }
  function active() { lastActive = Date.now(); S.act = true; }

  document.addEventListener("click", function (e) {
    var el = e.target;
    if (!e.isTrusted || !el || !el.closest) return;
    active();
    lastArea = el.closest("#panel, aside.panel") ? "panel" : "map";
    var c = el.closest(CONTROL);
    // A click on a label is followed by a click on its field; count the field only.
    if (c && c.tagName === "LABEL" && c.control) return;
    if (c) return addClick(area(c) + ">" + controlName(c));
    if (el.closest("canvas, svg")) return addClick("map>map");
    // A click on something that is not a control: people expected it to do something.
    if (String(window.getSelection && getSelection()) === "" && el !== document.body && el !== document.documentElement) {
      var n = el; while (n && n !== document.body && !n.id && !firstClass(n)) n = n.parentElement;
      addClick("nothing>" + (n && n !== document.body ? slug(n.id) || firstClass(n) : "page"));
    }
  }, true);
  ["scroll", "pointerdown", "pointermove", "keydown", "touchstart", "wheel"].forEach(function (t) {
    addEventListener(t, function (e) { if (e.isTrusted) { if (t === "scroll") lastActive = Date.now(); else active(); } }, { passive: true, capture: true });
  });

  // Passport chosen and country opened on the map: called by window.atlasTrack (assets/analytics.js).
  window.atlasStat = function (name, p) {
    var code = p && (name === "country_open" ? p.destination : name === "passport_select" ? p.passport : "");
    if (/^(country_open|passport_select)$/.test(name) && /^[A-Z]{2}$/.test(code || "")) addClick(name + ">" + code + (/^(map|search)$/.test(p.via) ? "-" + p.via : ""));
    else if (/^(sign_up|login|alerts_on)$/.test(name)) addClick("done>" + name);
  };

  // ---- Once a second while the page is on screen ----
  setInterval(function () {
    if (document.visibilityState !== "visible" || Date.now() - lastActive > IDLE_MS || S.total >= MAX_SECS) return;
    S.secs++; S.total++;
    var d = document.documentElement, full = d.scrollHeight;
    S.depth = Math.max(S.depth, Math.min(100, Math.round((scrollY + innerHeight) / Math.max(full, 1) * 100)));
    var n = looking();
    if (!S.sec[n]) S.sec[n] = { s: 0, n: S.seen[n] ? 0 : 1 };
    S.sec[n].s++; S.seen[n] = 1;
  }, 1000);

  function joined(list) { var out = ""; for (var i = 0; i < list.length; i++) { var x = (out ? "|" : "") + list[i]; if (out.length + x.length > MAX_TEXT) break; out += x; } return out; }
  function send() {
    // The first part needs a sign of a person: three visible seconds or any touch, key or pointer. This drops
    // the bots that load a page and leave at once.
    if (S.part === 0 ? !(S.secs >= 3 || S.act) : !(S.secs >= 3 || S.clicks.length)) return;
    if (S.part >= MAX_PARTS) return;
    var str = function (v) { return { stringValue: v }; }, int = function (v) { return { integerValue: String(v) }; };
    var w = innerWidth;
    var id = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    var body = JSON.stringify({ writes: [{
      update: { name: "projects/" + PROJECT + "/databases/(default)/documents/pagestats/" + id, fields: {
        v: int(1), part: int(S.part), page: str(path), from: str(S.from),
        lang: str((document.documentElement.lang || "en").slice(0, 2).toLowerCase()), dev: str(w < 700 ? "phone" : w < 1100 ? "tablet" : "desktop"),
        secs: int(S.secs), depth: int(S.depth), first: int(S.first), act: { booleanValue: S.act },
        sec: str(joined(Object.keys(S.sec).map(function (k) { return k + ":" + S.sec[k].s + ":" + S.sec[k].n; }))),
        clicks: str(joined(S.clicks)) } },
      updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] });
    S.part++; S.secs = 0; S.sec = {}; S.clicks = [];
    // text/plain keeps this a simple request (no preflight), which is what survives a page being closed.
    try {
      fetch("https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents:commit?key=" + KEY,
        { method: "POST", mode: "no-cors", credentials: "omit", keepalive: true, referrerPolicy: "no-referrer-when-downgrade", headers: { "Content-Type": "text/plain" }, body: body }).catch(function () {});
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") send(); else lastActive = Date.now(); });
  addEventListener("pagehide", send);
  addEventListener("pageshow", function (e) { if (e.persisted) reset(); });
  reset();
})();
