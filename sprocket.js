/* Sprocket engine — HP Sprocket photo printer (ZINK) over Bluetooth LE, in Aura Browser.
   Protocol from the openZinkBooth wiki "Sprocket 200 Bluetooth Protocol" (github.com/oliexdev/openZinkBooth, GPL-3.0)
   and lilting.ch "Reverse-Engineering the HP Sprocket 200 BLE Protocol". Own code, no code copied.

   BLE: service 6822d239-…-189221946209, write …051e, notify …3658.
   Frame = 1 header byte + part of a message. Header bit 7 = last frame of the message, bits 0–6 = sequence 1…127.
   Header 0x00 (no data) = ACK. The printer says "ACK every N frames" in IF_CONFIG_RSP.
   Message = 1 command byte + data, numbers little-endian.
   Session: 0A 01 00 → 0B mtu(2) ack(1);  24 00 10 → 25 maxMsg(2) sec(1)
   Print:   0C 01 size(4) → 0D handle jobId(2);  [30 jobId 03 01 02 R G B 04 time(4) → 31]
            0E handle data(≤ maxMsg−2) → 0F handle status received(4) total(4)   (status 1 more, 2 complete, 3 cancelled, 4 failed)
   Image: JPEG. Sprocket 200: 640 × 1002 px, with the "size fix" (95.2 % height, 46 px white at the top).

   Use: Sprocket.connect(), Sprocket.render(opts) → canvas, Sprocket.print(canvas), Sprocket.disconnect().
   Events (Sprocket.on): status(text, kind), change(), toast(text), log(text), busy(on), progress(0…1), printed(ok), scan(on). */
