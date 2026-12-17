// /plus/ and /tr/plus/: plans, the Gumroad buy link and license activation for travelnow Plus.
// Membership state lives in assets/plus-offer.js (window.atlasPlus), loaded by analytics.js.
(function boot() {
  "use strict";
  if (!window.atlasPlus) { setTimeout(boot, 100); return; }
  var tr = document.documentElement.lang === "tr";
  var P0 = window.atlasPlus && window.atlasPlus.priceText ? window.atlasPlus.priceText(tr) : { month: "€4.99", year: "€29", yearPerMonth: "€2.42", save: 51 };
  var T = tr ? {
    h1: "travelnow Plus",
    lead: "Sık seyahat edenler ve vize başvurusu yapanlar için dört araç.",
    f: [
      ["Schengen başvuru dosyası", "Niyet mektubu, gün gün seyahat planı ve belge listesi. PDF olarak hazır.", "/tr/schengen-dosyasi/olustur/"],
      ["Kural değişince bildirim", "İzlediğin ülkeler, seyahatindeki güvenlik uyarıları ve başvuru hatırlatmaları için bildirim. Kendi pasaportun için bildirimler ücretsiz.", "/tr/alerts/"],
      ["Schengen 90/180 kaydın hesabında", "Seyahatlerin hesabına kaydedilir; telefonda ve bilgisayarda kalan günlerini görürsün.", "/tr/schengen-calculator/"],
      ["Birden fazla pasaport", "Pasaportlarını birleştir, her ülkeye en kolay hangisiyle girdiğini gör; hepsini panelinde tut.", "/tr/panel/"]
    ],
    yearly: "Yıllık", yearlyPrice: "Ayda " + P0.yearPerMonth, yearlyNote: "Yılda " + P0.year + " ödenir. Aylığa göre %" + P0.save + " daha ucuz.",
    monthly: "Aylık", monthlyPrice: "Ayda " + P0.month, monthlyNote: "İstediğin ay bırak.",
    best: "En avantajlı",
    trial: "İlk 7 gün ücretsiz. İstediğin zaman iptal edebilirsin; 30 gün içinde paran iade edilir. Ödeme Gumroad üzerinden alınır.",
    go: "7 gün ücretsiz dene",
    haveH: "Plus ya da dosya anahtarın var mı?",
    haveP: "Satın aldıktan sonra Gumroad e-postandaki lisans anahtarını buraya yapıştır. Hesabına giriş yaptıysan anahtar hesabına kaydedilir; diğer cihazlarda giriş yapman yeterli.",
    key: "Lisans anahtarı", act: "Etkinleştir", checking: "Kontrol ediliyor…", fileOn: "Schengen başvuru dosyası bu tarayıcıda açıldı.", fileGo: "Dosyanı hazırla",
    bad: "Bu anahtar geçerli bir satın alıma ait değil. Anahtarı Gumroad e-postandan tekrar kopyala.",
    gone: "Bu üyelik sona ermiş ya da ödemesi alınamamış.",
    net: "Gumroad'a ulaşılamadı. Biraz sonra tekrar dene.",
    onH: "Plus bu cihazda açık", onP: "Üyelik e-postası: ", open: "Aç", off: "Bu cihazda kapat",
    sample: "Örnek bir dosyadan iki sayfa: niyet mektubu ve gün gün seyahat planı. Kişi ve bilgiler örnektir.",
    faqH: "Sık sorulanlar",
    faq: [
      ["7 gün sonra ne olur?", "Deneme bitince Gumroad, ödeme sırasında girdiğin karttan seçtiğin planın ücretini çeker: aylık ya da yıllık. Deneme süresinde iptal edersen hiç ödeme alınmaz."],
      ["Nasıl iptal ederim?", "Gumroad'dan gelen e-postadaki üyelik yönetimi bağlantısından istediğin an iptal edersin. Ödediğin dönemin sonuna kadar Plus açık kalır."],
      ["Para iadesi var mı?", "İlk ödemeden sonraki 30 gün içinde hello@travelnow.info adresine yaz, ücretin iade edilir."],
      ["Sadece bir başvuru dosyası lazım", "Schengen başvuru dosyası tek seferlik 149 ₺ olarak da satılıyor: /tr/schengen-dosyasi/ sayfasına bak."],
      ["Vize çıkacağını garanti ediyor musunuz?", "Hayır. Bu araçlar belge hazırlamana ve kuralları takip etmene yardım eder; vize danışmanlığı değildir. Karar konsolosluğundur."],
      ["Bilgilerim nereye gidiyor?", "Başvuru dosyası tamamen tarayıcında hazırlanır; adın ve pasaport numaran sunucumuza gelmez. Ayrıntılar gizlilik sayfasında."]
    ]
  } : {
    h1: "travelnow Plus",
    lead: "Four tools for people who travel often and apply for visas.",
    f: [
      ["Alerts for the countries you watch", "Notifications when entry rules or safety warnings change for countries you watch or plan to visit, plus apply-by reminders. Alerts for your own passport are free.", "/alerts/"],
      ["Your Schengen 90/180 log in your account", "Your trips are saved to your account, so you see the days you have left on your phone and your computer.", "/schengen-calculator/"],
      ["More than one passport", "Combine your passports to see the easiest way into every country, and keep them all in your panel.", "/panel/"],
      ["Schengen application file (Turkish)", "Cover letter, day-by-day itinerary and document list for Turkish citizens. Ready as a PDF. The builder is in Turkish.", "/tr/schengen-dosyasi/olustur/"]
    ],
    yearly: "Yearly", yearlyPrice: P0.yearPerMonth + " a month", yearlyNote: P0.year + " billed once a year. " + P0.save + "% less than monthly.",
    monthly: "Monthly", monthlyPrice: P0.month + " a month", monthlyNote: "Stop in any month.",
    best: "Best value",
    trial: "First 7 days free. Cancel any time; money back within 30 days. Payment is handled by Gumroad.",
    go: "Try 7 days free",
    haveH: "Have Plus or a file key?",
    haveP: "Paste the license key from your Gumroad email. If you are signed in, the key is saved to your account; on your other devices, just sign in.",
    key: "License key", act: "Activate", checking: "Checking…", fileOn: "The Schengen application file is unlocked in this browser.", fileGo: "Make your file",
    bad: "This key does not belong to a Plus membership. Copy it again from your Gumroad email.",
    gone: "This membership has ended or its payment failed.",
    net: "Could not reach Gumroad. Try again in a minute.",
    onH: "Plus is on for this device", onP: "Membership email: ", open: "Open", off: "Turn off on this device",
    sample: "Two pages from a sample file: the cover letter and the day-by-day itinerary. The person and details are made up.",
    faqH: "Questions",
    faq: [
      ["What happens after 7 days?", "When the trial ends, Gumroad charges the card you entered for the plan you picked, monthly or yearly. Cancel during the trial and you pay nothing."],
      ["How do I cancel?", "Use the manage membership link in your Gumroad email, at any time. Plus stays on until the end of the period you paid for."],
      ["Can I get my money back?", "Write to hello@travelnow.info within 30 days of your first payment and you get a refund."],
      ["Is this visa advice?", "No. These tools help you prepare documents and follow rule changes. They do not guarantee a visa; the consulate decides."],
      ["Where does my data go?", "Your trips stay in your browser and, if you sign in, in your account. Details are on the privacy page."]
    ]
  };

  var CSS = [
    "#plus-root{max-width:720px;margin:0 auto;padding:32px 0 56px}",
    "#plus-root h1{font-size:var(--fs-4xl,44px);margin:0 0 6px}",
    ".pl-lead{font-size:var(--fs-lg,20px);color:var(--ink-2);margin:0 0 26px}",
    ".pl-f{list-style:none;padding:0;margin:0 0 30px;display:grid;gap:14px}",
    ".pl-f li{display:grid;grid-template-columns:24px 1fr;gap:12px}",
    ".pl-f b{display:block;font-size:var(--fs-md,17px)}.pl-f span{color:var(--ink-2)}",
    ".pl-plans{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 12px}",
    ".pl-plan{border:1px solid var(--rule-strong);border-radius:12px;padding:16px 18px;position:relative}",
    ".pl-plan.is-best{border:2px solid var(--accent);padding:15px 17px}",
    ".pl-plan h2{font-size:var(--fs-sm,14px);margin:0 0 6px;color:var(--ink-3);font-weight:600}",
    ".pl-plan .pl-p{font-size:var(--fs-xl,24px);font-weight:700;margin:0 0 4px}",
    ".pl-plan p{margin:0;color:var(--ink-2);font-size:var(--fs-sm,14px)}",
    ".pl-best{position:absolute;top:-11px;right:14px;background:var(--accent);color:#fff;font-size:12px;font-weight:600;padding:2px 8px;border-radius:6px}",
    ".pl-trial{color:var(--ink-2);margin:0 0 14px}",
    ".pl-go{display:inline-block;background:var(--accent);color:#fff;text-decoration:none;font-weight:600;font-size:var(--fs-md,17px);padding:13px 26px;border-radius:10px}",
    ".pl-have{margin-top:40px;padding-top:24px;border-top:1px solid var(--rule)}",
    ".pl-have h2{font-size:var(--fs-xl,24px);margin:0 0 6px}",
    ".pl-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}",
    ".pl-row input{flex:1 1 280px;padding:10px 12px;border:1px solid var(--rule-strong);border-radius:8px;font:inherit;text-transform:uppercase}",
    ".pl-row button,.pl-btn{padding:10px 18px;border-radius:8px;border:1px solid var(--accent);background:var(--paper-raised);color:var(--accent);font-weight:600;cursor:pointer}",
    ".pl-sample{margin:24px 0 8px}.pl-sample img{display:block;width:100%;height:auto;border-radius:8px}.pl-sample figcaption{margin-top:6px;font-size:var(--fs-sm,14px);color:var(--ink-3,#5b6672)}",
    ".pl-faq{margin-top:40px}.pl-faq h3{font-size:var(--fs-md,17px);margin:18px 0 4px}.pl-faq p{margin:0;color:var(--ink-2,#3a434d)}",
    ".pl-msg{margin-top:10px;font-size:var(--fs-sm,14px)}.pl-msg.is-risk{color:var(--vr)}",
    ".pl-on a{font-weight:600}",
    "@media (max-width:560px){.pl-plans{grid-template-columns:1fr}#plus-root h1{font-size:var(--fs-3xl,36px)}}"
  ].join("");

  var CHECK = '<svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="var(--accent)"/><path d="M5.5 10.3l3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function render() {
    var root = document.getElementById("plus-root"), P = window.atlasPlus;
    if (!root) return;
    if (!document.getElementById("pl-css")) { var st = document.createElement("style"); st.id = "pl-css"; st.textContent = CSS; document.head.appendChild(st); }
    var feats = '<ul class="pl-f">' + T.f.map(function (x) {
      return "<li>" + CHECK + "<div><b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span></div></li>";
    }).join("") + "</ul>";
    if (P.active()) {
      var s = P.status() || {};
      root.innerHTML = "<h1>" + esc(T.h1) + "</h1>" +
        '<div class="pl-on"><h2>' + esc(T.onH) + "</h2>" + (s.email ? "<p>" + esc(T.onP + s.email) + "</p>" : "") +
        '<ul class="pl-f">' + T.f.map(function (x) {
          return "<li>" + CHECK + '<div><b><a href="' + x[2] + '">' + esc(x[0]) + "</a></b><span>" + esc(x[1]) + "</span></div></li>";
        }).join("") + "</ul>" +
        '<button type="button" class="pl-btn" id="pl-off">' + esc(T.off) + "</button></div>";
      document.getElementById("pl-off").onclick = function () { P.deactivate(); render(); };
      return;
    }
    root.innerHTML = "<h1>" + esc(T.h1) + "</h1>" + '<p class="pl-lead">' + esc(T.lead) + "</p>" + feats +
      '<figure class="pl-sample"><img src="/assets/plus-sample.jpg" width="1192" height="566" loading="lazy" alt="' + esc(T.sample) + '"><figcaption>' + esc(T.sample) + "</figcaption></figure>" +
      '<div class="pl-plans">' +
        '<div class="pl-plan is-best"><span class="pl-best">' + esc(T.best) + "</span><h2>" + esc(T.yearly) + '</h2><p class="pl-p">' + esc(T.yearlyPrice) + "</p><p>" + esc(T.yearlyNote) + "</p></div>" +
        '<div class="pl-plan"><h2>' + esc(T.monthly) + '</h2><p class="pl-p">' + esc(T.monthlyPrice) + "</p><p>" + esc(T.monthlyNote) + "</p></div>" +
      "</div>" +
      '<p class="pl-trial">' + esc(T.trial) + "</p>" +
      '<a class="pl-go" id="pl-go" href="' + esc(P.checkoutUrl) + '" data-gumroad-overlay-checkout="true">' + esc(T.go) + "</a>" +
      '<section class="pl-have"><h2>' + esc(T.haveH) + "</h2><p>" + esc(T.haveP) + "</p>" +
        '<div class="pl-row"><input id="pl-key" autocomplete="off" spellcheck="false" placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX" aria-label="' + esc(T.key) + '">' +
        '<button type="button" id="pl-act">' + esc(T.act) + '</button></div><p class="pl-msg" id="pl-msg" role="status"></p></section>' +
      '<section class="pl-faq"><h2>' + esc(T.faqH) + "</h2>" + T.faq.map(function (x) {
        return "<h3>" + esc(x[0]) + "</h3><p>" + esc(x[1]).replace("/tr/schengen-dosyasi/", '<a href="/tr/schengen-dosyasi/">travelnow.info/tr/schengen-dosyasi</a>') + "</p>";
      }).join("") + "</section>";
    P.loadCheckout();
    document.getElementById("pl-go").onclick = function () { try { if (window.gtag) window.gtag("event", "plus_click", { page_path: location.pathname }); } catch (e) {} };
    var key = document.getElementById("pl-key"), msg = document.getElementById("pl-msg"), btn = document.getElementById("pl-act");
    var fromUrl = (location.search.match(/[?&]key=([^&]+)/) || [])[1];
    if (fromUrl) key.value = decodeURIComponent(fromUrl);
    function go() {
      if (!key.value.trim()) return;
      btn.disabled = true; msg.className = "pl-msg"; msg.textContent = T.checking;
      P.activate(key.value).then(function (r) {
        btn.disabled = false;
        if (r.ok && r.kind === "file") {
          try { if (window.gtag) window.gtag("event", "file_activated"); } catch (e) {}
          msg.className = "pl-msg"; msg.innerHTML = esc(T.fileOn) + ' <a href="/tr/schengen-dosyasi/olustur/">' + esc(T.fileGo) + "</a>"; return;
        }
        if (r.ok) { try { if (window.gtag) window.gtag("event", "plus_activated"); } catch (e) {} render(); return; }
        msg.className = "pl-msg is-risk"; msg.textContent = r.found ? T.gone : T.bad;
      }).catch(function () { btn.disabled = false; msg.className = "pl-msg is-risk"; msg.textContent = T.net; });
    }
    btn.onclick = go;
    key.onkeydown = function (e) { if (e.key === "Enter") go(); };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
