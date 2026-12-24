// Visa news feed — auto-merged by backend/fetch-news.js.
// Only entries with VERIFIABLE specific sources survive:
//   • wiki:*  — scraped Wikipedia 'Visa policy of <country>' edit summaries
//   • fco:*   — UK Foreign Travel Advice Atom feed (gov.uk official)
//   • manual:* — hand-curated; the merge step rejects any manual whose
//                sourceUrl is just a domain homepage (no specific path).

window.VISA_NEWS = [
  {"id":"fco:6ad024fb4b", "date":"2026-12-24", "source":"fco", "sourceUrl":"https://www.gov.uk/foreign-travel-advice/kenya", "title":"Kenya", "summary":"New information about Ebola screening (‘Entry requirements’  and 'Health' pages).", "affects":{"passports":[], "destinations":["KE"]}, "severity":"neutral"},
  {"id":"fco:438126baed", "date":"2026-12-22", "source":"fco", "sourceUrl":"https://www.gov.uk/foreign-travel-advice/thailand", "title":"Thailand", "summary":"Updated information about taking vapes into Thailand (See ‘Taking cigarettes or vapes into Thailand’ on ‘Entry requirements’ page)", "affects":{"passports":[], "destinations":["TH"]}, "severity":"neutral"},
  {"id":"wiki:57bdbb47e2", "date":"2026-11-29", "source":"wiki", "sourceUrl":"https://en.wikipedia.org/wiki/Visa_policy_of_Turkey", "title":"Turkey: Türkiye suspends visa exemption for Montenegrin citizens", "summary":"", "affects":{"passports":[], "destinations":["TR"]}, "severity":"warning"},
  {"id":"wiki:3f7b2d7beb", "date":"2026-11-22", "source":"wiki", "sourceUrl":"https://en.wikipedia.org/wiki/Visa_policy_of_the_Schengen_Area", "title":"the Schengen Area: Cyprus and Poland added to exceptions to the exemption list", "summary":"", "affects":{"passports":[], "destinations":["PL"]}, "severity":"positive"},
  {"id":"wiki:257750a90c", "date":"2026-11-01", "source":"wiki", "sourceUrl":"https://en.wikipedia.org/wiki/Visa_policy_of_Russia", "title":"Russia: Russia and India have decided not to continue working on an agreement on visa-free travel for tourist groups. ", "summary":"Russia and India have decided not to continue working on an agreement on visa-free travel for tourist groups. https://news.cgtn.com/news/2026-10-31/news-1RGzH9mBkm4/p.html", "affects":{"passports":[], "destinations":["RU"]}, "severity":"positive"},
  {"id":"wiki:2468dec698", "date":"2026-11-01", "source":"wiki", "sourceUrl":"https://en.wikipedia.org/wiki/Visa_policy_of_Russia", "title":"Russia: Montenegro. visa free for all passports utill 30 December 2026 https://montenegro.mid.ru/ru/novosti/press-cent", "summary":"Montenegro. visa free for all passports utill 30 December 2026 https://montenegro.mid.ru/ru/novosti/press-centre/o_predstoyashchem_izmenenii_poryadka_poseshcheniya_rossiyskoy_federatsii_grazhdanami_chernogorii/", "affects":{"passports":[], "destinations":["RU"]}, "severity":"positive"}
];
