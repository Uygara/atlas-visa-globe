# travelnow.info: açık işler

> Güncelleme: 2026-12-28 · **Yalnızca açık işler.** Biten iş silinir; ne yapıldığı `STATE.md`'de. Öncelik: **P1**
> sıradaki, **P2** yakında, **P3** sonra. Kurallar ve oturum rutini `CLAUDE.md`'de. Mobil: `MOBILE-SETUP.md`.
> Oturum başında: `node tools/analytics-report.js` (GA4 + Search Console, ~40 satır).

## ▶ Yeni oturumda buradan başla

0000. **Kaynak çelişkileri kuyruğu (18 Aralık):** 93 güçlü çelişki + Dışişleri listesinin sitenin vizesiz dediği 4 ülke
   (DO GM GQ SR; FM ve VC 18 Aralık'ta hedef ülkenin resmî sayfasıyla kapandı). TR→SR ve VU→MW 22 Aralık'ta kapandı (#110). Açık kalanlar:
   TR→DO/GM/GQ (resmî liste okunamadı), CH→LA (Laos göçmenlik sitesinde Chrome ile de liste yok: "Exemption visa" başlığının altı boş). Malawi: BJ/HT için site e-Vize diyor, Malawi Yüksek Komiserliği "kapıda vize veya temsilcilikte";
   hangisi doğru, kontrol et. Seychelles sayfası (ics.gov.sc) 18 Aralık'ta kumar spam'i gösterdi: izleyici artık bunu okunamadı sayıyor. Kural takibi issue'su her gün en eski 10'unu listeliyor; her triage o 10'u resmî kaynaktan okuyup
   ya override ekler ya `data/conflict-reviews.json`'a "ours-right" yazar (`docs/RULE-WATCH.md`). Resmî kaynak daha sıkıysa
   harita zaten sıkı cevabı gösteriyor. Hedef: Ocak başında güçlü çelişki sayısı 0. Sayı `tools/audit-data.js` çıktısında.
0001. **Sayfa kullanımı verisi (2 Ocak 2027):** her sayfada hangi bölüme kaç saniye bakıldığı, ne tıklandığı ve nereden gelindiği
   çerezsiz kaydediliyor (`assets/page-stats.js`). Rapor: `node tools/behaviour-report.js --days 28` ya da `behaviour-report` taslak
   sürümü. **16 Ocak'ta ilk değerlendirme:** 100+ görüntülemeli sayfa türlerinde en çok terk edilen ve en az ulaşılan bölümleri düzelt,
   önceki değeri not et, iki hafta sonra karşılaştır.
000. **Trafik planı (`docs/TRAFFIC-PLAN.md`):** her pazartesi "Ölçüm" tablosuna bir satır ekle. Veri:
   `gh api repos/Uygara/atlas-visa-globe/releases --jq '.[]|select(.name=="search-report").body'` (haftalık tık/gösterim +
   dizine girme örneklemi) ve daily-report. Karar 1 4 Aralık'ta erken alındı (1. parti %90 dizinde): 2. parti (PK BD EG GH KE VN)
   yayında, toplam 1.827 çift sayfası. 3. parti (CN ID TR US GB) ancak 2. parti örneklemi %40+ dizindeyse ve çift sayfaları
   Google'dan tık almaya başladıysa (en erken 5 Ocak). Gelir açığı ve tarihler: proje hafızası `revenue-gap`.
00. **Kural takibi (30 Kasım'da genişledi):** GitHub'da açık `rule-change` issue varsa önce onu `docs/RULE-WATCH.md`'ye göre
   işle; "Signed agreements in the news" bölümü önce. Zamanlanmış triage günde üç kez (08:13/13:13/19:13) çalışıyor.
   Azerbaycan'ın Kolombiya, Dominik C., Antigua ve St Kitts anlaşmaları onaylandı ama yürürlükte değil: aşağıdaki "İzle" satırına bak.
   27 Aralık (#137): Yeşil Burun Adaları'nın iki resmî listesi (gov.cv) tümüyle işlendi; iki listede de olmayan ülkelerde
   (IN, TR, CM, RW, TW vb.) eski cevap duruyor. MU ve MH→UA vizesiz oldu, IN→UZ e-Vize olarak doğrulandı. AB, İngiltere, ABD, Kanada
   veya Brezilya oturum izni olanlar Yeşil Burun vizesinden muaf (Despacho 244/GMAI, III.3 b); oturum izni katmanına henüz eklenmedi.
   30 Aralık (#150): AZ, NR, IS→SZ vizesiz (Esvatini'nin Kuala Lumpur Yüksek Komiserliği listesi), TV→RS vizesiz, BS, GD, VA, ER→MN e-Vize,
   TW, TL→MO kapıda izin; UA→MN `vr` doğrulandı. Kuyrukta açık: TM→TN (Chrome bekliyor), XK→EC. PS→MN: Wikipedia
   e-Vize yazdı (bizdeki cevap da bu), ama Moğolistan göçmenlik listesinde (immigration.gov.mn/en/evisa-country-list) Filistin yok; yeni liste çıkınca bak.
   29 Aralık (#144): Togo 18 Mayıs 2026'dan beri bütün Afrikalılara vizesiz (hükümet sitesi), 36 pasaport düzeldi. RW→BW vizesiz; XK, PS, TW→JM
   kapıda vize. Kuyruktan RU→TG, RU→IR, TM→KZ kapandı (bizdeki cevap doğru). Açık: **TM→TN** (Tunus PDF'i taranmış görüntü, Chrome ile oku), **XK→EC** (Wikipedia e-Vize
   yazdı, bizde vizesiz; Ekvador resmî metni bulunamadı). Jamaika'nın Mart 2025 listesi HN ve ME için de 30 gün vizesizlik yazıyor
   (ME: ABD/Kanada/İngiltere/Schengen vizesi şartıyla), bizde `vr`: koşullarıyla birlikte işle.
   28 Aralık (#142): en eski 10 çiftten 6'sı resmî kaynakla kapandı. Açık kalan: **AG→BJ** (yürürlük metni yok).
   Brüksel Büyükelçiliği listesi NG→SZ'yi vizesiz sayıyor, bizde vr: Kuala Lumpur listesinde yok, ikinci kaynak bekliyor.
   26 Aralık (#132): kuyruktan 21 çelişki kapandı. Açık kalan: **AG→BJ** (anlaşma Eylül 2025'te imzalandı, yürürlükte olduğunu
   söyleyen resmî metin yok).
   25 Aralık (#129): **Laos** politika sayfası IQ, LB, SS ve SD için yalnız üç havalimanında (Vientiane, Luang Prabang, Pakse), otel rezervasyonuyla
   kapıda vize yazdı. Kaynak yalnız Timatic atfı, Laos'un resmî sitelerinde ülke listesi yok; veri değişmedi. Resmî liste okununca karar ver.
   19 Aralık: Doğu Libya hükümeti (Hammad, karar 178, Bingazi Benina havalimanı genelgesi, 25 Kasım) Türk vatandaşlarına vize
   muafiyeti getirdi; yalnız doğuyu kapsıyor, Dışişleri listesi hâlâ e-Vize diyor: TR→LY ev kalıyor. Kazakistan → Hong Kong/Makao
   14 günden 30 güne çıkacak (haber, tarih yok); HK/MO resmî listeleri izleniyor, değişince uygula.
   22 Aralık (#109): VU→MW düzeltildi, 5 çatışma kapandı. Açık kalanlar resmî kaynak okunamadığı için: TR→DO (DR Dışişleri
   ülke aracı), TR→GM, TR→GQ. LC→VE 23 Aralık'ta kapandı (#119). Mısır ↔ Irak hâlâ yürürlükte değil (arabi21, 20 Ara).
   22 Aralık (#109): **Suudi Arabistan → Sırbistan** umuma mahsus pasaport vizesiz (Suudi Dışişleri, 20 Aralık; Saudi Gazette,
   Sabq). Sırp Dışişleri sayfası (mfa.gov.rs/en/citizens/travel-serbia/visa-regime/saudijska-arabija) hâlâ "visa required",
   süre ve tarih yok: SA→RS ev kalıyor. Sırp sayfası ya da Službeni glasnik kararı değişince uygula. HK ↔ KZ 30 gün protokolü
   17 Aralık'ta imzalandı (The Standard), yürürlük tarihi yok. **Suriye** politika sayfası 19 Aralık'ta yeniden yazıldı
   (20 değişiklik); diff okunamadı, çapraz kontrol çelişki çıkarırsa bak.
   **1 Ocak 2027 (#158):** KW, SA, QA→AL `ev` oldu (Arnavutluk Bakanlar Kurulu 18 Aralık; SA ve QA turist muafiyeti 31 Aralık'ta bitti). Tarama
   değişikliği görünce changelog kayıtlarına zamanları ekle (tarihler `data/visa-overrides.js` yorumunda). Arnavutluk 2025 ve 2026'da 15 Nisan'da
   mevsimlik muafiyet verdi: mart ve nisanda kryeministria.al kararlarına bak. 47 Afrika pasaportu→CG `eta` oldu (yasa 23-2026); e-TA ücreti
   ve geçiş kuralları yayımlanınca notu güncelle, CM CF TD GQ GA CI için e-TA gerekip gerekmediğini doğrula. CN→UY ve IN→MY changelog'a girdi.
   AG→BJ kapandı (Antigua Bakanlar Kurulu: anlaşma yalnız diplomatik ve resmî pasaport). Kuyrukta TM→TN kaldı.
   **2 Ocak 2027 (#163):** JP, KR, NZ, PE→CN için **1 Nisan 2027**'de C-ETA zorunlu oluyor (Çin büyükelçilikleri, 31 Aralık). Cevap o gün
   kendiliğinden `eta` olur; mart sonunda tarihin değişmediğini, ücreti ve listeye eklenen ülkeleri kontrol et. TG→MA vizesiz oldu, kuyrukta
   yalnız TM→TN kaldı: Wikipedia "organize tur" listesini vizesiz saymış, Tunus PDF'inin Türkmenistan satırını Chrome ile oku.
   25 Aralık (#126): Tunus Dışişleri tablosu Chrome'da okundu (back.diplomatie.gov.tn/storage/files/P5nMb6XXgrCwfKkpTn1HGTz6gglY8yKxRzvDd2Fp.pdf).
   Tarihsiz, Haziran 2024'ten eski. Sitenin vizesiz dediği AZ, GE, IN, BJ için yalnız organize gruba (BJ için ayrıca eğitim ve tedaviye)
   muafiyet yazıyor, AM için vize istiyor; BZ için ters yönde vizesiz diyor. Daha yeni ikinci bir resmî kaynak bulununca bu altısını düzelt.
   24 Aralık (#122): AB, Gürcistan'ın diplomatik/hizmet/resmî pasaport
   askısını 24 ay uzatıyor (Komisyon); umuma mahsus pasaport etkilenmiyor.
   **ME→RU 30 Aralık'ta `vr` oldu** (#148). Tarama değişikliği görünce `data/changelog.js`
   kaydına zamanları ekle: effective 2026-12-30, announced 2026-10-30, leadAt 2026-12-29T23:33:04Z.
   Moğolistan 34 ülkenin 30 günlük muafiyetini 2028 sonuna uzattı (karar 498, VisasNews aktarıyor); bizdeki cevap değişmiyor, resmî metin
   (legalinfo.mn, lawId=17977881221482) açılamadı.
   30 Aralık (#152): **CU→MN `vr` oldu** (Moğol konsolosluk servisi: yalnız diplomatik ve resmî pasaport muaf). Tarama değişikliği görünce
   kaydı bir kural değişikliği değil, düzeltmedir. MN→CU vizesiz kalıyor; Wikipedia, Küba e-Vize sitesinin Moğollardan e-Vize istediğini
   yazıyor, o siteden doğrulanamadı.
   31 Aralık (#156): **PS→MN `vr` oldu** (Moğol göçmenlik listesi; düzeltmedir, kural değişikliği değil). Belarus'un 38 ülkelik vizesizliği
   2027'ye uzadı; LT ve LV 90, SK 30 güne düzeltildi. Çin 17 Aralık'ta Tunusluları Hainan'ın vizesiz listesine ekledi (81 ülke,
   en.nia.gov.cn/n147413/c243794/content.html): yalnız Hainan için, TN→CN `vr` kalıyor; site Hainan istisnasını hiçbir pasaportta göstermiyor.
   Tayland, Japonların 30 günlük iş seyahati muafiyetini 2027 sonuna uzattı (Resmî Gazete, 28 Aralık, metin okunamadı): JP→TH zaten vizesiz,
   ama TH notu "yalnızca turizm" diyor; gazete metni okununca Japonya için not ekle.
   22 Aralık (#117): Fas ↔ Ermenistan diplomatik ve özel pasaport anlaşması imzalandı (Armenpress), yürürlük tarihi yok. Vietnam'ın
   Khanh Hoa muafiyeti (karar 325/NQ-CP, 31 Aralık 2027'ye kadar) yalnız en az 2 kişilik Çinli tur gruplarına: CN→VN `ev` kalıyor.
   İlk günlerde çift haberleri gürültülü olursa `backend/pair-news.js` filtresini sıkılaştır. Gecikme: `node tools/latency-report.js`.
   Açık doğrulamalar (geriye dönük tarama, 30 Kasım): **Mısır ↔ Irak** vize kaldırma anlaşması (23 Kasım imza, yürürlük tarihi
   belirsiz; 1 Aralık: Mısır e-Vize portalı Irak'ı hâlâ e-Vize listesinde tutuyor, IQ→EG override `ev`; yürürlüğe girince kaldır); **Gana → Zambiya, Maldivler, Antigua ve Barbuda** vizesiz (Gana Dışişleri 8 Eylül duyurusu, "yürürlüğe girince"
   diyor, tarih yok; bizde GH→ZM ev, GH→AG ev, GH→MV voa); **Belarus ↔ Maldivler** (24 Eylül imza); **Sri Lanka ↔ Tayland**
   (22 Kasım imza, 30 gün); **Özbekistan ↔ Umman** (17-19 Kasım, 30 gün). Özbekistan'ın Hindistan muafiyeti (31 Ağustos) yalnızca
   geçerli ABD/İngiltere/Schengen vizesi olanlara: IN→UZ ev doğru, koşul notu eklenebilir. Resmî metinle doğrulanırsa uygula.
   **17 Ocak 2027: Arnavutluk, Kazakistan vatandaşlarına vizesizliği bitiriyor** (Qazinform, 1 Aralık; Arnavut resmî metni
   okunamadı). O gün Arnavut Dışişleri/Bakanlar Kurulu kararıyla doğrula, sonra KZ→AL `vr` override ve denetim satırı ekle.
   **1 Ocak 2027: Çad, tüm Afrika ülkesi vatandaşlarına vizeyi kaldırıyor** (Temmuz 2026 duyurusu, haber: APA, Financial Afrik;
   11 Aralık'ta resmî Çad kararnamesi okunamadı). O tarihte Çad hükümeti/Dışişleri metniyle doğrula, sonra Afrika→TD satırları.
   **Kongo → Güney Afrika (6 Aralık, #67):** Wikipedia CG'yi Güney Afrika e-Vize listesinden çıkardı (ETA'ya geçiş olabilir);
   DHA resmî listesi okunamadı, bizde CG→ZA `ev` duruyor. DHA ETA/e-Vize listesinden doğrula.
   **Uganda → BAE diplomatik/hizmet pasaportu vizesiz (10 Şubat 2026'dan beri, #86):** Uganda Dışişleri açıklaması (UBC, 18 Şubat).
   Diplomatik veri Wikipedia'dan geliyor ve override yolu yok; Wikipedia güncellenince kendiliğinden düzelir (P3).
   **Tayland turist giriş ücreti 450 THB (#98):** Bakanlar Kurulu 15 Aralık'ta taslağı onayladı; Resmî Gazete yayımından 180 gün
   sonra havadan girişte başlar (kara/deniz bir yıl sonra). Yayım tarihini ratchakitcha.soc.go.th'den doğrula; vize durumu değişmiyor, TH notuna eklenir.
   **Çapraz kontrol:** `node backend/cross-check.js --print 20`. Resmî sayfa çelişkileri ilk sırada (BZ→UZ, BJ/HT/VU→MW, PS→ZA).
   Resmî sayfa listesi büyütme: `data/official-pages.json`te `blocked` olmayan, çok ülke adı geçen sayfalara (AE, QA, OM, TW, IN,
   MY tablo biçiminde) `status/start/end` ekle; HK tablosu gibi satır satır olanlar için `DEST_ENTRY` deseni (visa-overrides).
   36 `blocked` sayfanın yeni adresini bul (404'ler taşınmış). Tarih ve kuralı: `docs/RULE-WATCH.md` "Cross-check".
00a. **Google tıklaması artmıyor (28 Aralık):** haftalık tık 59, 59, 53, 33 (son hafta 6 gün, Noel). Ocak hedefi 80. Pasaport
   sayfaları 28 Aralık'ta yeniden düzenlendi (liste üstte, her ülke bağlantılı, son değişiklikler sayfada); 25 Ocak'ta
   `/tr/passport/` (84 tık/28 gün) ve `/visa/` (69) ile karşılaştır.
0. **Gelir testi (27 Kasım – 27 Aralık, yeni özellik yok):** `docs/revenue-test.md`. Her oturumda
   `node tools/analytics-report.js` "revenue test" satırı ve `node tools/usage-report.js` iki bekleme listesi satırı (randevu alarmı TR, Travel Pass global).
   27 Aralık'ta tablodaki ölçütlere göre karar ver. Tradedoubler bağlantısı gelince `_redirects` ve `go/axa-schengen*/index.html`'i değiştir.
0a. **AdSense (1 Aralık'ta reddedildi, sebep yazmıyor):** 18 Aralık'ta yeniden gönderilecek (zamanlanmış kontrol var). O güne kadar
   özgün, kaynaklı içerik eklemeye devam: yeni rehberler ve `data/destination-notes.js`'e ülke notları (şu an GB CA AU KR TH CY IE).
   Sıradaki aday ülkeler en çok aranan hedefler; ABD ve İrlanda resmî siteleri bot doğrulaması gösteriyor, tarayıcıdan oku.
0b. **Özellik işleri `docs/ROADMAP.md`den** (Aşama 0 → 3). Sıradaki: **D10 doğruluk denetimi devamı** (ROADMAP): dijital göçebe vizelerinin kalan 4 programı (AL CY IS CV; rakamsız duruyor,
   tarayıcı panelinden oku), Kore'nin 22 ülkelik K-ETA muafiyeti dışında "vizesiz" görünen 24 pasaport (AE CH PT GR vb.; resmî kaynakla doğrula) ve Malezya SSS v11, Kore'nin güncel F-1-D sayfası, İspanya tutarı (2.442 € / 2.849 € çelişkisi);
   resmî başvuru bilgilerini (`data/official-sources.js`, şu an 18 kayıt + Schengen) sıradaki ülkelere genişlet (liste ROADMAP D10);
   yatırımla vatandaşlıkta "Source (report)" satırlarını resmî sayfayla doğrula (GD, PT, GR, TR, EG, JO, KH, NR); BAE, Güney Kore ve Çin listeleri, Nauru. Günlük denetim `node tools/audit-data.js`; sorun çıkarsa GitHub'da "data-audit" issue açılır.
   **Uzatıldı (#158):** K. Makedonya'nın ABD/İngiltere/Kanada vizesi kuralı 31 Aralık 2027'ye (mfa.gov.mk), İrlanda'nın İngiltere vizesi programı 31 Mart 2027'ye (S.I. 691/2026). D6 İpek'te. Bildirimler canlı (27 Kasım): `node tools/usage-report.js` ile push cihaz sayısını izle;
   ROADMAP R6'nın kalanı (rehberlerde "bildirim al"), A3 ölçümü (GA4 `share_answer`), R5 deneyimleri (`node tools/experiences-review.js`). iVisa canlı (19 Kasım): GA4'te
   `affiliate_click` olayını izle, 19 Aralık'ta tıklama ve sipariş sayısını yaz. 17 Aralık'ta `/visa/` sayfalarının etkisini ölç
   ("visa requirements" aramaları bota benziyor, onlarsız bak: raporun "without bot-like" satırı).
   Transit haritası (27 Kasım): Schengen ATV listeleri ülke bazında; Annex 7B yeni sürüm çıkınca (udiregelverk.no annex-07)
   `SCHENGEN_NATIONAL_ATV`'yi güncelle. Takip edilmeyen hub'lar (AU, NZ, MX, IE, KR…) gri; resmî kaynakla eklenebilir.
1. **Android test APK'sını telefonda dene**: GitHub → Actions → "Android build" → son çalışma → `travelnow-debug-apk`.
   Telefonda "bilinmeyen kaynaklardan yükleme"ye izin verip kur. Hata/izlenim varsa yaz, düzeltirim.
2. **Google Play hesabı** açıldıysa: yükleme anahtarını üretip imzalı AAB'yi CI'dan alırım, kapalı test kanalını kurarız.

## Senin yapacakların (hesap, ödeme, onay; benim yapamadıklarım)

- [ ] **P1 · 27 Aralık gelir testi kararı (süresi doldu)**: 28 Aralık'ta iki bekleme listesi de 0 kayıt, AXA tıklaması ölçülmedi, sayfa trafiği
      300 görüntülemenin altında. `docs/revenue-test.md` kuralı: trafik düşükse sonuç anlamsız, önce trafik sorunu.
      Öneri: testi bir ay uzat ya da bekleme listesi yerine Plus (Gumroad) testine odaklan. Karar sende.
- [ ] **P2 · Instagram kuyruğu onayı**: `social/queue/2026-12-21-week`, `2026-12-28-week` ve `2027-01-04-week` onay bekliyor
      (`post.json` içinde `"approved": true`).

- [ ] **P2 · Acente pilot talepleri**: /for-agencies/ yayında, ama acentelerin ödeyeceği zayıf (VisaHQ kutusu ücretsiz ve
      komisyon ödüyor). 40 acente görüşmesi yapılmayacak. Gelen talebe iki iş günü içinde dön: `node tools/usage-report.js`
      "Agency pilot requests", e-posta Firebase konsolu → Firestore → waitlist (product = agency).

- [ ] **P1 · Para testi (17 Aralık–17 Ocak)**: travelnow Plus canlı (Gumroad, TRY 99/599, EUR ve USD 4,99/29, 7 gün
      deneme) + tek seferlik Schengen dosyası 149 ₺ (uygar5.gumroad.com/l/schengen-dosyasi). Kendi pasaportunun bildirimleri
      ücretsiz; izlenen ülkeler Plus. Teklif penceresi ziyaretçi değer aldıktan sonra açılır. Günlük e-postada "Satış hunisi".
      **Uygar: reklam bütçesini söyle (~100-150 $).** 17 Ocak kararı: 3+ ücretli → büyüt, 0 → sat ya da hobi.
- [ ] **P1 · Travelpayouts onaylandı (4 Aralık)**: Uygar EKTA'ya "Connect" der, marker numarasını yazar; Claude EKTA
      bağlantılarını Schengen dışı ülke sayfalarına koyar.
- [ ] **P1 · Tradedoubler (AXA) yanıt yok (30 Kasım'dan beri)**: Uygar panelden AXA Schengen'e (285301) "Apply" der ve
      hatırlatma atar. Onay gelince `_redirects` ve `go/axa-schengen*/index.html`. Hukukçu sorusu (SEDDK) duruyor.
- [ ] **P2 · Bekleme listesi KVKK kontrolü**: `/tr/appointment-alert/` sayfasındaki aydınlatma metnini çerez onayı
      maddesindeki hukukçu kontrolüne ekle. Liste yurt dışında (Firebase, AB) tutulduğu için açık rıza alınıyor.
- [ ] **P3 · Google Ads (karar senin)**: hesap 646-445-2494 açık ama kampanya yok, ödeme yöntemi yok, para çıkmaz.
      Google'ın "300 $ kredi"si önce aynı tutarda harcama ister; bedava değil. Harcamak istersen plan hazır:
      `docs/ads/google-ads-plan.md` (anahtar kelimeler, reklam metni, günde 10 $). Bana "Google Ads'i kur" de.
- [ ] **P2 · E-posta adresleri herkese açık depoda (İpek ile birlikte, 2 dk)**: depo herkese açık ve her commit'te
      yazanın e-postası görünüyor. Senin GitHub'ında "Keep my email addresses private" zaten açık; kalan tek adım kendi
      bilgisayarında: `git config --global user.email "58884301+Uygara@users.noreply.github.com"`. İpek de aynısını yapmalı.
      Eski commit'lerdeki adres kalır. Depoyu gizliye almak da bir seçenek (Settings → General → Danger Zone);
      Cloudflare ve GitHub Actions çalışmaya devam eder, ama Actions ücretsiz dakikası ayda 2000'e iner.
- [ ] **P2 · Türkiye için çerez onayı**: Türkiye'den gelenlere artık yalnızca kişiselleştirilmemiş reklam gidiyor
      (04211e5e7), ama Google bunlarda da çerez kullanabiliyor. Tam çözüm bir onay penceresi; e-posta listesi
      açılmadan önce KVKK, VERBİS ve aydınlatma metnini bir hukukçuya bir kez kontrol ettir.

- [ ] **P2 · iVisa komisyon oranı (1 dk)**: ödeme bilgisi girildi (27 Kasım). ivisa.com/affiliates'ta oturum açıkken
      gerçek komisyon oranını bana yaz (herkese açık sayfa "en fazla %20", ilk tıklama, 365 gün çerez diyor). İsteğe bağlı:
      Assets → "Generate Custom Deep link" ile ABD, Schengen, İngiltere, Kanada, Hindistan e-vize bağlantıları; ülke sayfalarına koyarım.
- [ ] **P1 · E-posta bildirimleri için Resend (ücretsiz plan)**: resend.com → kayıt → Domains → travelnow.info ekle →
      verdiği DNS kayıtlarını Cloudflare → DNS'e gir → API Keys → Create (Sending access) → GitHub → Settings →
      Secrets → Actions → `RESEND_API_KEY`. Pasaport bazlı uyarılar (ROADMAP R1) bunu bekliyor.
- [ ] **P1 · Instagram'ı siteye bağla (15 dk, ücretsiz)**: böylece onayladığın gönderiler kendiliğinden paylaşılır.
      1) Instagram uygulaması → Ayarlar → Hesap türü → Profesyonel hesaba geç → "Creator" ya da "Business".
      2) developers.facebook.com → My Apps → Create app → "Other" → "Business" türü → ad: travelnow-publisher.
      3) Uygulamada Instagram ürününü ekle → "API setup with Instagram login" → "Generate access tokens" → "Add
         account" ile @travelnow.info'yu ekle (izinler: instagram_business_basic, instagram_business_content_publish,
         instagram_business_manage_comments) → "Generate token". Uygulamayı yayına almak ya da App Review gerekmez.
      4) Çıkan uzun anahtarı iki yere koy: GitHub → Settings → Secrets → Actions → `IG_TOKEN`, ve bilgisayarda
         `.secrets/instagram-token.txt`. Sonra bana "Instagram bağlandı" yaz; `node scripts/ig-publish.js --check`
         ile denerim. Şifre paylaşmana gerek yok.
- [ ] **P1 · Instagram gönderilerini onayla**: `social/queue/` (24, 26, 28 Kasım, 5, 7 ve 21 Aralık); `post.json` içinde "approved": true.
- [ ] **P2 · Sabah raporuna Cloudflare sayısı (1 dk, isteğe bağlı)**: GA4 çerez izni vermeyenleri saymıyor.
      github.com/Uygara/atlas-visa-globe/settings/secrets/actions → New repository secret → ad `CLOUDFLARE_ANALYTICS_TOKEN`,
      değer: proje klasöründeki `.secrets/cloudflare-token.txt` dosyasının içeriği. (GA4 `partner` boyutu 30 Kasım'da açıldı.)
- [ ] **P3 · GitHub'da 2 ve 3 numaralı issue'ları kapat (1 dk)**: 2 (Kanada, yeşil kart) d97298e58 ile karta eklendi; 3'teki göçebe vizesi
      uyarısı 3d0794b04 ile kalktı (evisa.gov.vn sertifika uyarısı sürebilir).
- [ ] **P3 · GA4'te hatalı özel boyut (10 sn)**: Özel tanımlar listesinde "passport destination via method platform"
      adlı, `campaign` parametresine bağlı bir boyut var (beş doğru boyut ayrıca kuruldu). Arşivlemek geri alınamadığı için
      bıraktım; satırdaki üç nokta → Archive. Zararı yok, yalnızca listede kafa karıştırır.
- [ ] **P2 · İkinci editör**: `docs/ONBOARDING.md` bölüm 1 (GitHub, GA, Search Console, Cloudflare davetleri).

- [ ] **P1 · Google Play Console hesabı (25 $)**: play.google.com/console, kişisel hesap, kimlik doğrulama. Yeni kişisel
      hesaplarda yayından önce **en az 12 test kullanıcısı 14 gün kesintisiz** kapalı testte olmalı: Android kullanan
      12 kişinin Gmail adresini topla. (Kuruluş hesabı bu şarttan muaf ama D-U-N-S numarası ister.)
- [ ] **P2 · AdMob mağaza bağlantısı (yayından sonra)**: AdMob → Apps → travelnow Android/iOS → Add store. Bağlanana kadar
      "Limited ad serving" görünür. Uygulamalar, Banner birimleri ve AB onay (GDPR) mesajı 27 Kasım'da kuruldu.
- [ ] **P2 · Canlıda Google ile giriş (1 dk)**: travelnow.info/account/ → "Continue with Google". Açılır pencere
      otomatik test edilemiyor.
- [ ] **P1 · AdSense (18 Aralık yeniden gönderim)**: hesap 14 Aralık civarında devre dışı kaldıysa AdSense'te "yeniden etkinleştir" de;
      site adresi `travelnow.info` (www değil) olmalı.
- [ ] **P2 · AdSense onaylanınca**: AdSense → Privacy & messaging → Avrupa (GDPR) mesajını aç. Gizlilik metni AB/BK/İsviçre
      için kişiselleştirilmiş reklamdan önce onay istendiğini söylüyor; bu açılmadan reklam o bölgede gösterilmemeli.
- [ ] **P3 · Apple Developer (99 $/yıl)**: Android'den sonra. Sonra Mac'te iOS derlemesi + Apple ile Giriş.

## Benim yapacaklarım

- [ ] **P3 · Birkaç Türkçe çeviri boşluğu**: hakkında sayfasının giriş paragrafı ve Schengen hesaplayıcıda iki cümle hiç
      çevrilmemiş (`node scripts/build-tr.js --todo`). `data/travel-advisories.js` resmi metin alıntısı; tireler orada kalır.
- [ ] **P1 · Reklam onayını geri alma düğmesi (mağazadan önce)**: AdMob GDPR mesajı yayında; AB kuralı kullanıcının onayı
      sonradan değiştirebilmesini istiyor. Uygulamada "Reklam gizliliği" bağlantısı → `AdMob.showPrivacyOptionsForm()` (yalnızca
      `privacyOptionsRequirementStatus` REQUIRED iken göster). iOS için AdMob'da IDFA açıklama mesajı da iOS derlemesiyle birlikte.
- [ ] **P1 · Play yükleme anahtarı + imzalı AAB**: Play hesabı açılınca. Anahtar `.secrets/`'ta kalır; sen 4 GitHub gizli
      anahtarı eklersin (`ANDROID_UPLOAD_*`), CI `travelnow-release-aab` üretir. Play App Signing açık olacak.
      Telefonla giriş Android'de çalışsın diye yükleme ve Play imza anahtarlarının SHA-1'ini Firebase → Proje ayarları →
      Android uygulamasına ekle (Phone sağlayıcısı 27 Kasım'da açıldı, SMS yalnızca 24 ülkeye izinli).
- [ ] **P2 · Mağaza ekran görüntüleri**: app/www'den headless Chrome ile, EN + TR, 6 adet (`store/play-listing.md` sonu).
- [ ] **P2 · Rehber yazıları**: Search Console'daki aramalar çoğunlukla "<ülke> passport visa free countries". Pasaport
      sayfaları bunu hedefliyor; ek olarak ESTA/eTA/UK ETA/ETIAS karşılaştırması (ücret ve tarih yazmadan) ve
      "e-Vize sahte siteleri" yazıları.
- [ ] **P2 · Uygulamada veri tazeliği**: veri pakette; mağaza güncellemesi olmadan yenilemek için veriyi JSON olarak indirme.
- [ ] **P3 · "beta" etiketini kaldırma kararı**: es/de/fr/ar ajan incelemesinden geçti ve sözlük tam; pasaport sayfalarının
      gövde metni hâlâ yalnızca EN/TR. İstersen etiketi kaldırırım.
- [ ] **P3 · Telefon formu**: gönderim sürerken diğer giriş formları da kilitleniyor (`run()` ortak `busy`).
- [ ] **P3 · Ekran okuyucu turu**, **Türkçe ikizler için CI denetimi** (`build-tr.js --check` Actions adımı).

- [ ] **P2 · Kütüphaneleri kendi sunucuna al**: d3, react, topojson `unpkg`'den, bayrak yazı tipi jsDelivr'den geliyor.
      Uygulama paketi bunları zaten yerel kopyalıyor (`app/build-www.js`); sitede de aynısı hız, kesintiye dayanıklılık
      ve ziyaretçi IP'sinin üçüncü tarafa gitmemesi için iyi olur. Babel/SRI kullanımına dikkat.
- [ ] **P2 · Trafik**: GA4'te 413 kullanıcı ama %10 etkileşim (ABD + Singapur doğrudan, büyük olasılıkla bot). Cloudflare'de bot hariç 350 ziyaret,
      241'i Türkiye. Gerçek kitle Türkiye: `/tr/visa/` sayfalarında "... vize istiyor mu" aramaları 7-9. sırada.
- [ ] **P3 · Uygulama cilası (cihazda test sonrası)**: dokunma alanı ≥44 px taraması, klavye açılınca alan örtülmesi,
      boş ekran metinleri (izleme listesi, planlanan gezi), hata ve çevrimdışı durumlar, hafif titreşim (haptics).

## Veri ve içerik

- [ ] **Çad (TD), açık kalanlar (#161)**: 43 Afrika pasaportu 1 Ocak 2027'de vizesiz oldu (kararname 2249, evisa.td listesi). KM, SZ, MU, ST, SC kararnamenin kapsamında ama evisa.td listesinde yok: liste değişince ekle. Çevrimiçi seyahat beyanının adresi ve AO, BI, CD, RW için kalış süresi yayımlanınca notu güncelle. AE evisa.td listesinde yok, BAE Dışişleri vizesiz diyor: `vf` kaldı. Tarama değişikliği görünce changelog zamanlarını ekle (tarihler `data/visa-overrides.js` yorumunda).
- [ ] **1 Oca 2027 · KKTC'ye kimlikle giriş**: T.C. kimlik kartının girişte en az 60 gün geçerliliği olmalı, yoksa pasaport gerekiyor (haberler KKTC Muhaceret Dairesi duyurusuna dayandırıyor; resmî metin okunamadı). Vize durumu değişmiyor. Resmî metin okununca TR→XN notuna ekle.
- [ ] **1 Tem 2027 · Kazakistan QazETA**: vizesiz 85 ülkenin vatandaşlarına ücretsiz elektronik izin zorunlu olacak (varıştan en az 72 saat önce, 180 gün geçerli; 30 Haziran'a kadar izinsiz gelen geri çevrilmiyor). 16 yaş altı, 65 yaş üstü ve başka gruplar muaf. Kaynak: Kazakistan Dışişleri, gov.kz/org/mfa/press/news/details/1341399 (2 Ara 2026) ve gov.kz/org/mfa-oslo/press/news/details/1324786. TR→KZ notunda var. O gün resmî ülke listesini oku, bu pasaportları KZ için `eta` yap (AEB vatandaşlarının durumunu ayrıca doğrula) + changelog + audit (#140).
- [ ] **İzle · Azerbaycan ↔ Kolombiya, Dominik C., Antigua, St Kitts (normal pasaport)**: Meclis 18 Aralık'ta onayladı, Cumhurbaşkanı Aliyev'in imzaladığı onay yasaları 25 Aralık 2026'da duyuruldu (Report, APA, Trend; #129). Hiçbiri yürürlük tarihi vermiyor; AZ Dışişleri vizesiz listesinde (24 Aralık) dört ülke de yok. Nota değişimi bekleniyor: Azertac ya da Dışişleri "yürürlükte" deyince iki yönü de `vf` yap (#90, #98). AZ↔BJ ve AZ↔BD yalnız diplomatik/hizmet pasaportu.
- [ ] **İzle · Gabon (PA, ST, MY, SG vizesiz?)**: Wikipedia 14 Ara'da ekledi; DGDI e-Vize muafiyet listesi (evisa.dgdi.ga/#/exemptions) buluttan okunamadı, Temmuz 2026 listesinde bu ülkeler yok. Chrome ile oku (#90).
- [ ] **İzle · UZ → OM 30 gün (şu an 14)**: anlaşma 17 Kas 2026 imzalandı (Özbek Dışişleri sözcüsü); yürürlük son nota değişiminden 30 gün sonra, tarih yok (gazeta.uz 19 Kas, spot.uz 15 Ara). ONA/UzA "yürürlükte" deyince override + changelog.
- [ ] **İzle · KZ ↔ HK, MO 30 gün (şu an 14)**: GOV.KZ ve Macau GCS 17 Ara 2026'da süre "uzatılacak" dedi, yürürlük tarihi yok (#100). HK Güvenlik Sekreteri Chris Tang protokolü 17 Ara'da imzaladı (The Standard), tarih yine yok (#109). Resmî metin tarih verince override + changelog.
- [ ] **İzle · Doğu Libya**: Hammad hükümetinin 178 sayılı kararı (25 Kas 2026) Türklere vize harcı muafiyeti; yalnız doğu bölgesi, resmi metin okunamadı. Ülke verisi değişmedi.

- [ ] **P2 · Vize ücreti verisi**: 80 çift; yüksek trafikli rotalar için genişlet.
- [ ] **P3 · Güvenlik haritası: ABD düzyazısı**: TR, IN gibi ülkelerde ABD paragrafları bölge notu gibi görünüyor.
- [ ] **P3 · Pasaport türleri: koşullu girişler** ("(biometric only)" satırları şu an dışarıda).
