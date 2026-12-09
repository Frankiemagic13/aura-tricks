# Notes API (Cloudflare Worker)

Gives the Notes page its own API URL with a key: `https://WORKER/api?key=KEY`.
Other apps GET it (Value: `text`) to get what the spectator typed.
No secret is in this folder. The key and the admin password live only in Cloudflare.

## Set up in the Cloudflare dashboard (works on iPhone)
1. Go to dash.cloudflare.com. Make a free account (no card).
2. **Storage & Databases > KV > Create**. Name: `notes-api-store`.
3. **Compute > Workers & Pages > Create > Start with Hello World**. Name: `notes-api`. Tap **Deploy**.
4. Tap **Edit code**. Delete all the code. Paste all of `worker.js` from this folder. Tap **Deploy**.
5. **Settings > Bindings > Add > KV namespace**. Variable name: `STORE`. Namespace: `notes-api-store`.
6. **Settings > Variables and Secrets > Add**:
   - Type Text: `ALLOWED_ORIGINS` = `https://frankiemagic13.github.io`
   - Type Secret: `ADMIN_PASSWORD` = a password you choose
   Tap **Deploy**.
7. Copy the Worker address (`https://notes-api.<you>.workers.dev`).
   Put it in `DEFAULT_WORKER` at the top of `/notes-api.js` (spectator phones need it there).

## Or with Terminal on the Mac
`npx wrangler login`, `npx wrangler kv namespace create STORE` (put the id in wrangler.toml),
`npx wrangler secret put ADMIN_PASSWORD`, `npx wrangler deploy`.

## Use
Notes > Settings > **API**: type the admin password once, tap **Copy URL**, paste it in the other app.
**Reset key** = new URL, the old URL stops at once. **Clear saved note** after a show.
URL options: `&format=text` (only the words), `&field=NAME` (also send the text under NAME).

## Free plan
100,000 requests and 1,000 saves a day. The Notes page saves only 1.5 s after typing stops.

## Notifications (ntfy)
1. Install the free ntfy app on the iPhone. Subscribe to a topic name that is hard to guess.
2. In Cloudflare: notes-api > Settings > Variables and secrets > Add: Secret `NTFY_TOPIC` = that topic name.
3. The Notes page tells the Worker when typing stopped for 4 s; then one notification comes.
One notification comes when the spectator stops typing.

## Calculator
The Calculator page (v58+) uses the same Worker with `ch=calc`: its own saved text, its own URL
(`/api?ch=calc&key=KEY`), notification title "Calculator". The key is shared with Notes.

## No notifications while the Cosmos is connected (Notes v23, Calculator v66)
When the Cosmos connects on your phone, the page tells the Worker (POST /admin/mute) to send no notifications.
The mute ends when the Cosmos disconnects, or by itself 5 min after the last message from your phone.
Your phone needs the admin password in the API settings. Update the Worker: paste the new `worker.js` in Edit code, tap Deploy.

## Color Corner picture (for a Shortcut)
The coloring page (colorcorner.pages.dev) sends its hand-colored picture to `POST /pic?ch=cc`.
The Worker keeps the newest one for 6 hours at `GET /pic.png?ch=cc`.
iPhone Shortcut: **Get Contents of URL** `https://notes-api.<you>.workers.dev/pic.png?ch=cc` → **Set Wallpaper**.
No setting is needed: the Worker accepts pictures from colorcorner.pages.dev and from ALLOWED_ORIGINS.

## Atom: Send Safari search
`GET /s/KEY/<copied Safari address>` (KEY = the API key) sends only the search words to ntfy, with the site as the title:
Google, Bing, DuckDuckGo, Yahoo, Brave, Ecosia (`q=`), YouTube (`search_query=`), Wikipedia (article name or `search=`).
Example: `/s/KEY/https://en.wikipedia.org/wiki/Foo_Fighters` → title "Wikipedia", text "Foo Fighters".
The Atom page action **Send Safari search to ntfy** types this address and pastes the copied page address after it.
KEY can also be only the first 6 characters of the key (the Atom page types it this way: faster). A wrong key answers "Not found". The mute switch also stops these notifications.
