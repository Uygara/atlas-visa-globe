// Temporary runner probe (removed before merge).
const fs = require("fs");
const path = require("path");
const out = [];
const log = (s) => { out.push(s); console.log(s); };
(async () => {
  const pn = require("../backend/pair-news.js");
  const w = require("../backend/watch-sources.js");
  // 1. Would the Jordan-Azerbaijan news have been found? (30-day window)
  for (const lang of pn.langsFor("AZ", "JO")) {
    const q = pn.pairQuery("AZ", "JO", lang, "30d");
    try {
      const xml = await w.get(q.url, "application/rss+xml");
      const items = w.rssItems(xml).filter((i) => pn.VISA_ANY.test(i.title));
      log(`AZ-JO [${lang}] ${items.length} visa headlines; first: ${items.slice(0, 3).map((i) => new Date(i.date).toISOString().slice(0, 10) + " " + i.title.slice(0, 90)).join(" | ")}`);
    } catch (e) { log(`AZ-JO [${lang}] FAIL ${e.message}`); }
    await new Promise((r) => setTimeout(r, 3000));
  }
  // 2. Pending list and one round of pair news with a fresh state.
  const st = { seen: [], pages: {} }, o = { pending: [], pairs: [] };
  const pairs = await w.checkPending(st, o);
  log(`pending pairs for ordinary passports: ${pairs.length}`);
  st.pendingKeys = [];
  await w.checkPairNews(st, o, pairs);
  log(`pair leads (3d window): ${o.pairs.length}`);
  o.pairs.slice(0, 25).forEach((l) => log(l.replace(/\(https:\/\/news\.google\.com\S+\)/, "")));
  fs.writeFileSync(path.join(__dirname, "probe-out.txt"), out.join("\n") + "\n");
})();