(function(){
'use strict';
const S = {};
const ev = {};
S.on = (n, f) => { (ev[n] = ev[n] || []).push(f); return () => { ev[n] = ev[n].filter(x => x !== f); }; };
const emit = (n, ...a) => (ev[n] || []).forEach(f => { try { f(...a); } catch(e){} });
const log = t => emit('log', t);
const hex = (u8, max = 24) => [...u8.subarray(0, max)].map(b => b.toString(16).padStart(2,'0')).join(' ') + (u8.length > max ? ' … (' + u8.length + ' B)' : '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const U = (...a) => Uint8Array.from(a);
const le32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];

/* ---------- models ---------- */
S.MODELS = {
  '200':    { n: 'Sprocket 200',    w: 640, h: 1002, fix: true },
  '200d':   { n: 'Sprocket 200D',   w: 640, h: 1002, fix: true },
  'studio': { n: 'Sprocket Studio', w: 640, h: 1002, fix: false },
  '400':    { n: 'Sprocket 400',    w: 793, h: 972,  fix: false },
  'select': { n: 'Sprocket Select', w: 768, h: 1152, fix: false },
};
S.LED = { off: null, pink: [0xFF,0x00,0x22], purple: [0x33,0x00,0x33], blue: [0x00,0x00,0x80], yellow: [0xFF,0xC9,0xDD], green: [0x9A,0xFF,0x00] };

/* settings shared by all pages on this site (localStorage "fvtSprocket") */
const SK = 'fvtSprocket';
S.get = (k, def) => { try { const o = JSON.parse(localStorage.getItem(SK) || '{}'); return o[k] === undefined ? def : o[k]; } catch(e){ return def; } };
S.set = (k, v) => { if (k === 'frame') frameOver = 0; try { const o = JSON.parse(localStorage.getItem(SK) || '{}'); o[k] = v; localStorage.setItem(SK, JSON.stringify(o)); } catch(e){} emit('change'); };
S.model = () => S.MODELS[S.get('model', '200')] || S.MODELS['200'];
S.size = () => { const m = S.model(); return { w: m.w, h: m.h }; };

/* ---------- Bluetooth (Aura) ---------- */
const SVC = '6822d239-7b61-4718-bdc1-189221946209';
const TX_END = '051e', RX_END = '3658';
const low = u => String(u || '').toLowerCase();
S.hasAura = () => !!(window.Aura && window.Aura.bluetooth);
S.connected = false; S.busy = false; S.scanning = false; S.lastError = ''; S.battery = null;
let noStatus = false;
let id = null, svc = SVC, tx = null, rx = null, hooked = false;
let ackPeriod = 0, rxCount = 0, rxBuf = [], maxMsg = 1000;
const waiters = [];

/* Aura can do one Bluetooth search at a time. Pages add a function with Sprocket.beforeScan(fn); fn stops their search. */
const scanHooks = [];
S.beforeScan = fn => { scanHooks.push(fn); };

function toU8(v){ if (v instanceof Uint8Array) return v; if (v instanceof DataView) return new Uint8Array(v.buffer, v.byteOffset, v.byteLength); if (v instanceof ArrayBuffer) return new Uint8Array(v);
  if (Array.isArray(v)) return Uint8Array.from(v); if (typeof v === 'string') { const h = v.replace(/[^0-9a-f]/gi,''); return Uint8Array.from(h.match(/../g)||[], x => parseInt(x,16)); } if (v && v.data) return toU8(v.data); return new Uint8Array(); }

function setConnected(on){
  S.connected = on;
  if (!on) { S.battery = null; rxBuf = []; failAll(new Error('disconnected')); }
  emit('status', on ? 'Connected' : 'Not connected', on ? 'ok' : '');
  emit('change');
}
const why = m => /permission/i.test(m) ? 'No Bluetooth permission for Aura' : /off/i.test(m) ? 'Bluetooth is off'
  : /cancel/i.test(m) ? 'Cancelled' : /time|not found|no device/i.test(m) ? 'Sprocket not found – turn it on' : 'Could not connect';

S.connect = async (opts = {}) => {
  if (S.connected) return true;
  if (S.scanning) return false;
  if (!S.hasAura()) { emit('status', 'Only in Aura Browser', 'bad'); emit('toast', 'Open this page in Aura Browser'); return false; }
  S.scanning = true; emit('scan', true); emit('status', 'Searching…', 'warn');
  try {
    for (const f of scanHooks) { try { await Promise.race([f(), sleep(2500)]); } catch(e){} }
    try { await Aura.bluetooth.stopScan(); } catch(e){}
    await sleep(300);
    await connectAura(opts.scan || 10);
    emit('status', 'Starting…', 'warn');
    await session();
    S.lastError = '';
    setConnected(true); emit('toast', 'Sprocket connected');
    S.readBattery().catch(() => {});
    return true;
  } catch (e) {
    S.lastError = why(e.message || '');
    log('connect failed: ' + e.message);
    try { if (id) await Aura.bluetooth.disconnect(id); } catch(x){}
    S.connected = false;
    emit('status', 'Not connected – ' + S.lastError, opts.quiet ? '' : 'bad'); emit('change');
    if (!opts.quiet) emit('toast', S.lastError);
    return false;
  } finally { S.scanning = false; emit('scan', false); }
};

async function connectAura(scanS){
  const A = Aura.bluetooth;
  try { const st = await A.state(); log('Aura bluetooth: ' + st);
    if (st === 'poweredOff') throw new Error('Bluetooth is off');
    if (st === 'unauthorized') throw new Error('Aura has no Bluetooth permission'); } catch(e){ if (/off|permission/.test(e.message)) throw e; }
  if (!hooked) {
    hooked = true;
    Aura.on('bluetooth.notification', ({ id: from, characteristic, value }) => {
      if (from !== id || !low(characteristic).endsWith(RX_END)) return;
      onFrame(toU8(value));
    });
    Aura.on('bluetooth.disconnected', ({ id: from }) => { if (from === id) { log('disconnected'); setConnected(false); } });
  }
  /* search by the Sprocket service; if that finds nothing, search by name ("HP sprocket …") */
  let d = null;
  try { d = await A.requestDevice({ services: [SVC], timeout: scanS }); }
  catch (e) {
    if (/cancel|permission|off/i.test(e.message)) throw e;
    log('search by service: ' + e.message + ' — searching by name');
    try { await A.stopScan(); } catch(x){}
    d = await A.requestDevice({ namePrefix: 'HP', timeout: Math.min(8, scanS) });
  }
  id = d.id; log('found ' + (d.name || 'device') + (d.rssi ? ' (' + d.rssi + ' dBm)' : ''));
  const info = await A.connect(id);
  const svcs = (info && info.services) || [];
  log('services: ' + svcs.map(s => low(s.uuid).slice(0, 8)).join(', '));
  const s = svcs.find(s => low(s.uuid) === SVC) || svcs.find(s => (s.characteristics || []).some(c => low(c.uuid || c).endsWith(TX_END)));
  svc = s ? s.uuid : SVC;
  const ch = (s && s.characteristics) || [];
  const pick = end => { const c = ch.find(c => low(c.uuid || c).endsWith(end)); return c ? (c.uuid || c) : '6822d239-7b61-4718-bdc1-' + (end === TX_END ? 'de55b3f9051e' : '772fa9983658'); };
  tx = pick(TX_END); rx = pick(RX_END);
  await A.startNotifications(id, svc, rx);
  rxBuf = []; rxCount = 0; ackPeriod = 0; wq = Promise.resolve();
}

/* frame size: the iPhone takes at least 182 bytes in one write. "Big frames" sends 244 (faster, test it first). */
/* frame size in bytes: 182 (safe), 244, 509 (the Sprocket says MTU 513). If a big frame fails at the start of a print, the page goes back to 182. */
let frameOver = 0;
const frameMax = () => frameOver || (+S.get('frame', 0) || (S.get('big', false) ? 244 : 182));
/* Aura does one write at a time: every write (also the ACKs sent from onFrame) waits in this queue.
   Without it an ACK and a data frame can overlap → "a Bluetooth operation of this kind is already in progress". */
let wq = Promise.resolve();
function writeRaw(f){
  const run = wq.then(() => writeTry(f));
  wq = run.catch(() => {});
  return run;
}
async function writeTry(f){
  for (let n = 0; ; n++) {
    try { return await Aura.bluetooth.write(id, svc, tx, f, { withoutResponse: !!S.get('fast', false) }); }
    catch (e) { if (n < 3 && /in progress|busy/i.test(e.message || '')) { await sleep(40 * (n + 1)); continue; } throw e; }
  }
}
async function sendMsg(m){
  const per = frameMax() - 1; let seq = 1;
  for (let o = 0; ; o += per) {
    const part = m.subarray(o, o + per), last = o + per >= m.length;
    const f = new Uint8Array(1 + part.length); f[0] = (last ? 0x80 : 0) | seq; f.set(part, 1);
    await writeRaw(f);
    seq = seq >= 127 ? 1 : seq + 1;
    if (last) break;
  }
}
function lockWrite(m){ if (m[0] !== 0x0E) log('→ ' + hex(m)); return sendMsg(m); }
function onFrame(u){
  if (!u.length) return;
  if (u[0] === 0x00) return;                       /* ACK from the printer */
  /* ACK only inside a long (multi-frame) answer: every ackPeriod frames, not on the last frame.
     An ACK after a one-frame answer makes the printer send error 01 00 02 (error on "command 00"). */
  const last = !!(u[0] & 0x80);
  rxCount++;
  if (!last && ackPeriod > 0 && rxCount % ackPeriod === 0) writeRaw(U(0x00)).catch(e => log('ack: ' + e.message));
  for (let i = 1; i < u.length; i++) rxBuf.push(u[i]);
  if (last) { const m = Uint8Array.from(rxBuf); rxBuf = []; rxCount = 0; onMsg(m); }
}
function onMsg(m){
  if (!m.length) return;
  if (m[0] !== 0x0F || !S.busy) log('← ' + hex(m));
  const c = m[0];
  /* error = 01 failedCommand code: give it to the request of that command (answer = command + 1) */
  let i;
  if (c === 0x01) { i = waiters.findIndex(w => w.want === ((m[1] || 0) + 1));
    if (i < 0) { log('printer error for command ' + hex(m.subarray(1, 2)) + ' (ignored)'); return; } }
  else i = waiters.findIndex(w => w.want === c);
  if (i < 0) return;
  const w = waiters.splice(i, 1)[0]; clearTimeout(w.t);
  if (c === 0x01) w.rej(new Error('printer error ' + hex(m))); else w.res(m);
}
function dropWaiters(want){ for (let i = waiters.length - 1; i >= 0; i--) if (waiters[i].want === want) { clearTimeout(waiters[i].t); waiters.splice(i, 1); } }
function failAll(e){ while (waiters.length) { const w = waiters.shift(); clearTimeout(w.t); w.rej(e); } }
function wait(want, ms){
  return new Promise((res, rej) => {
    const w = { want, res, rej, t: setTimeout(() => { const i = waiters.indexOf(w); if (i >= 0) waiters.splice(i, 1); rej(new Error('no answer (0x' + want.toString(16) + ')')); }, ms) };
    waiters.push(w);
  });
}
/* one request at a time, so two answers with the same command (for example two status reads) can not mix */
let lock = Promise.resolve();
function request(m, want, ms = 5000){
  const run = lock.then(() => request1(m, want, ms));
  lock = run.catch(() => {});
  return run;
}
async function request1(m, want, ms){
  if (m[0] !== 0x0E) log('→ ' + hex(m));
  const p = wait(want, ms);
  try { await sendMsg(m); } catch (e) { const i = waiters.findIndex(w => w.want === want); if (i >= 0) { clearTimeout(waiters[i].t); waiters.splice(i, 1); } throw e; }
  return p;
}
async function session(){
  const r = await request(U(0x0A, 0x01, 0x00), 0x0B);
  ackPeriod = r[3] || 0;
  log('interface: mtu ' + (r[1] | r[2] << 8) + ', ack every ' + ackPeriod);
  const c = await request(U(0x24, 0x00, 0x10), 0x25);
  maxMsg = (c[1] | c[2] << 8) || 1000; if (maxMsg < 64 || maxMsg > 4096) maxMsg = 1000;
  log('max message ' + maxMsg);
}

S.disconnect = async () => {
  try { if (id) await Aura.bluetooth.disconnect(id); } catch(e){ log('disconnect: ' + e.message); }
  setConnected(false);
};

/* ---------- status ---------- */
const PS = { 1: 'ready', 2: 'preparing', 3: 'out of paper', 4: 'paper jam', 5: 'calibrating', 6: 'paper tray open', 7: 'printing', 8: 'too hot', 14: 'error – restart it', 15: 'battery too low', 16: 'out of paper' };
const BAD = new Set([3, 4, 6, 8, 14, 15, 16]);
async function readTag(tag){ const r = await request(U(0x08, tag), 0x09, 3000); return r[1] === tag ? r[2] : r[r.length - 1]; }
S.readStatus = async () => { const v = await readTag(0x02); return { code: v, text: PS[v] || ('status ' + v), bad: BAD.has(v) }; };
S.readBattery = async () => { if (!S.connected) return null; const v = await readTag(0x03); if (v <= 100) { S.battery = v; emit('change'); } return S.battery; };

/* ---------- print ---------- */
S.print = async (canvas) => {
  if (S.busy) { emit('toast', 'Sprocket busy'); return false; }
  if (!S.connected && !(await S.connect())) return false;
  S.busy = true; emit('busy', true); emit('progress', 0);
  let ok = false;
  try {
    emit('status', 'Preparing…', 'warn');
    const jpg = await S.jpeg(canvas);
    log('JPEG ' + jpg.length + ' bytes');
    if (!noStatus) {
      try { const st = await S.readStatus(); log('printer: ' + st.text); if (st.bad) { emit('toast', 'Sprocket: ' + st.text); throw new Error(st.text); } }
      catch (e) { if (/paper|jam|tray|hot|battery|restart/.test(e.message)) throw e; log('status: ' + e.message + ' (not read again)'); noStatus = true; await sleep(200); }
    }
    const n = jpg.length;
    const r = await request(U(0x0C, 0x01, ...le32(n)), 0x0D, 8000);
    const fh = r[1], job = r[2] | r[3] << 8;
    log('job ' + job + ', file ' + fh);
    const led = S.LED[S.get('led', 'off')];
    if (led) {
      try { await request(U(0x30, job & 255, job >> 8, 0x03, 0x01, 0x02, ...led, 0x04, ...le32(Math.floor(Date.now() / 1000))), 0x31, 3000); }
      catch (e) { log('light color: ' + e.message); }
    }
    emit('status', 'Sending…', 'warn');
    /* one FILE_WRITE = one Bluetooth frame (like openZinkBooth over BLE): frame − header − 0E − handle */
    const chunk = () => Math.min(maxMsg - 2, frameMax() - 3), t0 = Date.now();
    log('chunk ' + chunk() + ' bytes, ' + Math.ceil(n / chunk()) + ' chunks, JPEG quality ' + S.get('q', 0.9));
    let off = 0, st = 1;
    const mk = (o, per) => { const part = jpg.subarray(o, o + per); const m = new Uint8Array(2 + part.length); m[0] = 0x0E; m[1] = fh; m.set(part, 2); return m; };
    const gotOf = a => (a[3] | a[4] << 8 | a[5] << 16 | a[6] << 24) >>> 0;
    /* 1. the first chunk alone: tests the frame size (a big frame that fails → back to 182) */
    while (true) {
      const per = chunk();
      let a;
      try { a = await request(mk(0, per), 0x0F, frameMax() > 182 ? 4000 : 15000); }
      catch (e) {
        if (frameMax() <= 182 || !S.connected) throw e;
        log('frame ' + frameMax() + ' failed (' + e.message + ') — back to 182'); frameOver = 182; emit('toast', 'Big frames do not work here – using 182');
        continue;
      }
      log('← ' + hex(a));
      st = a[2]; if (st === 3 || st === 4) throw new Error(st === 3 ? 'print cancelled' : 'print failed');
      const got = gotOf(a); off = got > 0 && got <= n ? got : Math.min(per, n);
      emit('progress', off / n);
      break;
    }
    /* 2. the rest, pipelined: up to W chunks are sent before their answers come back,
          so the page does not wait one round trip for each chunk. The printer's "bytes received" is the truth:
          if it does not match, the page waits for all answers and goes on one chunk at a time from there. */
    let W = Math.max(1, +S.get('window', 4) || 1);
    log('chunks in flight: ' + W);
    let sent = off;
    const fly = [];
    while (st !== 2 && off < n) {
      while (fly.length < W && sent < n) {
        const per = chunk(), end = Math.min(sent + per, n);
        const p = wait(0x0F, 15000); p.catch(() => {});
        fly.push({ p, end });
        await lockWrite(mk(sent, per));
        sent = end;
      }
      if (!fly.length) break;
      const it = fly.shift();
      const a = await it.p;
      st = a[2];
      if (st === 3 || st === 4) throw new Error(st === 3 ? 'print cancelled' : 'print failed');
      const got = gotOf(a);
      off = got > 0 && got <= n ? got : it.end;
      emit('progress', off / n);
      if (got > 0 && got !== it.end && st !== 2) {
        log('printer has ' + got + ', page sent up to ' + it.end + ' — slowing down');
        for (const x of fly) { try { const b = await x.p; const g = gotOf(b); st = b[2]; if (g > 0 && g <= n) off = g; } catch(e){} }
        fly.length = 0; sent = off; W = 1;
        if (st === 3 || st === 4) throw new Error(st === 3 ? 'print cancelled' : 'print failed');
      }
    }
    dropWaiters(0x0F);          /* answers for chunks that are not needed any more */
    const secs = (Date.now() - t0) / 1000;
    log('speed ' + (n / 1024 / Math.max(secs, 0.1)).toFixed(1) + ' KB/s');
    if (st !== 2) { try { const a = await wait(0x0F, 10000); st = a[2]; } catch(e){ log('no "complete" answer'); } }
    log('sent in ' + secs.toFixed(1) + ' s');
    ok = st === 2 || off >= n;
    emit('status', ok ? 'Printing ✓' : 'Sent (no done signal)', ok ? 'ok' : 'warn');
  } catch (e) {
    log('print error: ' + e.message);
    emit('status', 'Print error – ' + e.message, 'bad');
    if (!/paper|jam|tray|hot|battery|restart/.test(e.message)) emit('toast', 'Sprocket print error — see Log');
  } finally { dropWaiters(0x0F); S.busy = false; emit('busy', false); emit('printed', ok); }
  return ok;
};

/* canvas (any size) → JPEG for the model, with the size fix for the Sprocket 200 */
S.jpeg = (src) => new Promise((res, rej) => {
  const { w, h } = S.size(), m = S.model();
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  if (m.fix && S.get('fix', true)) x.drawImage(src, 0, 46, w, Math.round(h * 0.952));
  else x.drawImage(src, 0, 0, w, h);
  c.toBlob(b => { if (!b) return rej(new Error('no JPEG')); b.arrayBuffer().then(a => res(new Uint8Array(a)), rej); }, 'image/jpeg', +S.get('q', 0.9));
});

/* ---------- pictures ---------- */
/* camera: one photo. facing 'user' (front, mirrored like the preview) or 'environment' (back). */
S.snap = async (facing = 'user') => {
  const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false });
  try {
    const v = document.createElement('video'); v.playsInline = true; v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = st;
    await v.play(); await new Promise(r => { if (v.videoWidth) r(); else v.onloadedmetadata = () => r(); });
    await sleep(450);                                  /* exposure settles */
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    const x = c.getContext('2d');
    if (facing === 'user') { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(v, 0, 0);
    return c;
  } finally { st.getTracks().forEach(t => t.stop()); }
};
S.loadImage = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image')); i.src = src; });

function cover(x, img, dx, dy, dw, dh){
  const iw = img.videoWidth || img.naturalWidth || img.width, ih = img.videoHeight || img.naturalHeight || img.height;
  const s = Math.max(dw / iw, dh / ih), sw = dw / s, sh = dh / s;
  x.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, dx, dy, dw, dh);
}
function wrap(x, text, maxW){
  const out = [];
  String(text || '').split('\n').forEach(par => {
    const words = par.split(/\s+/).filter(Boolean); let line = '';
    if (!words.length) { out.push(''); return; }
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
    out.push(line);
  });
  return out;
}
/* biggest size (max…min) where the text fits in the box; returns { size, lines } */
function fit(x, text, font, maxW, maxH, max, min, lh = 1.15){
  for (let s = max; s >= min; s -= 2) {
    x.font = `${s}px "${font}", "Kalam", cursive`;
    const L = wrap(x, text, maxW);
    if (L.length * s * lh <= maxH && L.every(l => x.measureText(l).width <= maxW)) return { size: s, lines: L };
  }
  x.font = `${min}px "${font}", "Kalam", cursive`; return { size: min, lines: wrap(x, text, maxW) };
}
function ink(x, lines, size, cx, cy, color, lh = 1.15, align = 'center', left = 0){
  x.fillStyle = color; x.textAlign = align; x.textBaseline = 'middle';
  const total = lines.length * size * lh;
  lines.forEach((l, i) => {
    const y = cy - total / 2 + size * lh * (i + 0.5);
    x.save(); x.translate(align === 'center' ? cx : left, y); x.rotate((((i * 37) % 7) - 3) * 0.004); x.fillText(l, 0, 0); x.restore();
  });
}

