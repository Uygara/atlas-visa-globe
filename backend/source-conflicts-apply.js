
// Applied in the browser and in every Node job that loads this file after visa-overrides.js.
(function () {
  const S = window.SOURCE_CONFLICTS;
  if (!S || !S.rows || !window.STATUS_OVERRIDES) return;
  const lang = window.ATLAS_LANG || (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) || "en";
  const tr = /^tr/.test(lang);
  const L = tr
    ? { vf: "vizesiz", idc: "kimlikle giriş", eta: "ETA", ev: "e-vize", voa: "varışta vize", vr: "vize gerekli" }
    : { vf: "visa-free", idc: "entry with an ID card", eta: "an ETA", ev: "an eVisa", voa: "visa on arrival", vr: "a visa" };
  const SRC = tr
    ? { gov: "hükümetin kendi sayfası", "wiki-dest": "Wikipedia'daki ülkenin vize politikası sayfası", "tr-mfa": "T.C. Dışişleri Bakanlığı listesi" }
    : { gov: "the government's own page", "wiki-dest": "the destination's visa-policy page on Wikipedia", "tr-mfa": "the Turkish Ministry of Foreign Affairs list" };
  for (const [p, m] of Object.entries(S.rows)) {
    const o = (window.STATUS_OVERRIDES[p] = window.STATUS_OVERRIDES[p] || {});
    for (const [d, c] of Object.entries(m)) {
      if (o[d]) continue;
      const note = tr
        ? `Kaynaklar çelişiyor: ${SRC[c.source]} "${L[c.status]}" diyor, öteki kaynak "${L[c.shown]}". Daha sıkı olanı gösteriyoruz; seyahatten önce ülkenin resmî sayfasından doğrula.`
        : `Sources disagree: ${SRC[c.source]} says ${L[c.status]}, the other source says ${L[c.shown]}. We show the stricter answer; confirm on the country's official page before you travel.`;
      o[d] = { status: c.status, days: null, note, conflict: true };
    }
  }
})();
