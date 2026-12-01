// Turkish <title> and meta descriptions for the pages scripts/build-tr.js turns
// into /tr/… twins. Each is a translation of the page's English title/description
// (the English stays the source of truth — when it changes, change the entry here).
// `h1` overrides the JSON-LD headline where the visible <h1> reads differently.
//
// Keep terminology aligned with data/static-i18n.js ("vizesiz skoru", "Altın
// Vize", "Vize Kestirmeleri", "e-Vize", "Varışta vize").

module.exports = {
  "/": {
    title: "Vizesiz ülkeler haritası: her pasaport için vize şartları · travelnow.info",
    description: "Pasaportunu seç, hangi ülkeye vizesiz, kapıda vizeyle ya da e-Vize ile gidebileceğini haritada hemen gör. 200'den fazla pasaport, her gün güncellenen veri; ücretsiz, üyelik gerekmez.",
    ogDescription: "Pasaportunla nereye vizesiz gidebilirsin? 200'den fazla pasaport, her gün güncellenen vize haritası. Ücretsiz.",
  },
  "/appointment-alert/": {
    title: "Schengen vize randevusu alarmı: bekleme listesi · travelnow.info",
    description: "Türkiye'deki vize merkezinde Schengen randevusu açıldığında haber veren alarmın bekleme listesine yazıl. Hizmet henüz yok; önce talebi ölçüyoruz.",
    ogDescription: "Vize merkezinde Schengen randevusu açıldığında haber al. Bekleme listesine yazıl.",
  },
  "/for-agencies/": {
    title: "Seyahat acenteleri için vize denetleyicisi: pilot · travelnow.info",
    description: "Acentenin sitesinde, kendi logonla çalışan vize denetleyicisi: 200 pasaport, her ülke, her gün güncel. Pilot için başvur.",
    ogDescription: "Acentenin markasıyla vize cevapları, her cevapta kaynak. Pilot için başvur.",
  },
  "/privacy/": {
    title: "Gizlilik politikası · travelnow.info",
    description: "travelnow.info ve uygulamasının hangi kişisel verileri, neden ve ne kadar süre işlediği; verilerine nasıl erişip silebileceğin.",
  },
  "/open-data/": {
    title: "Açık vize gereklilikleri veri seti (CSV ve JSON)",
    description: "200 pasaport ve 205 varış noktası için her gün yenilenen ücretsiz vize gereklilikleri veri seti. CSV ve JSON olarak CC BY-SA 4.0 lisansıyla indirilebilir.",
    ogDescription: "Her pasaport ve varış noktası çifti için vize gereklilikleri. Her gün yenilenir, CC BY-SA 4.0 lisansıyla serbestçe kullanılabilir.",
  },
  "/about/": {
    title: "travelnow.info hakkında",
    description: "travelnow.info, dünya genelinde 200'den fazla pasaportu kapsayan, her gün yenilenen ücretsiz bir vize gereklilikleri aracıdır.",
  },
  "/alerts/": {
    title: "Vize değişiklik uyarıları · travelnow.info",
    description: "İlgilendiğin ülkenin vize politikası değiştiğinde e-posta al. Bir ülke için ücretsiz, sınırsız takip ayda 2 $.",
    ogDescription: "İlgilendiğin ülkenin vize politikası değiştiğinde e-posta al.",
  },
  "/panel/": {
    title: "Seyahat panelin · travelnow.info",
    description: "En fazla üç pasaport seç, ilgilendiğin ülkeleri takip et; vize kurallarını ve son değişiklikleri yan yana gör. Ücretsiz, hesap gerektirmez.",
    ogDescription: "Pasaportların, takip ettiğin ülkeler, vize kuralları ve son değişiklikler tek yerde.",
  },
  "/citizenship-by-investment/": {
    title: "Yatırımla vatandaşlık 2026: tüm aktif programlar karşılaştırmalı · travelnow.info",
    description: "2026'da yürürlükte olan tüm yatırımla vatandaşlık ve altın vize programları: asgari yatırım, uygun yollar, süre, vizesiz skoru, aile kapsamı. Sıralanabilir, Kasım 2026'da gözden geçirildi.",
    ogTitle: "Yatırımla vatandaşlık 2026: tüm aktif programlar",
    ogDescription: "Asgari yatırım, uygun yollar, süre, vizesiz skoru, aile kapsamı. Tüm tablo tek yerde.",
  },
  "/contact/": {
    title: "travelnow.info ile iletişim",
    description: "travelnow.info ile iletişime geç: veri düzeltmeleri, geri bildirim ve iş birliği talepleri. Uygar Atalay tarafından yürütülüyor.",
    ogDescription: "Düzeltme, geri bildirim veya iş birliği için travelnow.info'nun yürütücüsüne ulaş.",
  },
  "/digital-nomad-visa/": {
    title: "Dijital göçebe vizeleri: 34 ülke karşılaştırması (2026) · travelnow.info",
    description: "34 ülkenin dijital göçebe vizesi: gelir şartı, harç, süre, vergi ve aile kuralları. Rakamlar resmî sayfalardan, kaynak bağlantısı her satırda.",
    ogTitle: "Dijital göçebe vizeleri: 34 ülke karşılaştırması (2026)",
    ogDescription: "Gelir şartları, harçlar, süre, vergi avantajları. Tüm tablo tek yerde.",
  },
  "/esta-rules/": {
    title: "ESTA diskalifiye kontrolü: Vize Muafiyeti Programı'ndan gerçekten yararlanabilir misin? · travelnow.info",
    description: "Ücretsiz ESTA uygunluk ve diskalifiye kontrolü. 2011 sonrası İran/Irak/Suriye/Libya/Sudan/Somali/Yemen/Küba/Kuzey Kore seyahatleri, çifte vatandaşlık, önceki tutuklamalar. VWP'ye uygun pasaport sahiplerini programın dışına iten tüm kurallar.",
    ogTitle: "ESTA diskalifiye kontrolü: Vize Muafiyeti Programı kuralları",
    ogDescription: "VWP'ye uygun olmak, gerçekten hak kazandığın anlamına gelmez. ESTA için ödeme yapmadan önce diskalifiye nedenlerini kontrol et.",
  },
  "/etias/": {
    title: "ETIAS: kimler için gerekecek, ne kadar tutacak, ne zaman başlayacak · travelnow.info",
    description: "ETIAS henüz uygulanmıyor ve AB bir başlangıç tarihi açıklamadı. Başladığında ücreti 20 €, geçerliliği 3 yıl olacak. Pasaportunun ETIAS'a ihtiyacı olacak mı, kontrol et.",
    ogTitle: "ETIAS: kim için gerekecek, ne zaman",
    ogDescription: "Henüz başlamadı, başlangıç tarihi açıklanmadı. Başladığında 20 €, 3 yıl geçerli. Pasaportunu kontrol et.",
    h1: "ETIAS: Avrupa'nın yeni seyahat otorizasyonu",
  },
  "/guides/": {
    title: "Seyahat ve vize rehberleri · travelnow.info",
    description: "Yolcuları en çok yanıltan kurallar için sade rehberler: vize türleri, Schengen 90/180 gün kuralı, ETIAS, transit vizeler ve altı aylık pasaport kuralı.",
    ogDescription: "Vizeler, Schengen günleri, ETIAS, transit vizeler ve pasaport geçerliliği için açık, pratik rehberler.",
  },
  "/guides/how-we-count/": {
    title: "Pasaportun vizesiz sayısı nasıl okunur (ve neyi sayıyoruz)",
    description: "travelnow.info'daki ana sayının neyi saydığı, e-Vizelerin neden ayrı gösterildiği, pasaportların nasıl sıralandığı ve sayılarımızın diğer sıralamalardan neden farklı olabileceği.",
    ogTitle: "Pasaportun vizesiz sayısı nasıl okunur",
    ogDescription: "Neyin sayıldığı, neyin sayılmadığı, pasaportların nasıl sıralandığı ve iki sıralamanın neden ikisinin de doğru olabileceği.",
  },
  "/guides/etias-2026-explained/": {
    title: "2026'da ETIAS: kimler için gerekli, ne kadar tutuyor, vizeden farkı ne",
    description: "AB'nin ETIAS seyahat izni için sade bir rehber: kimler için gerekli, kimler muaf, ne kadar tutuyor, ne kadar geçerli ve neden vize değil.",
    ogTitle: "2026'da ETIAS: kimler için gerekli ve vizeden farkı ne",
    ogDescription: "AB'nin yeni seyahat izni: kimi kapsıyor, ne kadar tutuyor ve ne olmadığı.",
  },
  "/guides/schengen-visa-application/": {
    title: "Schengen vizesine nasıl başvurulur: nereye, ne zaman, hangi belgeler, ne kadar",
    description: "Schengen vize başvurusu hangi konsolosluğa yapılır, 15 gün ve 6 ay kuralı, istenen belgeler, 90 euroluk ücret ve kararın ne kadar sürdüğü.",
    ogTitle: "Schengen vizesine nasıl başvurulur",
    ogDescription: "Hangi konsolosluk, ne zaman başvurulur, neler götürülür, ne kadar tutar ve ne kadar sürer.",
  },
  "/guides/schengen-visa-refused/": {
    title: "Schengen vizesi reddedildi: resmî ret gerekçeleri ve itiraz",
    description: "Konsoloslukların Schengen vizesini reddedebileceği gerekçeler, ret formunun söyledikleri, itiraz hakkın ve yeniden başvurmadan önce neyi değiştirmen gerektiği.",
    ogTitle: "Schengen vizesi reddi: gerekçeler ve itiraz",
    ogDescription: "Vize Kodu'ndaki gerekçeler, ret formu, itiraz hakkı ve yeni başvurunun nasıl hazırlanacağı.",
  },
  "/guides/ees-entry-exit-system/": {
    title: "AB Giriş/Çıkış Sistemi (EES): sınırda neler değişti",
    description: "EES neyi kaydeder, hangi 29 ülke kullanır, Kıbrıs ve İrlanda neden hâlâ damga basar, ilk geçişte ne olur ve 90 günü nasıl sayar.",
    ogTitle: "AB Giriş/Çıkış Sistemi (EES) açıklamalı",
    ogDescription: "Pasaport damgası yok: EES neyi kaydeder, kimleri kapsar ve ilk geçişte ne olur.",
  },
  "/guides/uk-eta/": {
    title: "İngiltere ETA: kimler için gerekli, ne kadar tutar, nasıl başvurulur",
    description: "Birleşik Krallık elektronik seyahat izni: 20 GBP ücret, kimlerin alması gerektiği, 2 yıllık geçerlilik, uygulama ya da internetten başvuru ve kararın süresi.",
    ogTitle: "İngiltere ETA: kimler için gerekli ve nasıl başvurulur",
    ogDescription: "20 GBP, 2 yıl geçerli, karar genellikle bir gün içinde: Birleşik Krallık'ın seyahat izni.",
  },
  "/guides/uk-standard-visitor-visa/": {
    title: "İngiltere Standart Ziyaretçi vizesi: ücretler, belgeler ve karar süresi",
    description: "Birleşik Krallık Standart Ziyaretçi vizesi neye izin verir, 135 GBP ücret ve uzun dönem seçenekleri, internet formunun soruları, biyometri randevusu ve genellikle 3 haftalık karar süresi.",
    ogTitle: "İngiltere Standart Ziyaretçi vizesi adım adım",
    ogDescription: "Neler yapılabilir, ne kadar tutar, neler gerekir ve karar ne kadar sürer.",
  },
  "/guides/canada-eta/": {
    title: "Kanada eTA: kimler için gerekli, ücret, geçerlilik ve pasaport numarası hatası",
    description: "Kanada'nın 7 CAD'lik elektronik seyahat izni: uçarken kimlerin alması gerektiği, kimlerin muaf olduğu, 5 yıllık geçerlilik, onay süresi ve uçağa binmeyi engelleyen hata.",
    ogTitle: "Kanada eTA sade anlatımla",
    ogDescription: "7 CAD, 5 yıla kadar geçerli, yalnızca uçarken gerekli: Kanada eTA'sı kimler için ve nasıl doğru alınır.",
  },
  "/guides/passport-validity-six-month-rule/": {
    title: "Altı aylık pasaport geçerlilik kuralı, açıklamalı",
    description: "Geçerli bir pasaport neden yine de girişin reddedilmesine yol açabilir: altı ay kuralı, nasıl hesaplanır, hangi ülkeler üç ay ya da sıfır uygular ve ne zaman yenilemek gerekir.",
    ogTitle: "Altı aylık pasaport geçerlilik kuralı",
    ogDescription: "Geçerli bir pasaport neden yine de reddedilebilir, kural nasıl hesaplanır ve üç ay ne zaman yeter.",
  },
  "/guides/schengen-90-180-rule/": {
    title: "Schengen 90/180 gün kuralı gerçekte nasıl işler (örneklerle)",
    description: "Schengen 90/180 kuralı çözümlü örneklerle: kayan 180 günlük pencere, günleri nasıl sayarsın, sık yapılan hatalar ve süre aşımı nasıl cezalandırılır.",
    ogTitle: "Schengen 90/180 gün kuralı gerçekte nasıl işler",
    ogDescription: "Kayan 180 günlük pencere çözümlü örneklerle ve “90 gün kal, 90 gün dışarıda ol” anlayışının neden yanlış olduğu.",
  },
  "/guides/transit-visa-guide/": {
    title: "Transit vizeler açıklandı: aktarma ne zaman evrak gerektirir",
    description: "Aktarma ne zaman transit vize gerektirir? Havaalanı içi (airside) ve dışı (landside) transit, yolcuları şaşırtan havaalanları ve bağlantını nasıl kontrol edeceğin, sade bir dille.",
    ogTitle: "Transit vizeler: aktarma ne zaman evrak gerektirir",
    ogDescription: "Airside ve landside farkı, yolcuları şaşırtan havaalanları ve bağlantının vize gerektirip gerektirmediğini anlama yolu.",
  },
  "/guides/visa-types-explained/": {
    title: "Vizesiz, e-Vize, varışta vize: aradaki fark gerçekte ne demek",
    description: "Beş giriş kategorisi sade bir dille: vizesiz, seyahat izni (ESTA/ETIAS), e-Vize, varışta vize ve vize gerekli. Ayrıca yolcuların geri çevrilmesine yol açan hatalar.",
    ogTitle: "Vizesiz, e-Vize, varışta vize: fark ne?",
    ogDescription: "Beş giriş kategorisi, her birinin gerçekte ne gerektirdiği ve yolcuların geri çevrilmesine yol açan hatalar.",
  },
  "/passport-validity/": {
    title: "Pasaport geçerlilik kontrolü: 6 ay kuralı, ülkeye göre · travelnow.info",
    description: "Pasaportun kabul edilecek mi? Varış ülkesine göre pasaport geçerlilik kuralları (Schengen'de 3 ay, Asya, Orta Doğu ve Afrika'nın çoğunda 6 ay). Pasaportunun bitiş tarihini gir, her ülke için net bir ✓ ya da ✗ gör.",
    ogTitle: "Pasaport geçerlilik kontrolü: ülkeye göre 6 ay kuralı",
    ogDescription: "Uçağa alınmama riskine karşı her ülkenin pasaport geçerlilik kuralını kontrol et ve pasaportunun uygun olup olmadığını gör.",
  },
  "/schengen-calculator/": {
    title: "Schengen 90/180 hesaplayıcı: ücretsiz, anında · travelnow.info",
    description: "Ücretsiz Schengen kısa kalış hesaplayıcı. Geçmiş seyahatlerini ekle, son 180 günde 90 günün kaçını kullandığını tam olarak gör ve kuralın içinde kalacak şekilde gelecek seyahatleri planla.",
    ogTitle: "Schengen 90/180 hesaplayıcı",
    ogDescription: "Schengen kısa kalış günlerini takip et, kuralı çiğnemeden gelecek seyahatleri planla.",
  },
  "/visa-checklist/tr-schengen/": {
    title: "Türk vatandaşları için Schengen vize kontrol listesi (2026) · travelnow.info",
    description: "2026'da Türk pasaportu sahipleri için eksiksiz Schengen Tip C turist vizesi belge listesi. Sigorta, mali belgeler, çalışma yazıları, biyometrik randevu, her kalem resmî kaynaklarıyla.",
    ogTitle: "Schengen vize kontrol listesi: Türk vatandaşları 2026",
    ogDescription: "Türkiye'den Schengen turist vizesi için gereken tüm belgeler; çalışan, serbest çalışan, öğrenci, emekli ve reşit olmayanlar için koşullu kurallarla.",
  },
  "/visa-shortcuts/": {
    title: "Vize kısayolları: elindeki vizelerle daha kolay vize yolları · travelnow.info",
    description: "ABD, Birleşik Krallık, İrlanda veya Schengen vizesi taşımak, normalde tam vize gerektirecek ülkelere vizesiz ya da e-Vize ile girişe çoğu zaman imkân verir. Her kısayolun pasaporta göre gezilebilir dizini.",
    ogTitle: "Vize kısayolları: elindeki vizelerle daha kolay giriş",
    ogDescription: "Hindistan pasaportu + ABD vizesi = Türkiye e-Vizesi. Çin pasaportu + Schengen vizesi = Meksika vizesiz. Her kısayol, pasaporta göre.",
  },
};