/* opts: { kind: 'photo'|'note'|'word', photo (canvas/img), text, font, ink, frame: 'instant'|'full' } → canvas at model size */
S.render = (o = {}) => {
  const { w, h } = S.size();
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const font = o.font || 'Kalam', color = o.ink || '#1b2a6e', text = String(o.text || '').trim();
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  if (o.kind === 'note') {
    /* yellow legal pad: blue lines, red margin, the note in handwriting */
    x.fillStyle = '#fff4a3'; x.fillRect(0, 0, w, h);
    const top = Math.round(h * 0.12), gap = Math.round(h * 0.055);
    x.strokeStyle = 'rgba(70,120,200,.45)'; x.lineWidth = 2;
    for (let y = top; y < h - 10; y += gap) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.strokeStyle = 'rgba(220,60,60,.6)'; x.beginPath(); x.moveTo(w * 0.13, 0); x.lineTo(w * 0.13, h); x.stroke();
    if (text) {
      const left = w * 0.17, maxW = w * 0.78;
      x.font = `${Math.round(gap * 0.78)}px "${font}", "Kalam", cursive`;
      const L = wrap(x, text, maxW).slice(0, Math.floor((h - top) / gap));
      x.fillStyle = color; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
      L.forEach((l, i) => { x.save(); x.translate(left, top + gap * (i + 1) - Math.round(gap * 0.12)); x.rotate((((i * 37) % 7) - 3) * 0.003); x.fillText(l, 0, 0); x.restore(); });
    }
  } else if (o.kind === 'word') {
    if (text) { const f = fit(x, text, font, w * 0.84, h * 0.7, 230, 40, 1.1); ink(x, f.lines, f.size, w / 2, h / 2, color, 1.1); }
  } else {
    const ph = o.photo;
    if (o.frame === 'full') {
      if (ph) cover(x, ph, 0, 0, w, h); else { x.fillStyle = '#222'; x.fillRect(0, 0, w, h); }
      if (text) {
        const f = fit(x, text, font, w * 0.86, h * 0.2, 110, 30, 1.1);
        x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 10;
        ink(x, f.lines, f.size, w / 2, h * 0.86, '#fff', 1.1); x.shadowBlur = 0;
      }
    } else {
      /* instant photo: white border, big bottom border with the caption */
      const m = Math.round(w * 0.06), pw = w - 2 * m, phH = Math.round(Math.min(pw * 1.12, h * 0.72));
      x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, h);
      if (ph) cover(x, ph, m, m, pw, phH); else { x.fillStyle = '#2a2a2e'; x.fillRect(m, m, pw, phH); }
      x.strokeStyle = 'rgba(0,0,0,.08)'; x.lineWidth = 2; x.strokeRect(m, m, pw, phH);
      if (text) { const top = m + phH, f = fit(x, text, font, pw * 0.94, h - top - m, 96, 26, 1.1); ink(x, f.lines, f.size, w / 2, top + (h - top) / 2, color, 1.1); }
    }
  }
  return c;
};

window.Sprocket = S;
})();
