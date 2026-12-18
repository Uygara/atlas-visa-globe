#!/usr/bin/env node
// Tests for backend/tr-mfa-parse.js (Turkish MFA list → status per Turkish passport type) and the
// condition rule in fetch-variants.js. Sentences are the ministry's own wording (read 18 Dec 2026).
//   node backend/test-tr-mfa.js
"use strict";
const { parseTrMfa } = require("./tr-mfa-parse.js");
const NAMES = { IE: "İrlanda", CY: "Kıbrıs", DE: "Almanya", NL: "Hollanda", TW: "Tayvan", AM: "Ermenistan", UZ: "Özbekistan", BG: "Bulgaristan", NA: "Namibya" };
const PAGE = `Vatandaşlarımızın Seyahat Edecekleri Ülke Bakımından Vize Yükümlülükleri:
Almanya Federal Cumhuriyeti: Umuma Mahsus Pasaport hamilleri vizeye tabidir.
Hususi, Hizmet ve Diplomatik Pasaport hamilleri ise 180 gün içinde 90 günü aşmamak kaydıyla, anılan ülkeye yapacakları seyahatlerinde vizeden muaftır.
İrlanda: Umuma mahsus, hizmet ve hususî pasaport hamilleri vizeye tabidir. Diplomatik pasaport hamilleri her 180 günde 90 gün süreyle vizeden muaftır. Bakan heyetine dahil olarak resmî ziyarette bulunan hizmet ve hususî pasaport hamilleri vizeden muaftır.
Kıbrıs Rum Kesimi (GKRY): Umuma Mahsus Pasaport hamilleri vizeye tabidir. Vatandaşlarımız vizelerini Güney Kıbrıs’ın Atina Büyükelçiliğinden temin edebilirler. Diplomatik, Hizmet ve Hususi Pasaport hamilleri vizeye tabidir.
Hollanda: Umuma Mahsus Pasaport hamilleri vizeye tabidir. Diplomatik, Hizmet ve Hususi Pasaport hamilleri ise 180 gün içinde 90 günü aşmamak kaydıyla, anılan ülkeye yapacakları seyahatlerinde vizeden muaftır. Hususi ve umuma mahsus pasaport hamili Türk vatandaşları Hollanda havalimanlarından transit olarak Schengen bölgesi dışına yapacakları transit geçişlerde transit vizeye tabidir. Hollanda Antilleri (Curacao,St. Maarten, Bonaire, St. Eustatius ve Saba): Umuma Mahsus Pasaport hamilleri vizeye tabidir. Hizmet Pasaportu hamilleri vizeye tabidir. Diplomatik ve Hususi Pasaport hamilleri vizeden muaftır.
Tayvan: Umuma mahsus, hizmet, hususî ve diplomatik pasaportlar vizeye tabidir. Diplomatik ve hizmet pasaportu hamili vatandaşlarımızın basılı (kağıt) vize almaları gerekmektedir. Umuma mahsus ve hususî pasaport hamili vatandaşlarımızın 30 güne kadar ikamet süreli tek girişli vizelerini e-vize olarak (ücretsiz) almaları mümkündür.
Ermenistan: Umuma mahsus pasaport hamilleri vizeye tabidir. Diplomatik, hususî ve hizmet pasaportu hamilleri vizeye tabidir. Diplomatik, hususî ve hizmet pasaportu hamili vatandaşlarımız 1 Ocak 2026 tarihi itibariyle 21 gün ikamet süreli elektronik vizeyle Ermenistan’a seyahat edebilmektedirler.
Özbekistan: Umuma Mahsus Pasaport Hamilleri 30 gün süreyle vizeden muaftır. Hususi ve Hizmet Pasaportu Hamilleri 30 gün süreyle vizeden muaftır. Diplomatik Pasaport hamilleri vizeden muaftır. ''3 günden fazla bir süre için Özbekistan’da kalacak yabancıların kayıt yaptırmaları gerekir.
Bulgaristan: Umuma Mahsus Pasaport hamilleri vizeye tabidir.
Hususi pasaport hamilleri ülkeye ilk giriş tarihinden itibaren 180 gün içerisinde 90 gün süreyle vizeden muaftır. Diplomatik pasaport ile Hizmet pasaportu hamilleri ise anılan ülkeye yapacakları 30 güne kadar ikamet süreli seyahatlerinde vizeden muaftır.
Namibya: Umuma mahsus pasaport ve hususi pasaport hamili vatandaşlarımız vizeye tabidir. Diplomatik pasaport ve hizmet pasaportu hamili vatandaşlarımız her 180 günde 90 güne kadar vizeden muaftır. Umuma mahsus ve hususî pasaport hamili vatandaşlarımız vizelerini Namibya’ya varışta veya elektronik olarak alabilmektedirler.
Açıklamalar: Bu liste bilgi amaçlıdır.`;

const { rows } = parseTrMfa(PAGE, NAMES);
const f = (x) => (x ? x.status + (x.days || "") : "-");
const want = {
  DE: "vr vf90 vf90 vf90",
  IE: "vr vf90 vr vr",        // the minister-delegation sentence must not make grey/green visa-free
  CY: "vr vr vr vr",
  NL: "vr vf90 vf90 vf90",    // the Caribbean Netherlands paragraph must not leak into the Netherlands
  TW: "ev30 vr vr ev30",
  AM: "vr ev21 ev21 ev21",
  UZ: "vf30 vf vf30 vf30",    // "3 günden fazla" is not a stay length
  BG: "vr vf30 vf30 vf90",
  NA: "voa vf90 vf90 voa",
};
let fails = 0;
for (const [iso, exp] of Object.entries(want)) {
  const got = rows[iso] ? ["O", "D", "H", "S"].map((t) => f(rows[iso][t])).join(" ") : "missing";
  const pass = got === exp;
  if (!pass) fails++;
  console.log(`${pass ? "ok  " : "FAIL"}  ${iso}: ${got}${pass ? "" : ` (want ${exp})`}`);
}

// fetch-variants.js: Ireland's service/special exemption only applies with a minister on an official visit.
try {
  const { catsFromText } = require("./fetch-variants.js");
  const c = [...catsFromText("Holders of diplomatic passports, as well as holders of official, service, special and public affairs passports travelling with a government minister on an official visit, ")].join("");
  const c2 = [...catsFromText("Holders of diplomatic, official or service passports of the following countries")].join("");
  const pass = c === "D" && c2 === "DS";
  if (!pass) fails++;
  console.log(`${pass ? "ok  " : "FAIL"}  fetch-variants condition clause: ${c} / ${c2}`);
} catch (e) { console.log("skip  fetch-variants condition clause (deps not installed: npm ci in backend)"); }

console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
