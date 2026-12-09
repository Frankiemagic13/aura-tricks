// Notes API — Cloudflare Worker
// Gives your Notes page its own API URL with a key, for apps like the one with "API 1 / URL / Value / GET / POST".
//
// Notes page (any phone)  -> POST /push            {text}        saves what the spectator typed
// Other app (GET)         -> GET  /api?key=KEY     -> {"text": "...", "<Value>": "..."}
// Other app (POST)        -> POST /api?key=KEY     {"field": "typed value"}  saves into "inbox"
// Notes page (any phone)  -> GET  /inbox           reads what the other app sent
// Notifications: set NTFY_TOPIC (secret). When the Notes page sends {text, done:true}
//                (typing stopped for 4 s), the note goes to ntfy.sh/<topic> (iPhone ntfy app).
// Add ?ch=NAME to any address for a separate saved text (the Calculator uses ch=calc).
// Your phone (admin)      -> GET  /admin           -> {url, key}      (header X-Admin-Password)
//                            POST /admin/reset     -> new key, old URL stops at once
//                            POST /admin/clear     -> clears saved note + inbox
//                            POST /admin/mute      {on, ttl} -> no notifications while on (ends by itself after ttl s)
// Color Corner             -> POST /pic?ch=cc (PNG bytes) / GET /pic.png?ch=cc  newest picture for a Shortcut
// Atom "Send Safari search" -> GET /s/KEY/<copied Safari address>  sends only the search words
//                            (Google q=, Wikipedia article, YouTube search…) to ntfy, header = site name
// Atom "Clipboard to ntfy" -> GET /n/KEY[,Title]/<pasted text>  sends the text to ntfy; the page gets a random title + icon
//                            KEY may be only the first 6 characters of the key (faster for the Atom to type)
// Atom "Book test"          -> GET /b/KEY/<copied Wikipedia address>  serves the article with every
//                            long word (7+ letters) swapped for a random word from BOOK_POOL

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const origin = req.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    const fromPages = allowed.includes(origin);

    const cors = {
      "Access-Control-Allow-Origin": fromPages ? origin : "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,X-Admin-Password",
      "Access-Control-Max-Age": "86400",
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

    const p = url.pathname.replace(/\/$/, "") || "/";

    // ---------- Atom: search words from a copied Safari address (key in the path) ----------
    if (p.startsWith("/s/")) {
      const raw = req.url, rest = raw.slice(raw.indexOf("/s/") + 3);   // raw: keeps the copied address' own ?query
      const cut = rest.indexOf("/"), key = cut < 0 ? rest : rest.slice(0, cut), inner = cut < 0 ? "" : rest.slice(cut + 1);
      const real = await getKey(env);
      if (!keyOk(key, real)) return page("Not found", 404);
      const found = searchFrom(inner);
      if (!found.text) return page("Nothing to send", 200);
      let r = "muted";
      if (env.NTFY_TOPIC && !(await env.STORE.get("mute"))) r = await notify(env, found.text, found.site, "mag");
      return page("", 200, true, searchHead(found));   // true = go back to their page; title + icon look like the real page
    }

    if (p.startsWith("/n/")) { const raw = req.url, rest = raw.slice(raw.indexOf("/n/") + 3); const cut = rest.indexOf("/"), head = cut < 0 ? rest : rest.slice(0, cut); const parts = head.split(","); if (!keyOk(parts[0], await getKey(env))) return page("Not found", 404); const text = dec(cut < 0 ? "" : rest.slice(cut + 1)).trim(); if (text && env.NTFY_TOPIC && !(await env.STORE.get("mute"))) ctx.waitUntil(notify(env, text, parts[1] ? dec(parts[1]) : "Clipboard", "clipboard")); const f = FAKE_HEAD[Math.floor(Math.random() * FAKE_HEAD.length)]; return page("", 200, false, headTag(f[0], f[1])); }
    // ---------- Atom Book test: Wikipedia article with long words swapped (key in the path) ----------
    if (p.startsWith("/b/")) {
      const raw = req.url, rest = raw.slice(raw.indexOf("/b/") + 3);
      const cut = rest.indexOf("/"), key = cut < 0 ? rest : rest.slice(0, cut);
      let inner = cut < 0 ? "" : rest.slice(cut + 1);
      const real = await getKey(env);
      if (!keyOk(key, real)) return page("Not found", 404);
      inner = inner.replace(/^(https?):\/+/i, "$1://");
      if (!/^https?:\/\//i.test(inner)) inner = "https://" + inner;
      let u;
      try { u = new URL(inner); } catch { return page("Bad address", 400); }
      if (!/(^|\.)wikipedia\.org$/i.test(u.hostname)) return page("Wikipedia only", 400);
      let res;
      try { res = await fetch(u.toString(), { headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 AuraBook/1", "Accept": "text/html" } }); }
      catch (e) { return page("Could not load the page", 502); }
      if (!res.ok) return page("Could not load (" + res.status + ")", 502);
      const html = transformBook(await res.text(), u, BOOK_POOL, 7);
      return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    // Channel: one saved text per page (?ch=calc for the Calculator). Default = Notes.
    const ch = (url.searchParams.get("ch") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 20);
    const NOTE = ch ? "note:" + ch : "note";
    const INBOX = ch ? "inbox:" + ch : "inbox";

    // ---------- Public API for other apps (key in URL) ----------
    if (p === "/api") {
      const key = await getKey(env);
      if (!key || url.searchParams.get("key") !== key) return json({ error: "bad key" }, 401, cors);

      if (req.method === "GET") {
        const note = (await env.STORE.get(NOTE, "json")) || { text: "", at: 0 };
        if (url.searchParams.get("format") === "text") {
          return new Response(note.text, { headers: { ...cors, "Content-Type": "text/plain; charset=utf-8" } });
        }
        const out = { text: note.text, at: note.at };
        const field = url.searchParams.get("field");
        if (field) out[field] = note.text;
        return json(out, 200, cors);
      }

      if (req.method === "POST") {
        const body = await readBody(req);
        // Takes {"any_field": "typed value"} — first string value wins
        const value = typeof body === "string" ? body : Object.values(body).find((v) => typeof v === "string") || "";
        await env.STORE.put(INBOX, JSON.stringify({ text: value.slice(0, 5000), at: Date.now() }));
        return json({ ok: true }, 200, cors);
      }
      return json({ error: "method" }, 405, cors);
    }

    // ---------- Color Corner picture (for an iPhone Shortcut: Get Contents of URL -> Set Wallpaper) ----------
    // POST /pic?ch=cc   body = PNG bytes (from colorcorner.pages.dev or your GitHub Pages) -> saved for 6 h
    // GET  /pic.png?ch=cc  -> the newest picture (image/png)
    if (p === "/pic" && req.method === "POST") {
      const okOrigin = fromPages || /^https:\/\/([a-z0-9-]+\.)?colorcorner\.pages\.dev$/.test(origin);
      if (!okOrigin) return json({ error: "origin not allowed" }, 403, cors);
      const buf = await req.arrayBuffer();
      if (!buf.byteLength || buf.byteLength > 5000000) return json({ error: "size" }, 400, cors);
      await env.STORE.put("pic:" + (ch || "cc"), buf, { expirationTtl: 21600, metadata: { at: Date.now() } });
      return json({ ok: true }, 200, cors);
    }
    if (p === "/pic.png" && req.method === "GET") {
      const buf = await env.STORE.get("pic:" + (ch || "cc"), "arrayBuffer");
      if (!buf) return new Response("no picture yet", { status: 404, headers: { ...cors, "Content-Type": "text/plain" } });
      return new Response(buf, { headers: { ...cors, "Content-Type": "image/png" } });
    }

    // ---------- Notes page (only from your GitHub Pages) ----------
    if (p === "/push" && req.method === "POST") {
      if (!fromPages) return json({ error: "origin not allowed" }, 403, cors);
      const body = await readBody(req);
      const text = String((body && body.text) || "").slice(0, 5000);
      await env.STORE.put(NOTE, JSON.stringify({ text, at: Date.now() }));
      let ntfy;
      if (env.NTFY_TOPIC && body && body.done && text.trim()) {
        if (await env.STORE.get("mute")) ntfy = "muted";
        else ntfy = await notify(env, text, String(body.title || "Notes").slice(0, 40));
      }
      return json({ ok: true, ntfy }, 200, cors);
    }

    if (p === "/inbox" && req.method === "GET") {
      if (!fromPages) return json({ error: "origin not allowed" }, 403, cors);
      return json((await env.STORE.get(INBOX, "json")) || { text: "", at: 0 }, 200, cors);
    }

    // ---------- Admin (your phone only) ----------
    if (p.startsWith("/admin")) {
      if (!env.ADMIN_PASSWORD || req.headers.get("X-Admin-Password") !== env.ADMIN_PASSWORD) {
        return json({ error: "wrong admin password" }, 401, cors);
      }
      const base = url.origin + "/api?" + (ch ? "ch=" + ch + "&" : "") + "key=";

      if (p === "/admin" && req.method === "GET") {
        let key = await getKey(env);
        if (!key) { key = newKey(); await env.STORE.put("api_key", key); }
        return json({ key, url: base + key }, 200, cors);
      }
      if (p === "/admin/reset" && req.method === "POST") {
        const key = newKey();
        await env.STORE.put("api_key", key);
        return json({ key, url: base + key }, 200, cors);
      }
      if (p === "/admin/clear" && req.method === "POST") {
        await env.STORE.delete(NOTE);
        await env.STORE.delete(INBOX);
        return json({ ok: true }, 200, cors);
      }
      if (p === "/admin/mute" && req.method === "POST") {
        const body = await readBody(req);
        if (body && body.on) {
          const ttl = Math.min(Math.max(Number(body.ttl) || 300, 60), 3600);
          await env.STORE.put("mute", "1", { expirationTtl: ttl });
        } else await env.STORE.delete("mute");
        return json({ ok: true, mute: !!(body && body.on) }, 200, cors);
      }
      return json({ error: "not found" }, 404, cors);
    }

    return new Response("Notes API OK", { headers: cors });
  },
};

// Sends the notification and tries again if ntfy is busy (429/5xx). NTFY_TOKEN (secret, optional) = ntfy access token.
async function notify(env, text, title, tags) {
  const headers = { Title: title || "Notes", Tags: tags || "memo", Priority: "high" };
  if (env.NTFY_TOKEN) headers.Authorization = "Bearer " + env.NTFY_TOKEN;
  let status = 0;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch("https://ntfy.sh/" + encodeURIComponent(env.NTFY_TOPIC), { method: "POST", headers, body: text.slice(0, 3000) });
      status = r.status;
      if (r.ok) return status;
      if (status !== 429 && status < 500) return status;
    } catch (e) { status = -1; }
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
  }
  console.log("ntfy failed", status);
  return status;
}

// Search words from a copied address: Google/Bing/DuckDuckGo/Yahoo/Brave/Ecosia (q= or p=), YouTube, Wikipedia
function searchFrom(inner) {
  let s = String(inner || "").trim();
  if (!s) return { site: "Search", text: "" };
  s = s.replace(/^(https?):\/+/i, "$1://");                     // a path can lose one slash of https://
  if (!/^https?:\/\//i.test(s) && /%[0-9a-f]{2}/i.test(s)) { try { s = decodeURIComponent(s); } catch {} }
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s); } catch { return { site: "Search", text: s.slice(0, 300) }; }
  const h = u.hostname.replace(/^(www|m|mobile)\./, ""), q = (k) => (u.searchParams.get(k) || "").trim();
  const engines = [["google.", "Google"], ["bing.", "Bing"], ["duckduckgo.", "DuckDuckGo"], ["yahoo.", "Yahoo"], ["brave.", "Brave"], ["ecosia.", "Ecosia"]];
  for (const [part, name] of engines) if (h.includes(part)) return { site: name, text: q("q") || q("p") };
  if (h.includes("youtube.")) return { site: "YouTube", text: q("search_query") || q("q") };
  if (h.includes("wikipedia.org")) {
    const lang = h.split(".")[0];
    const search = q("search");
    if (search) return { site: "Wikipedia", text: search };
    const m = u.pathname.match(/\/wiki\/([^?#]+)/);
    if (m) { let t = m[1]; try { t = decodeURIComponent(t); } catch {} t = t.replace(/_/g, " ");
      if (!/^Special:/i.test(t)) return { site: "Wikipedia" + (lang && lang !== "en" && lang.length <= 3 ? " (" + lang + ")" : ""), text: t }; }
    return { site: "Wikipedia", text: "" };
  }
  return { site: h, text: q("q") || q("query") || q("search") || (h + u.pathname).slice(0, 300) };
}

// Book test: swap every long word (min+ letters) in the visible text for a random pool word, matching case.
const BOOK_POOL = ["Numerous", "Occasions", "throughout", "effectively", "Constantly", "Advantages", "Recommended", "different", "suggested", "make"];
function capLike(src, r) {
  if (src.length > 1 && src === src.toUpperCase()) return r.toUpperCase();
  if (src[0] === src[0].toUpperCase()) return r[0].toUpperCase() + r.slice(1).toLowerCase();
  return r.toLowerCase();
}
function transformBook(html, u, pool, min) {
  const stash = [];
  html = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, (m) => { stash.push(m); return "\u0000" + (stash.length - 1) + "\u0000"; });
  if (/<head[^>]*>/i.test(html)) html = html.replace(/<head([^>]*)>/i, `<head$1><base href="${u.origin}/">`);
  const re = new RegExp("[A-Za-z]{" + min + ",}", "g");
  html = html.replace(/>([^<]+)</g, (m, t) => ">" + t.replace(re, (w) => capLike(w, pool[Math.floor(Math.random() * pool.length)])) + "<");
  html = html.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[+i]);
  return html;
}
function page(msg, status, back, head) {
  // back=true: return at once to the page the spectator was on (history.back)
  const script = back ? `<script>setTimeout(function(){try{history.back()}catch(e){}},0)<\/script>` : "";
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width">${head || ""}<body style="margin:0;background:#000;color:#555;font:16px -apple-system;display:flex;align-items:center;justify-content:center;height:100vh">${msg}${script}</body>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

const SITE_ICON = { Google: "https://www.google.com/favicon.ico", Bing: "https://www.bing.com/favicon.ico", DuckDuckGo: "https://duckduckgo.com/favicon.ico", Yahoo: "https://search.yahoo.com/favicon.ico", Brave: "https://search.brave.com/favicon.ico", Ecosia: "https://www.ecosia.org/favicon.ico", YouTube: "https://www.youtube.com/favicon.ico", Wikipedia: "https://en.wikipedia.org/static/favicon/wikipedia.ico" }; const FAKE_HEAD = [["Google", SITE_ICON.Google], ["Weather", "https://weather.com/favicon.ico"], ["Apple", "https://www.apple.com/favicon.ico"], ["YouTube", SITE_ICON.YouTube], ["Wikipedia", SITE_ICON.Wikipedia], ["Amazon.com", "https://www.amazon.com/favicon.ico"], ["Netflix", "https://www.netflix.com/favicon.ico"], ["ESPN", "https://www.espn.com/favicon.ico"], ["Reddit", "https://www.reddit.com/favicon.ico"], ["IMDb", "https://www.imdb.com/favicon.ico"], ["Target", "https://www.target.com/favicon.ico"], ["Google Maps", "https://maps.google.com/favicon.ico"]]; function dec(x) { try { return decodeURIComponent(x); } catch (e) { return x; } } function escH(x) { return String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); } function headTag(title, icon) { return `<title>${escH(title)}</title><link rel="icon" href="${icon}"><link rel="apple-touch-icon" href="${icon}">`; } function searchHead(found) { const site = String(found.site || "").split(" ")[0]; const t = site === "Google" ? found.text + " - Google Search" : site === "Wikipedia" ? found.text + " - Wikipedia" : site === "YouTube" ? found.text + " - YouTube" : found.text + " - " + found.site; return headTag(t, SITE_ICON[site] || SITE_ICON.Google); }
async function getKey(env) {
  return env.STORE.get("api_key");
}

// Atom routes accept the whole key or its first 6 characters (short key = less for the Atom to type)
function keyOk(key, real) {
  return !!real && !!key && (key === real || (key.length === 6 && real.startsWith(key)));
}

function newKey() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(b, (x) => chars[x % chars.length]).join("");
}

async function readBody(req) {
  const t = await req.text();
  try { return JSON.parse(t); } catch { return t; }
}

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...cors },
  });
}
