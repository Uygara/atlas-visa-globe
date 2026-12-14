// Hand-written notes for a destination page (/visa/<cc>/): what a visitor should know beyond the
// per-passport status table. Every sentence comes from the official pages in `sources`, read on the
// `checked` date; nothing is taken from aggregators or memory. Keep each note to 2-3 short paragraphs.
//
// Schema (keyed by destination ISO2):
//   en, tr:   arrays of paragraphs (HTML allowed: links only). Turkish uses "sen".
//   sources:  [{ name, url }]
//   checked:  ISO date the sources were read
//
// Rendered by scripts/generate-seo.js under the page lead. `node tools/audit-data.js` style age checks
// can read `checked`.

window.DESTINATION_NOTES = {
  GB: {
    en: [
      `Most visitors to the UK now need either a visa or an electronic travel authorisation (ETA). Visa-exempt nationalities, which include Europeans, Americans, Canadians and Australians, apply for an ETA on the UK ETA app or on GOV.UK. It costs GBP 20, a decision usually arrives by email within a day (at most 3 working days), and it lasts 2 years or until the passport expires. British and Irish citizens, and people with permission to live, work or study in the UK, do not need one. <a href="/guides/uk-eta/">Our UK ETA guide</a> covers the details.`,
      `Passports that need a visa usually apply for the Standard Visitor visa: GBP 135 for stays of up to 6 months, applied for online no earlier than 3 months before travel, followed by a fingerprint and photo appointment at a visa application centre. A decision usually comes within 3 weeks, and approved applicants get an eVisa instead of a sticker. Frequent visitors can ask for a 2, 5 or 10-year visa. See the <a href="/guides/uk-standard-visitor-visa/">Standard Visitor visa guide</a>.`,
    ],
    tr: [
      `Birleşik Krallık'a gelen ziyaretçilerin çoğu artık ya vize ya da elektronik seyahat izni (ETA) alıyor. Vizeden muaf uyruklar, yani Avrupalılar, Amerikalılar, Kanadalılar ve Avustralyalılar, ETA'ya UK ETA uygulamasından ya da GOV.UK üzerinden başvurur. Ücreti 20 GBP; karar genellikle bir gün içinde (en geç 3 iş günü) e-postayla gelir ve 2 yıl ya da pasaportun süresi bitene kadar geçerlidir. İngiliz ve İrlanda vatandaşlarının, Birleşik Krallık'ta yaşama, çalışma ya da okuma izni olanların ETA'ya ihtiyacı yoktur. Ayrıntılar <a href="/tr/guides/uk-eta/">UK ETA rehberimizde</a>.`,
      `Vize gereken pasaportlar genellikle Standart Ziyaretçi vizesine başvurur: 6 aya kadar kalış için 135 GBP. Başvuru yolculuktan en erken 3 ay önce internetten yapılır, ardından vize başvuru merkezinde parmak izi ve fotoğraf randevusuna gidilir. Karar genellikle 3 hafta içinde çıkar ve onaylananlara pasaporta yapıştırılan etiket yerine eVisa verilir. Sık gidenler 2, 5 ya da 10 yıllık vize isteyebilir. Bkz. <a href="/tr/guides/uk-standard-visitor-visa/">Standart Ziyaretçi vizesi rehberi</a>.`,
    ],
    sources: [
      { name: "GOV.UK, Get an electronic travel authorisation (ETA)", url: "https://www.gov.uk/eta" },
      { name: "GOV.UK, Apply for a Standard Visitor visa", url: "https://www.gov.uk/standard-visitor/apply-standard-visitor-visa" },
    ],
    checked: "2026-12-01",
  },
  CA: {
    en: [
      `Canada's eTA is only for air travel. Visa-exempt foreign nationals need one to fly to or transit through a Canadian airport, but not when they arrive by car, bus, train or boat. Some visa-required nationalities may use an eTA instead of a visa when flying, yet still need a visitor visa at a land or sea border. U.S. citizens and lawful permanent residents of the U.S. are exempt.`,
      `The eTA costs CAD 7, covers one person per application and lasts up to 5 years or until the passport expires. Most approvals arrive by email within minutes. Check the passport number in the approval email against your passport: Canada names a mistyped number as the common error, and it means applying again. More in our <a href="/guides/canada-eta/">Canada eTA guide</a>.`,
    ],
    tr: [
      `Kanada'nın eTA'sı yalnızca hava yolculuğu içindir. Vizeden muaf yabancılar Kanada'ya uçarken ya da bir Kanada havalimanından aktarma yaparken eTA alır; araba, otobüs, tren ya da gemiyle gelirken gerekmez. Vize gereken bazı uyruklar uçarken vize yerine eTA kullanabilir, ama kara ya da deniz sınırında yine ziyaretçi vizesi gerekir. ABD vatandaşları ve ABD'de daimi oturum sahipleri muaftır.`,
      `eTA 7 CAD tutar, her başvuru tek kişiyi kapsar ve 5 yıla kadar ya da pasaportun süresi bitene kadar geçerlidir. Onayların çoğu birkaç dakika içinde e-postayla gelir. Onay e-postasındaki pasaport numarasını pasaportunla karşılaştır: Kanada en sık hatanın yanlış yazılan numara olduğunu söylüyor ve bu durumda yeniden başvurmak gerekiyor. Ayrıntılar <a href="/tr/guides/canada-eta/">Kanada eTA rehberimizde</a>.`,
    ],
    sources: [
      { name: "Government of Canada, Find out about electronic travel authorization (eTA)", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/facts.html" },
    ],
    checked: "2026-12-01",
  },
  AU: {
    en: [
      `Eligible passports use the Electronic Travel Authority (subclass 601), applied for only through the Australian ETA app and only from outside Australia. There is no visa charge, just an AUD 20 service charge for the app. The result usually comes straight away, and the ETA allows any number of visits in 12 months, up to 3 months each time.`,
      `Passports that cannot use the ETA usually apply for the Visitor visa (subclass 600), tourist stream, from AUD 250. Australia may grant a stay of 3, 6 or 12 months, and you have to be outside Australia both when you apply and when the visa is decided. Australia advises not to book travel before the ETA is granted.`,
    ],
    tr: [
      `Uygun pasaportlar Elektronik Seyahat Yetkisi'ni (ETA, alt sınıf 601) kullanır. Başvuru yalnızca Australian ETA uygulamasıyla ve yalnızca Avustralya dışındayken yapılır. Vize ücreti yoktur, yalnızca uygulama için 20 AUD hizmet bedeli alınır. Sonuç genellikle hemen çıkar; ETA 12 ay içinde istediğin kadar girişe, her seferinde 3 aya kadar kalışa izin verir.`,
      `ETA kullanamayan pasaportlar genellikle Ziyaretçi vizesinin (alt sınıf 600) turist koluna başvurur; ücret 250 AUD'den başlar. Avustralya 3, 6 ya da 12 aylık kalış verebilir; hem başvururken hem de karar verilirken Avustralya dışında olman gerekir. Avustralya, ETA onaylanmadan yolculuk ayarlamamayı öneriyor.`,
    ],
    sources: [
      { name: "Australian Department of Home Affairs, Electronic Travel Authority (subclass 601)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601" },
    ],
    checked: "2026-12-01",
  },
  KR: {
    en: [
      `Visa-free visitors to South Korea need a K-ETA approval before they board the plane or ship; applying after boarding or after arrival can lead to refusal. The fee is KRW 10,000 plus a 3% online payment charge and is not refunded. Processing usually takes 72 hours, sometimes longer, and there is no express service.`,
      `Nationals of 22 countries and regions, including the United States, the United Kingdom, Japan and Australia, are temporarily exempt from the K-ETA until 31 December 2027.`,
      `A K-ETA is valid for 3 years (or until the passport expires) and can be used for many trips, but each stay is limited by the visa-free period for your nationality. Apply again if you get a new passport or if your criminal record or infectious disease information changes, and update the travel details on the K-ETA site if your plans change. Holders of an approved K-ETA do not fill in the arrival card. A K-ETA is not a visa: the immigration officer decides on entry.`,
    ],
    tr: [
      `Güney Kore'ye vizesiz giden ziyaretçilerin uçağa ya da gemiye binmeden önce K-ETA onayı alması gerekir; bindikten sonra ya da ülkeye vardıktan sonra yapılan başvuru reddedilebilir. Ücret 10.000 KRW ve %3 internet ödeme bedelidir, iade edilmez. Değerlendirme genellikle 72 saat sürer, bazen daha uzun; hızlandırılmış hizmet yoktur.`,
      `ABD, Birleşik Krallık, Japonya ve Avustralya'nın da aralarında olduğu 22 ülke ve bölgenin vatandaşları 31 Aralık 2027'ye kadar K-ETA'dan geçici olarak muaf.`,
      `K-ETA 3 yıl (ya da pasaportun süresi bitene kadar) geçerlidir ve birçok yolculukta kullanılabilir, ama her kalış uyruğuna uygulanan vizesiz süreyle sınırlıdır. Yeni pasaport alırsan ya da adli sicil veya bulaşıcı hastalık bilgilerin değişirse yeniden başvur; planın değişirse seyahat bilgilerini K-ETA sitesinden güncelle. Onaylı K-ETA sahipleri giriş kartı doldurmaz. K-ETA vize değildir: girişe göçmenlik memuru karar verir.`,
    ],
    sources: [
      { name: "Korea Ministry of Justice, K-ETA application guide", url: "https://www.k-eta.go.kr/portal/guide/viewetaapplication.do" },
      { name: "K-ETA, extension of the temporary exemption (23 November 2026)", url: "https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332884&locale=en&pageIndex=1&tmpltNm=notice" },
    ],
    checked: "2026-12-01",
  },
  TH: {
    en: [
      `Every passenger arriving in Thailand has to complete the Thailand Digital Arrival Card (TDAC) online, and foreigners have to submit it within the 3 days before their arrival date. The official TDAC site charges no fee, so a site asking for payment is not the official one.`,
      `Foreigners who stay longer than 90 days must report their address in writing to the nearest immigration office, and again every 90 days. Visas are applied for on the Thai e-Visa website, only from outside Thailand, and the fee is not refunded if the visa is refused.`,
    ],
    tr: [
      `Tayland'a gelen her yolcu Tayland Dijital Varış Kartı'nı (TDAC) internetten doldurmak zorundadır; yabancılar kartı varış tarihinden önceki 3 gün içinde göndermelidir. Resmî TDAC sitesi ücret almaz, yani ödeme isteyen bir site resmî site değildir.`,
      `90 günden uzun kalan yabancılar adreslerini en yakın göçmenlik bürosuna yazılı olarak bildirmek ve bunu her 90 günde bir yenilemek zorundadır. Vizeye Tayland e-Vize sitesinden, yalnızca Tayland dışındayken başvurulur; vize reddedilse de ücret iade edilmez.`,
    ],
    sources: [
      { name: "Thailand Immigration Bureau, Thailand Digital Arrival Card (TDAC)", url: "https://tdac.immigration.go.th/" },
      { name: "Thai e-Visa official website", url: "https://www.thaievisa.go.th/" },
    ],
    checked: "2026-12-01",
  },
  CY: {
    en: [
      `Cyprus is in the European Union but is not one of the 29 countries of the Schengen area, and it does not use the EU Entry/Exit System. Border officers in Cyprus still stamp passports by hand.`,
      `This matters for two things. The Schengen 90-in-180-day count that the EES keeps covers the 29 countries using the system, so it is kept separately from your days in Cyprus. And the table below shows Cyprus's own entry rules for each passport, which are not always the same as the Schengen ones. Read more about the system in our <a href="/guides/ees-entry-exit-system/">EES guide</a>.`,
    ],
    tr: [
      `Kıbrıs Cumhuriyeti Avrupa Birliği üyesidir ama Schengen bölgesinin 29 ülkesinden biri değildir ve AB Giriş/Çıkış Sistemi'ni (EES) kullanmaz. Kıbrıs'taki sınır görevlileri pasaportlara hâlâ elle damga basar.`,
      `Bu iki konuda önemlidir. EES'in tuttuğu Schengen 180 günde 90 gün sayımı sistemi kullanan 29 ülkeyi kapsar, yani Kıbrıs'ta geçirdiğin günler bu sayımın dışındadır. Aşağıdaki tablo da her pasaport için Kıbrıs'ın kendi giriş kurallarını gösterir; bunlar her zaman Schengen kurallarıyla aynı değildir. Sistemin ayrıntıları <a href="/tr/guides/ees-entry-exit-system/">EES rehberimizde</a>.`,
    ],
    sources: [
      { name: "Travel to Europe (EU), What is the EES", url: "https://travel-europe.europa.eu/ees/what-is-the-ees" },
    ],
    checked: "2026-12-01",
  },
  IE: {
    en: [
      `Ireland is in the European Union but is not one of the 29 countries of the Schengen area, and it does not use the EU Entry/Exit System. Passports are still stamped by hand at the Irish border, and a Schengen visa is a separate thing from Ireland's own entry rules shown in the table below.`,
      `Days spent in Ireland are not part of the Schengen 90-in-180-day count that the EES keeps for the 29 countries using it. Our <a href="/guides/ees-entry-exit-system/">EES guide</a> explains how that count works.`,
    ],
    tr: [
      `İrlanda Avrupa Birliği üyesidir ama Schengen bölgesinin 29 ülkesinden biri değildir ve AB Giriş/Çıkış Sistemi'ni (EES) kullanmaz. İrlanda sınırında pasaportlara hâlâ elle damga basılır; Schengen vizesi, aşağıdaki tabloda gösterilen İrlanda'nın kendi giriş kurallarından ayrı bir şeydir.`,
      `İrlanda'da geçirilen günler, EES'in sistemi kullanan 29 ülke için tuttuğu Schengen 180 günde 90 gün sayımına girmez. Bu sayımın nasıl işlediğini <a href="/tr/guides/ees-entry-exit-system/">EES rehberimiz</a> anlatıyor.`,
    ],
    sources: [
      { name: "Travel to Europe (EU), What is the EES", url: "https://travel-europe.europa.eu/ees/what-is-the-ees" },
    ],
    checked: "2026-12-01",
  },
};

window.destinationNotes = function (iso) {
  return (window.DESTINATION_NOTES && window.DESTINATION_NOTES[iso]) || null;
};
