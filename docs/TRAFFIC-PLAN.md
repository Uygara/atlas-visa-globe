# Trafik planı: 100x hedefi (başlangıç 2026-12-01)

Bu belge ölçülebilir bir plan. Her iş bir sayıyla ölçülür; sayı tutmazsa iş durur. Haftalık kontrol: Claude her
pazartesi aşağıdaki "Ölçüm" tablosunu doldurur (veri: `search-report` ve `daily-report` taslak sürümleri).

## Başlangıç (ölçülen, 1 Aralık 2026)

| Ölçü | Değer | Kaynak |
|---|---|---|
| Cloudflare ziyaret / gün | 50 (7 gün ort.), dün 80 | daily-report |
| GA4 kullanıcı / gün | 60 (7 gün ort.), geri dönen %0-7 | daily-report |
| Google tıklama / hafta | 10-24 (Eylül-Kasım), son hafta 40 | search-report, 120 gün |
| Google gösterim / hafta | 22.661 (son hafta) | search-report |
| Gösterimlerin "<ülke> visa requirements" payı | %65 (35.821 / 54.843), 0 tık | search-report |
| Masaüstü / mobil | 57.102 gösterim 68 tık / 10.092 gösterim 173 tık | search-report |
| Ortak tıklaması (iVisa, AXA) | 22 Kasım'dan beri 0 | daily-report |

"Visa requirements" gösterimleri büyük olasılıkla gerçek insan değil: 4,5. sırada bile 0 tık, ağırlık masaüstü ve
ABD, "helsinki/budapest/marrakech visa requirements" gibi şehir adlı kalıplar. Bu yüzden hedefleri **gösterimle değil
tıklamayla ve Cloudflare ziyaretiyle** ölçüyoruz.

## 100x ne demek, ne zaman olur (dürüst tahmin)

100x = Cloudflare'de günde yaklaşık 5.000 ziyaret. Bu, sayfa sayısı ve geri bağlantı ile büyüyen bir sitede
**3 ayda olmaz**. Tahminim (ölçüm değil):

- 3 ay (Mart 2027): günde 150-300 ziyaret (3-6x), ancak ülke çifti sayfaları dizine girerse.
- 12 ay (Aralık 2027): günde 1.000-3.000 (20-60x), dizine girme oranı %50'nin üstünde kalır ve site geri bağlantı alırsa.
- 100x için ayrıca kendiliğinden gelen geri bağlantı (gazete, forum, Reddit) gerekir; bunu yazılım tek başına garanti edemez.

Neden: yeni sitelerde Google önce az sayfayı dizine alır, güven arttıkça açar. Bizim sorunumuz içerik değil
otorite (pasaport sorgularında 37-50. sıra, Schengen hesaplayıcıda 50-58).

## Etkili kaldıraçlar (sıralı)

1. **Ülke çifti sayfaları** `/visa/<hedef>/<pasaport>/` ("Georgia visa for Indian citizens"). Bu alanda aramaların
   çoğu bu kalıpta ve verimiz zaten her çifti biliyor. Kalite kuralları: kaynaklar çelişiyorsa sayfa yok; "giriş yasak"
   için sayfa yok; her sayfada kaç kaynağın uyuştuğu, ücret (yalnız doğrulanmış), resmî başvuru bağlantısı, transit,
   pasaport geçerliliği, son değişiklik tarihi. **Partiler halinde**: 1. parti Hindistan, Filipinler, Nijerya
   (vizeye en çok takılan, İngilizce arayan büyük nüfuslar).
2. **Dizine girme ölçümü** (URL Inspection API, günde örneklem). Parti büyütme kararı bu sayıya bağlı.
3. **Bing / IndexNow** (canlı). Bing; ChatGPT arama, Copilot ve DuckDuckGo'yu besliyor. Yeni sayfalar günlük gönderiliyor.
4. **Kural değişikliği hızı** (canlı, rule-watch). Aylık değişiklik raporları ve RSS taze içerik sağlıyor.
5. **Gömülebilir kutu ve açık veri** (canlı: `/embed/`, Kaggle). Kendiliğinden geri bağlantı getiren tek yazılım yolu.

## İşe yaramayacaklar (yapmıyoruz)

- "Visa requirements" başlıklarıyla oynamak: gösterimler bot gibi, kazanılacak tık yok.
- 40.000 çift sayfayı bir kerede yayınlamak: otoritesiz sitede Google çoğunu dizine almaz, AdSense'in "düşük değer"
  değerlendirmesini de kötüleştirir.
- Dizin siteleri ve toplu katalog kayıtları: çoğu nofollow, etkisi ölçülemeyecek kadar küçük.
- MCP eklentisi, özel GPT: yapay zekâ asistanları siteye arama dizini üzerinden ulaşıyor; önce dizin.
- Otomatik sosyal medya hacmi ve forum paylaşımı: insan emeği ister (kısıt), otomatik hali spam sayılır.

## Haftalık hedefler

| Hafta | İş | Ölçü ve eşik |
|---|---|---|
| 1-7 Ara | GSC raporu günlük ve okunur (bitti). 1. parti çift sayfaları yayında, sitemap ve IndexNow'da. | Sayfalar canlı, IndexNow 200 |
| 8-14 Ara | Dizine girme örneklemi çalışıyor. | Günlük oran raporda |
| 15-21 Ara | 17 Aralık ölçümü (/visa/ sayfaları). Çift sayfalarında ilk gösterimler. | Çift sayfası gösterimi > 0 |
| 22-28 Ara | **Karar 1:** 1. parti dizine girme oranı %40 ve üstüyse 2. parti (Pakistan, Bangladeş, Mısır, Gana, Kenya, Vietnam). Altındaysa parti durur, sayfa kalitesi gözden geçirilir. **4 Aralık'ta erken alındı:** örneklemde %90 (36/40), 2. parti yayında. | Oran %40 |
| Ocak | 3. parti (Çin, Endonezya, Türkiye İngilizce, ABD, Birleşik Krallık) aynı kurala bağlı. | Google tık / hafta ≥ 80 |
| Şubat sonu | **Karar 2:** Google tıklaması haftada 150'yi geçmediyse çift sayfası genişlemesi durur. | Tık / hafta ≥ 150 |

## Ölçüm (her pazartesi doldurulur)

| Hafta başı | CF ziyaret/gün | Google tık/hafta | Çift sayfası tık | Dizine girme oranı | Not |
|---|---|---|---|---|---|
| 2026-11-23 | 50 | 40 | - | - | başlangıç |
| 2026-11-30 | 60 | 14 (2 gün) | - | %90 (36/40) | 4 Ara: Karar 1 erken, 2. parti (PK BD EG GH KE VN, +1.221 sayfa) |
| 2026-11-30 (tam hafta) | - | 59 | 10 | - | |
| 2026-12-07 | - | 59 | 23 | - | |
| 2026-12-14 | 50 | 53 | 9 | - | |
| 2026-12-21 | 67 | 33 (6 gün) | 7 | %78 (31/40) | Artış durdu, Noel haftası. 3. parti şartı (dizinde %40+) tutuyor, tık artışı tutmuyor; karar 5 Ocak |
