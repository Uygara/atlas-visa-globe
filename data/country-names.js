// Localised country names, looked up by ISO2.
// Falls back to the English name in window.byIso2 if the language doesn't
// have a translation for that country.
//
// Turkish is fully covered (every country in countries.js). Spanish, German,
// French, Arabic cover the high-traffic set — the rest fall through to English,
// which is acceptable for tail countries the user is unlikely to pick.

(function () {
  const NAMES = {
    tr: {
      AF:"Afganistan", AL:"Arnavutluk", DZ:"Cezayir", AD:"Andorra", AO:"Angola",
      AG:"Antigua ve Barbuda", AR:"Arjantin", AM:"Ermenistan", AU:"Avustralya", AT:"Avusturya",
      AZ:"Azerbaycan", BS:"Bahamalar", BH:"Bahreyn", BD:"Bangladeş", BB:"Barbados",
      BY:"Belarus", BE:"Belçika", BZ:"Belize", BJ:"Benin", BT:"Bhutan",
      BO:"Bolivya", BA:"Bosna-Hersek", BW:"Botsvana", BR:"Brezilya", BN:"Brunei",
      BG:"Bulgaristan", BF:"Burkina Faso", BI:"Burundi", CV:"Cabo Verde", KH:"Kamboçya",
      CM:"Kamerun", CA:"Kanada", CF:"Orta Afrika Cumhuriyeti", TD:"Çad", CL:"Şili",
      CN:"Çin", CO:"Kolombiya", KM:"Komorlar", CG:"Kongo (Cumhuriyet)", CD:"Kongo (DRC)",
      CR:"Kosta Rika", CI:"Fildişi Sahili", HR:"Hırvatistan", CU:"Küba", CY:"Kıbrıs",
      CZ:"Çekya", DK:"Danimarka", DJ:"Cibuti", DM:"Dominika", DO:"Dominik Cumhuriyeti",
      EC:"Ekvador", EG:"Mısır", SV:"El Salvador", GQ:"Ekvator Ginesi", ER:"Eritre",
      EE:"Estonya", SZ:"Esvatini", ET:"Etiyopya", FJ:"Fiji", FI:"Finlandiya",
      FR:"Fransa", GA:"Gabon", GM:"Gambiya", GE:"Gürcistan", DE:"Almanya",
      GH:"Gana", GR:"Yunanistan", GD:"Grenada", GT:"Guatemala", GN:"Gine",
      GW:"Gine-Bissau", GY:"Guyana", HT:"Haiti", HN:"Honduras", HU:"Macaristan",
      IS:"İzlanda", IN:"Hindistan", ID:"Endonezya", IR:"İran", IQ:"Irak",
      IE:"İrlanda", IL:"İsrail", IT:"İtalya", JM:"Jamaika", JP:"Japonya",
      JO:"Ürdün", KZ:"Kazakistan", KE:"Kenya", KI:"Kiribati", KP:"Kuzey Kore",
      KR:"Güney Kore", KW:"Kuveyt", KG:"Kırgızistan", LA:"Laos", LV:"Letonya",
      LB:"Lübnan", LS:"Lesotho", LR:"Liberya", LY:"Libya", LI:"Lihtenştayn",
      LT:"Litvanya", LU:"Lüksemburg", MG:"Madagaskar", MW:"Malavi", MY:"Malezya",
      MV:"Maldivler", ML:"Mali", MT:"Malta", MH:"Marshall Adaları", MR:"Moritanya",
      MU:"Mauritius", MX:"Meksika", FM:"Mikronezya", MD:"Moldova", MC:"Monako",
      MN:"Moğolistan", ME:"Karadağ", MA:"Fas", MZ:"Mozambik", MM:"Myanmar",
      NA:"Namibya", NR:"Nauru", NP:"Nepal", NL:"Hollanda", NZ:"Yeni Zelanda",
      NI:"Nikaragua", NE:"Nijer", NG:"Nijerya", MK:"Kuzey Makedonya", NO:"Norveç",
      OM:"Umman", PK:"Pakistan", PW:"Palau", PS:"Filistin", PA:"Panama",
      PG:"Papua Yeni Gine", PY:"Paraguay", PE:"Peru", PH:"Filipinler", PL:"Polonya",
      PT:"Portekiz", QA:"Katar", RO:"Romanya", RU:"Rusya", RW:"Ruanda",
      KN:"Saint Kitts ve Nevis", LC:"Saint Lucia", VC:"Saint Vincent ve Grenadinler",
      WS:"Samoa", SM:"San Marino", ST:"São Tomé ve Príncipe", SA:"Suudi Arabistan",
      SN:"Senegal", RS:"Sırbistan", XK:"Kosova", XN:"Kuzey Kıbrıs", SC:"Seyşeller",
      SL:"Sierra Leone", SG:"Singapur", SK:"Slovakya", SI:"Slovenya", SB:"Solomon Adaları",
      SO:"Somali", ZA:"Güney Afrika", SS:"Güney Sudan", ES:"İspanya", LK:"Sri Lanka",
      SD:"Sudan", SR:"Surinam", SE:"İsveç", CH:"İsviçre", SY:"Suriye",
      TW:"Tayvan", TJ:"Tacikistan", TZ:"Tanzanya", TH:"Tayland", TL:"Doğu Timor",
      TG:"Togo", TO:"Tonga", TT:"Trinidad ve Tobago", TN:"Tunus", TR:"Türkiye",
      TM:"Türkmenistan", TV:"Tuvalu", UG:"Uganda", UA:"Ukrayna",
      AE:"Birleşik Arap Emirlikleri", GB:"Birleşik Krallık", US:"Amerika Birleşik Devletleri",
      UY:"Uruguay", UZ:"Özbekistan", VU:"Vanuatu", VA:"Vatikan", VE:"Venezuela",
      VN:"Vietnam", YE:"Yemen", ZM:"Zambiya", ZW:"Zimbabve",
      HK:"Hong Kong", MO:"Makao", EH:"Batı Sahra", TF:"Fransız Güney Toprakları",
      AQ:"Antarktika", GL:"Grönland", NC:"Yeni Kaledonya", PF:"Fransız Polinezyası",
      FK:"Falkland Adaları", PR:"Porto Riko",
    },
    es: {
      CI:"Costa de Marfil", AF:"Afganistán", AL:"Albania", DZ:"Argelia", AD:"Andorra", AO:"Angola",
      AG:"Antigua y Barbuda", AR:"Argentina", AM:"Armenia", AU:"Australia", AT:"Austria",
      AZ:"Azerbaiyán", BS:"Bahamas", BH:"Baréin", BD:"Bangladés", BY:"Bielorrusia",
      BE:"Bélgica", BO:"Bolivia", BA:"Bosnia y Herzegovina", BR:"Brasil", BG:"Bulgaria",
      KH:"Camboya", CM:"Camerún", CA:"Canadá", CL:"Chile", CN:"China",
      CO:"Colombia", CR:"Costa Rica", HR:"Croacia", CU:"Cuba", CY:"Chipre",
      CZ:"Chequia", DK:"Dinamarca", DO:"República Dominicana", EC:"Ecuador",
      EG:"Egipto", AE:"Emiratos Árabes Unidos", ES:"España", US:"Estados Unidos",
      EE:"Estonia", ET:"Etiopía", PH:"Filipinas", FI:"Finlandia", FR:"Francia",
      GE:"Georgia", DE:"Alemania", GR:"Grecia", GT:"Guatemala", HT:"Haití",
      HN:"Honduras", HU:"Hungría", IN:"India", ID:"Indonesia", IR:"Irán",
      IQ:"Irak", IE:"Irlanda", IS:"Islandia", IL:"Israel", IT:"Italia",
      JM:"Jamaica", JP:"Japón", JO:"Jordania", KZ:"Kazajistán", KE:"Kenia",
      KW:"Kuwait", LB:"Líbano", LY:"Libia", LT:"Lituania", LU:"Luxemburgo",
      MX:"México", MA:"Marruecos", MN:"Mongolia", MM:"Birmania", NL:"Países Bajos",
      NZ:"Nueva Zelanda", NO:"Noruega", PK:"Pakistán", PA:"Panamá", PY:"Paraguay",
      PE:"Perú", PL:"Polonia", PT:"Portugal", GB:"Reino Unido", CZ:"Chequia",
      RO:"Rumania", RU:"Rusia", SA:"Arabia Saudita", SN:"Senegal", RS:"Serbia",
      SG:"Singapur", SY:"Siria", LK:"Sri Lanka", ZA:"Sudáfrica", SD:"Sudán",
      SE:"Suecia", CH:"Suiza", TW:"Taiwán", TH:"Tailandia", TR:"Turquía",
      UA:"Ucrania", UY:"Uruguay", VE:"Venezuela", VN:"Vietnam", YE:"Yemen",
      KR:"Corea del Sur", KP:"Corea del Norte", MK:"Macedonia del Norte",
      ME:"Montenegro", AL:"Albania", BR:"Brasil", NG:"Nigeria", GH:"Ghana",
    },
    de: {
      AF:"Afghanistan", AL:"Albanien", DZ:"Algerien", AT:"Österreich", AU:"Australien",
      AZ:"Aserbaidschan", BE:"Belgien", BR:"Brasilien", BG:"Bulgarien", CA:"Kanada",
      CH:"Schweiz", CN:"China", CY:"Zypern", CZ:"Tschechien", DE:"Deutschland",
      DK:"Dänemark", EG:"Ägypten", ES:"Spanien", FI:"Finnland", FR:"Frankreich",
      GB:"Vereinigtes Königreich", GE:"Georgien", GR:"Griechenland", HR:"Kroatien",
      HU:"Ungarn", IE:"Irland", IN:"Indien", IR:"Iran", IS:"Island", IT:"Italien",
      JP:"Japan", JO:"Jordanien", KR:"Südkorea", KP:"Nordkorea", LU:"Luxemburg",
      MA:"Marokko", MX:"Mexiko", NL:"Niederlande", NO:"Norwegen", NZ:"Neuseeland",
      PL:"Polen", PT:"Portugal", RO:"Rumänien", RU:"Russland", SA:"Saudi-Arabien",
      SE:"Schweden", SG:"Singapur", SY:"Syrien", TH:"Thailand", TR:"Türkei",
      UA:"Ukraine", US:"Vereinigte Staaten", AE:"Vereinigte Arabische Emirate",
      VN:"Vietnam", ZA:"Südafrika", MK:"Nordmazedonien", BA:"Bosnien und Herzegowina",
      ME:"Montenegro", RS:"Serbien", XK:"Kosovo", BY:"Belarus", VA:"Vatikanstadt",
    },
    fr: {
      AF:"Afghanistan", AL:"Albanie", DZ:"Algérie", DE:"Allemagne", US:"États-Unis",
      AT:"Autriche", AU:"Australie", BE:"Belgique", BR:"Brésil", BG:"Bulgarie",
      CA:"Canada", CH:"Suisse", CN:"Chine", CY:"Chypre", CZ:"Tchéquie",
      DK:"Danemark", EG:"Égypte", ES:"Espagne", FI:"Finlande", FR:"France",
      GB:"Royaume-Uni", GR:"Grèce", HR:"Croatie", HU:"Hongrie", IE:"Irlande",
      IN:"Inde", IR:"Iran", IS:"Islande", IT:"Italie", JP:"Japon",
      KR:"Corée du Sud", KP:"Corée du Nord", LU:"Luxembourg", MA:"Maroc",
      MX:"Mexique", NL:"Pays-Bas", NO:"Norvège", NZ:"Nouvelle-Zélande",
      PL:"Pologne", PT:"Portugal", RO:"Roumanie", RU:"Russie", SA:"Arabie saoudite",
      SE:"Suède", SG:"Singapour", SY:"Syrie", TH:"Thaïlande", TR:"Turquie",
      UA:"Ukraine", AE:"Émirats arabes unis", VN:"Vietnam", ZA:"Afrique du Sud",
      BA:"Bosnie-Herzégovine", ME:"Monténégro", RS:"Serbie", MK:"Macédoine du Nord",
      VA:"Vatican", VE:"Venezuela", KW:"Koweït", QA:"Qatar", IQ:"Irak",
      JO:"Jordanie", LB:"Liban", LY:"Libye", ML:"Mali", NE:"Niger",
      NG:"Nigéria", SN:"Sénégal", TN:"Tunisie",
    },
    ar: {
      AF:"أفغانستان", AL:"ألبانيا", DZ:"الجزائر", DE:"ألمانيا", US:"الولايات المتحدة",
      AT:"النمسا", AU:"أستراليا", BE:"بلجيكا", BR:"البرازيل", BG:"بلغاريا",
      CA:"كندا", CH:"سويسرا", CN:"الصين", CY:"قبرص", CZ:"التشيك",
      DK:"الدنمارك", EG:"مصر", ES:"إسبانيا", FI:"فنلندا", FR:"فرنسا",
      GB:"المملكة المتحدة", GR:"اليونان", HR:"كرواتيا", HU:"المجر", IE:"أيرلندا",
      IN:"الهند", IR:"إيران", IS:"آيسلندا", IT:"إيطاليا", JP:"اليابان",
      KR:"كوريا الجنوبية", KP:"كوريا الشمالية", LB:"لبنان", LY:"ليبيا",
      MA:"المغرب", MX:"المكسيك", NL:"هولندا", NO:"النرويج", NZ:"نيوزيلندا",
      PL:"بولندا", PT:"البرتغال", RO:"رومانيا", RU:"روسيا", SA:"السعودية",
      SE:"السويد", SG:"سنغافورة", SY:"سوريا", TH:"تايلاند", TR:"تركيا",
      UA:"أوكرانيا", AE:"الإمارات العربية المتحدة", VN:"فيتنام", ZA:"جنوب أفريقيا",
      YE:"اليمن", IQ:"العراق", JO:"الأردن", KW:"الكويت", QA:"قطر",
      OM:"عُمان", BH:"البحرين", PS:"فلسطين", SD:"السودان", SS:"جنوب السودان",
      LB:"لبنان", TN:"تونس", LY:"ليبيا", SO:"الصومال", DJ:"جيبوتي",
      MR:"موريتانيا", KM:"جزر القمر", VA:"الفاتيكان", BA:"البوسنة والهرسك",
      ME:"الجبل الأسود", RS:"صربيا", MK:"مقدونيا الشمالية", XK:"كوسوفو",
    },
  };

  // Look-up helper. iso2 → localised string; falls back to English `name` from
  // window.byIso2, then to the iso2 code itself.
  const displayNames = {};
  function regionName(lang, iso2) {
    try {
      if (!displayNames[lang]) displayNames[lang] = new Intl.DisplayNames([lang], { type: "region" });
      const v = displayNames[lang].of(iso2);
      return v && v !== iso2 ? v : null;
    } catch (e) { return null; }
  }

  window.countryName = function (iso2) {
    if (!iso2) return "";
    // Static pages don't load i18n.js; a Turkish twin (/tr/…) pins its language
    // on <html data-page-lang>.
    const lang = window.ATLAS_LANG || document.documentElement.getAttribute("data-page-lang") || "en";
    const dict = NAMES[lang];
    if (dict && dict[iso2]) return dict[iso2];
    // Tail countries the tables above don't cover: the browser's own CLDR names
    // (Intl.DisplayNames) beat falling back to English in an Arabic/German page.
    if (lang !== "en") {
      const v = regionName(lang, iso2);
      if (v) return v;
    }
    return (window.byIso2 && window.byIso2[iso2] && window.byIso2[iso2].name) || iso2;
  };

  // Search folding: case, accents and the Turkish dotted/dotless i all compare equal,
  // so "isp", "İsp" and "ısp" find "İspanya", and "cote" finds "Côte d'Ivoire".
  // ("İ".toLowerCase() is "i" + U+0307, which broke plain includes() matching.)
  window.searchFold = function (s) {
    return String(s || "").replace(/[İIı]/g, "i").toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").trim();
  };

  // Everyday names people type that are not the official short name.
  const SEARCH_ALIASES = {
    GB: ["UK", "England", "İngiltere", "Britain", "Scotland", "İskoçya", "Wales", "Galler"],
    US: ["USA", "ABD", "Amerika", "America", "United States of America"],
    AE: ["UAE", "BAE", "Dubai", "Abu Dhabi", "Emirates"],
    NL: ["Holland", "Hollanda"], CZ: ["Czech Republic", "Çek Cumhuriyeti"], KR: ["Korea", "Kore"],
    KP: ["Kuzey Kore"], CI: ["Ivory Coast"], TR: ["Turkey", "Türkiye"], MK: ["Macedonia", "Makedonya"],
    SZ: ["Swaziland", "Svaziland"], MM: ["Burma", "Birmanya"], CV: ["Cape Verde"], VA: ["Vatican", "Vatikan"],
    RU: ["Rusya"], CN: ["China", "Çin"], TW: ["Tayvan"], HK: ["Hong Kong"], PS: ["Palestine", "Filistin"],
  };

  // Score a country against a query: 0 = no match. Name start beats word start beats
  // anywhere; an exact ISO code ranks top. Matches the local name and the English name.
  window.countryMatchScore = function (q, iso2, englishName) {
    const f = window.searchFold(q);
    if (!f) return 1;
    let best = iso2 && f.length === 2 && f === String(iso2).toLowerCase() ? 3 : 0;
    // The name shown in the page's language wins ties over English names and aliases.
    [window.countryName(iso2), englishName].concat(SEARCH_ALIASES[iso2] || []).forEach((n, k) => {
      const s = window.searchFold(n), w = k === 0 ? 0.5 : 0;
      if (!s) return;
      if (s.startsWith(f)) best = Math.max(best, 4 + w);
      else if ((" " + s.replace(/[-'’()]/g, " ")).indexOf(" " + f) >= 0) best = Math.max(best, 3 + w);
      else if (s.indexOf(f) >= 0) best = Math.max(best, 2 + w);
    });
    return best;
  };

  // Filter + rank a list of {iso2, name} for a query; keeps list order on ties.
  window.searchCountries = function (list, q) {
    if (!window.searchFold(q)) return list.slice();
    return list.map((c, i) => ({ c, i, s: window.countryMatchScore(q, c.iso2, c.name) }))
      .filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.c);
  };
})();
