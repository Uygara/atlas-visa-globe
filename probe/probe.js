const strip = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<(br|\/p|\/li|\/h\d|\/div|\/tr)[^>]*>/g, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#8217;|&rsquo;/g, "'").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n");
const get = async (u) => { const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0 (compatible; rule-watch)" }, signal: AbortSignal.timeout(40000) }); return [r.status, await r.text()]; };
const show = async (u, max, f) => { console.log("\n=====", u); try { const [s, t] = await get(u); console.log(s, t.length); console.log((f ? f(t) : strip(t)).slice(0, max)); } catch (e) { console.log("ERR", e.message, e.cause && e.cause.code); } };
const wp = (t) => JSON.parse(t).map((p) => `## ${p.date} ${p.link}\n${p.title.rendered}\n${strip((p.content || {}).rendered || "")}`).join("\n");
(async () => {
  await show("https://www.atpe.td/wp-json/wp/v2/posts?search=visa&per_page=8", 16000, wp);
  await show("https://www.atpe.td/wp-json/wp/v2/posts?after=2026-12-31T00:00:00&per_page=20", 20000, wp);
  await show("https://www.atpe.td/exemption-de-visa-le-tchad-accelere-les-preparatifs-avant-le-1er-janvier-2027/", 6000);
  for (const u of ["https://presidence.td/", "https://www.presidence.td/", "https://diplomatie.gouv.td/", "https://gouvernement.td/", "https://primature.td/"]) await show(u, 4000);
  await show("https://presidence.td/wp-json/wp/v2/posts?search=visa&per_page=6", 12000, wp);
  await show("https://presidence.td/wp-json/wp/v2/posts?after=2026-12-31T00:00:00&per_page=10", 25000, wp);
  await show("https://evisa.td/", 7000);
  await show("https://tchadinfos.com/wp-json/wp/v2/posts?search=visa&per_page=4", 9000, wp);
  await show("https://en.wikipedia.org/w/api.php?action=parse&page=Visa_policy_of_Chad&prop=wikitext&format=json&formatversion=2", 14000, (t) => JSON.parse(t).parse.wikitext);
})();
