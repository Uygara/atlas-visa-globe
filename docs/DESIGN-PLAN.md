# Tasarım planı: travelnow'a kendine ait bir yüz

> 2026-12-12 · Sahip: Uygar (karar), İpek (ikinci göz), Claude (keşif, maket, uygulama).
> Durum: **öneri**. 27 Aralık gelir testi bitmeden canlıya hiçbir şey çıkmaz (aşağıda neden).

## 1. Teşhis: sorun süs değil, kimlik yokluğu

Bugünkü ekran görüntüleri (ana sayfa, /guides/, /passport/, 1440 px):

- **Ana sayfa ilk açılışta gri bir küre.** Pasaport seçilmeden hiçbir ülke boyanmıyor; sağ panel boş. Ziyaretçi
  sitenin ne yaptığını görmeden önce bir seçim yapmak zorunda. En büyük "şablon" hissi buradan geliyor.
- **Rehberler ve pasaport dizini sıradan blog/tablo.** Serif başlık + gri paragraf + ince çizgili liste. Herhangi bir
  Next.js şablonuyla yer değiştirse kimse fark etmez.
- **Logo** kutu içinde "PK" ve serif "travelnow.info". Akılda kalan bir işaret yok.

Asıl neden geçmişte: **Round 19 (19 Kasım, "no AI look")** sitenin bize özgü olan her şeyini kaldırdı: MRZ satırları,
guilloche, damgalar, üç dilli pasaport etiketi, numaralı başlıklar. Sonra "Mürdüm ve Kıyı" (redesign G) renk değiştirdi.
Kalan şey: sıcak gri kâğıt, serif başlık, soluk tek vurgu rengi, 8 px köşe, hap butonlar. Bu kombinasyon 2025-26'nın
**en yaygın yapay zekâ varsayılanı** (Claude'un kendi arayüzü de neredeyse bu). Yani "AI gibi duruyor" şikâyetine verilen
cevap siteyi tam olarak AI ortalamasına götürdü.

Doğru teşhis: o süsler AI gibi durmuyordu çünkü süstüler; **hiçbir şey anlatmadıkları** için AI gibi duruyordu.
Çözüm süsü geri getirmek değil, **veri taşıyan tek bir imza öğe** bulmak.

**Yapmayacağımız şey:** sekizinci bir palet/font değişimi. Renk ve font kimlik değildir; 7 tur bunu gösterdi.

## 2. Bize ait olan ne?

Başka hiçbir vize sitesinin elinde aynı anda olmayanlar:
1. 200 pasaport × 199 ülke, **her gün yenilenen** ve tarihli kaynaklı veri (357 güncelleme şu an).
2. Konu nesnesi: **pasaport ve giriş damgası**. Herkesin elinde tuttuğu, fiziksel, tanıdık bir obje.
3. Küre: ürünün kendisi. Tasarım küreden başlamalı, küre arka plan olmamalı.

## 3. Yön önerisi (benim tavsiyem: B)

| | Yön | Artı | Risk |
|---|---|---|---|
| A | Havalimanı tabelası (split-flap, kalkış panosu) | Hemen "seyahat" der | Her seyahat sitesi bunu yapıyor; klişe. **Önermiyorum.** |
| B | **Damga sistemi:** her vize durumu bir damga *şekli* (vizesiz yuvarlak, e-Vize dikdörtgen, varışta vize altıgen, vize gerekli çift çerçeve, yasak çarpı). Renk + şekil. | Veri taşır; renk körü için de çalışır; küre lejantından OG kartına, uygulama simgesine kadar tek imza; kopyalanması zor | Kitsch olabilir. Kural: damga **yalnızca bir durumu gösterirken** çizilir, süs olarak asla. |
| C | Kartografya dili (tarama dokusu, gerçek harita tipografisi, projeksiyon ızgarası) | Küreye çok uygun, ciddi | Daha az tanınır; tek başına "bize özgü" demeye yetmeyebilir |

Öneri: **B imza, C destek.** Damga şekilleri her yerde aynı; harita ve sayfalar kartografik bir disiplinle (tarama ile
"veri yok", ince ızgara, ülke adlarında harita tipografisi) sakin kalır. Durum renkleri (`--vf`, `--vr`...) değişmez,
yalnızca şekil eklenir.

Buna bağlı iki somut değişiklik:
- **İlk açılış boyalı gelir.** Tarayıcı dili/ülkesinden tahmini pasaportla küre ilk saniyede renkli açılır, panelde
  "Türk pasaportuyla N ülkeye vizesiz..." (N veriden) gibi gerçek bir cümle durur; değiştirmek tek tık. (Cloudflare ülke başlığı kullanılırsa
  `/privacy/` + TR ikizi aynı committe güncellenir.)
- **Pasaport dizini sıralamadan çok sayıya dönüşür:** her satırda o pasaportun damga dağılımı (küçük şerit), "155 countries"
  tekrarı yerine.

## 4. Claude ile ikili çalışma süreci

Claude tek başına bırakılırsa ortalama tasarım üretir; şu ana kadar olan buydu. Zevk girdisi sizden gelmeli.

1. **Referans panosu (Uygar + İpek, ~30 dk).** Sevdiğiniz 5-10 şey: site, pasaport sayfası, bilet, harita, dergi
   sayfası. Vize sitesi olmasın. Bir de nefret ettiğiniz 3 site. `docs/design-refs/` klasörüne ekran görüntüsü + bir
   cümle "neyi seviyorum". Bu adım atlanırsa sonuç yine ortalama olur.
2. **Üç maket (Claude).** Panodan çıkan 3 farklı yön, her biri ana sayfa ilk ekranı + bir pasaport sayfası + bir OG
   kartı olarak statik HTML; yan yana ekran görüntüsü, mobil dahil. Canlı koda dokunmadan, `scratch/design/` altında.
3. **Seçim (Uygar karar verir, İpek itiraz eder).** Bir yön seçilir ya da ikisinden parça alınır. Kriter: "Logoyu
   kapatınca bu sitenin bizim olduğu anlaşılıyor mu?"
4. **Kurallara dökme (Claude).** `tokens.css`'e damga bileşenleri, `docs/DESIGN.md` kısa kural sayfası, ve Round 19'da
   fikri yazılan **`tools/lint-design.js`** (yasak desenleri ve "süs olarak damga" kullanımını yakalar). Böylece iki editör
   + haftalık autopilot sapmaz.
5. **Sırayla yayın.** (a) ana sayfa ilk ekranı ve lejant, (b) pasaport sayfaları + OG kartları (`scripts/og-cards.js`),
   (c) dizin ve rehberler, (d) uygulama simgesi ve mağaza görselleri. Her adım ayrı commit, ayrı ölçüm.
6. **Ölçüm, zevk değil.** Ana sayfada GA4 etkileşim oranı ve ilk pasaport seçimine kadar geçen süre, öncesi/sonrası
   (`tools/analytics-report.js`'e bir satır). Paylaşım (`share_answer`) artıyor mu.

## 5. Zamanlama ve riskler

- **Gelir testi 27 Aralık'a kadar sürüyor.** Ortada büyük bir görsel değişiklik testin sonucunu bozar (değişen şey
  reklam mı tasarım mı, ayırt edilemez). Adım 1-3 şimdi, adım 5 en erken 28 Aralık.
- **AdSense yeniden başvurusu 18 Aralık.** O tarihte düzen değiştirmeyin.
- 400 üretilmiş sayfa + TR ikizleri: her değişiklik yeniden üretim sırasından geçer (`CLAUDE.md`). Damga bileşeni
  `scripts/partials.js` ve `generate-seo.js` içinde tek yerden gelmeli.
- Erişilebilirlik: şekil eklemek kontrastı bozmaz, tersine renk körü kullanıcıya yardım eder. Kontrast oranları korunur.
