// wiki-revisions.js — small MediaWiki API helpers shared by the scraper, the hourly
// Wikipedia watch (wiki-watch.js) and the pending-agreement register (fetch-pending.js).
//
// latestRevisions(titles) -> { [requestedTitle]: { revid, editedAt, user, comment } }
//   One API call per 50 titles. Redirects and normalised titles are mapped back to the
//   title that was asked for, so callers can key by their own titles.
// wikitext(titles)        -> { [requestedTitle]: "...wikitext..." }

const fetch = require("node-fetch");

const API = "https://en.wikipedia.org/w/api.php";
const UA = "travelnow.info/1.0 (+https://travelnow.info; visa data refresh)";

async function api(params) {
  const qs = new URLSearchParams({ format: "json", formatversion: "2", ...params });
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(`${API}?${qs}`, { timeout: 30000, headers: { "User-Agent": UA } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      lastErr = e;
      await new Promise((res) => setTimeout(res, 2000 * (attempt + 1)));
    }
  }
  throw lastErr;
}

// Follow normalisation and redirects back to the requested title.
function backMap(query, asked) {
  const map = new Map(asked.map((t) => [t, t]));
  const hop = (list) => {
    for (const { from, to } of list || []) {
      for (const [k, v] of map) if (v === from) map.set(k, to);
    }
  };
  hop(query.normalized);
  hop(query.redirects);
  const out = new Map();
  for (const [k, v] of map) out.set(v, (out.get(v) || []).concat(k));
  return out; // final title -> [requested titles]
}

async function inBatches(titles, size, fn) {
  const out = {};
  for (let i = 0; i < titles.length; i += size) {
    Object.assign(out, await fn(titles.slice(i, i + size)));
    if (i + size < titles.length) await new Promise((r) => setTimeout(r, 500));
  }
  return out;
}

async function latestRevisions(titles) {
  const dec = (t) => { try { return decodeURIComponent(t); } catch (e) { return t; } };
  const norm = titles.map((t) => dec(t).replace(/_/g, " "));
  const res = await inBatches(norm, 50, async (batch) => {
    const j = await api({ action: "query", prop: "revisions", rvprop: "ids|timestamp|user|comment",
      redirects: "1", titles: batch.join("|") });
    const back = backMap(j.query || {}, batch);
    const out = {};
    for (const p of (j.query && j.query.pages) || []) {
      const rev = p.revisions && p.revisions[0];
      if (!rev) continue;
      for (const asked of back.get(p.title) || []) {
        out[asked] = { revid: rev.revid, editedAt: rev.timestamp, user: rev.user, comment: (rev.comment || "").slice(0, 200) };
      }
    }
    return out;
  });
  // Key by the caller's own spelling (underscores or spaces).
  const keyed = {};
  titles.forEach((t, i) => { if (res[norm[i]]) keyed[t] = res[norm[i]]; });
  return keyed;
}

async function wikitext(titles) {
  return inBatches(titles, 50, async (batch) => {
    const j = await api({ action: "query", prop: "revisions", rvprop: "content|ids|timestamp", rvslots: "main",
      redirects: "1", titles: batch.join("|") });
    const back = backMap(j.query || {}, batch);
    const out = {};
    for (const p of (j.query && j.query.pages) || []) {
      const rev = p.revisions && p.revisions[0];
      if (!rev) continue;
      const text = rev.slots && rev.slots.main ? rev.slots.main.content : rev.content;
      for (const asked of back.get(p.title) || []) out[asked] = { text, revid: rev.revid, editedAt: rev.timestamp };
    }
    return out;
  });
}

async function search(query, limit = 500) {
  const j = await api({ action: "query", list: "search", srsearch: query, srlimit: String(limit), srprop: "" });
  return ((j.query && j.query.search) || []).map((s) => s.title);
}

module.exports = { latestRevisions, wikitext, search, api };
