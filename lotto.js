/* lotto.js — Powerball ticket for the Cosmos printer · Frankie Valle Tech · v11 (numbers + Powerball only; small QP marks are optional)
   Load AFTER cosmos.js. Used by the Calculator page (calculator/).

   - Each number the spectator ADDS = one ticket number. Numbers 1–5 = white balls
     (printed low → high, like a Quick Pick), number 6 = the Powerball.
   - Adds the {lotto} tag and a shared Cosmos template "Powerball ticket".
   - Fonts "FV Ticket" (straight) and "FV Ticket Side" (turned 90°) are pixel fonts drawn
     from the CA terminal print ("Fri", "$2.00", "POWER"). They go into Cosmos "My fonts"
     one time, so the template also works on the Cosmos page (move it there in the live view).
   - Sideways (default): the ticket goes into the Cosmos sideways. The template prints one
     character per line in the side font, so the column becomes one row on the ticket.
     Numbers upside down / backwards? Turn on Flip (180°).
*/
(function () {
  'use strict';
  const C = window.Cosmos; if (!C) return;
  const KEY = 'fvtLotto', TPL_NAME = 'Powerball ticket', TPL_VER = 2, FONT_VER = 3;
  const S = Object.assign({ side: true, sort: true, flip: false, qp: false, pbCol: 22, sep: ' ', tw: 80, date: '2025-11-15', try: '8 11 28 35 39 15' }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  if ((S.v || 0) < 2) { S.qp = true; }
  if ((S.v || 0) < 3) { S.pbCol = 25; S.tw = S.tw || 82.5; S.v = 3; }
  if ((S.v || 0) < 4) { if (!S.tw || S.tw === 82.5) S.tw = 80; S.v = 4; }   // measured CA ticket: 80 mm edge to edge
  if ((S.v || 0) < 5) { S.pbCol = 19; S.sep = ' '; S.v = 5; }   // test print 29 Nov: tighter row, centered on the ticket (starts after the "A")   // v3: lined up with the "A" and "POWER"
  if ((S.v || 0) < 6) { S.qp = false; S.pbCol = 22; S.v = 6; }   // 28 Dec: like the Cosmos CA demo video: Powerball under "POWER", only the numbers + Powerball (QP is still a switch in the Print tab)
  if ((S.v || 0) < 7) { S.try = '8 11 28 35 39 15'; S.v = 7; }   // test numbers = the LottoSearcher force (10, 29 first)
  if ((S.v || 0) < 8) { S.date = '2025-11-15'; S.v = 8; }   // draw date after "Fri" (YYYY-MM-DD, '' = no date)
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const FONTS = { straight: ['FV Ticket', 'AAEAAAAKAIAAAwAgT1MvMke9NrAAAAEoAAAAYGNtYXABd+G3AAABsAAAAGxnbHlmReHW8wAAAkQAAAywaGVhZC9teLgAAACsAAAANmhoZWEFSAGSAAAA5AAAACRobXR4BBoBkAAAAYgAAAAmbG9jYR4EG4wAAAIcAAAAJm1heHAALABmAAABCAAAACBuYW1lVhWkrgAADvQAAABmcG9zdOERe7QAAA9cAAAATQABAAAAAQAAax0lfl8PPPUAAwPoAAAAAOcxmowAAAAA5zGajAAyAAABwgLAAAAAAwACAAAAAAAAAAEAAANS/2oAAAH0ADIAMgHCAAEAAAAAAAAAAAAAAAAAAAABAAEAAAASAGQAGQAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAwH0AZAABQAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABEAAAAAAAAAAAAAAAPz8/PwAAACDgAANS/2oAAANSAJYAAAAAAAAAAAK8ArwAAAAgAAAB9AAAAAAAMgAyADIAMgAyADIAMgAyADIAMgAyADIAMgDIADIAMgAAAAAAAgAAAAMAAAAUAAMAAQAAABQABABYAAAAEAAQAAMAAAAgAC4AOQBBAFEAceAA//8AAAAgAC0AMABBAFAAceAA////4QAA/9L/zQAA/58gAQABAAAADgAAAAAADAAAAAAAAAARAA8ADQAMAAAAAAAAAI4A6AFEAacCGAJ3AvEDRgPLBEAE0wVBBc4F3wZFBlgAAAAYADIAAAHCAsAAAwAHAAsADwATABcAGwAfACMAJwArAC8AMwA3ADsAPwBDAEcASwBPAFMAVwBbAF8AABM1IRUFNSEVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNSEVBTUhFWQBLP6iAZD+cGTIZP5wZMhk/nBkyGT+cGTIZP5wZMhk/nBkyGT+cGTIZP5wZMhk/nBkyGT+cGTIZP5wAZD+ogEsAoo2NjI2NjI2NjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjY2NjI2NjY2MjY2MjY2AA8AMgAAAcICwAADAAcACwAPABMAFwAbAB8AIwAnACsALwAzADcAOwAAEzUzFQc1MxUHNTMVBzUzFTM1MxUHNTMVBzUzFQc1MxUHNTMVBzUzFQc1MxUHNTMVBzUzFQc1IRUFNSEVyGSWlsjI+mQyZGRkZGRkZGRkZGRkZGRkZGT6AZD+cAGQAoo2NjI2NjI2NjI2NjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2AA8AMgAAAcICwAADAAcACwAPABMAFwAbAB8AIwAnACsALwAzADcAOwAAEzUhFQU1IRUFNTMVMzUzFQc1MxUHNTMVBzUzFQc1MxUHNTMVBzUzFQc1MxUHNTMVBzUzFQc1IRUFNSEVZAEs/qIBkP5wZMhkZGRkZJaWyJbIlsiWyJbIlpZkZAGQ/nABkAKKNjYyNjYyNjY2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NgAQADIAAAHCAsAAAwAHAAsADwATABcAGwAfACMAJwArAC8AMwA3ADsAPwAAEzUhFQU1IRUFNTMVMzUzFQc1MxUHNTMVBzUzFQU1MxUHNTMVBzUzFQc1MxUHNTMVBTUzFTM1MxUFNSEVBTUhFWQBLP6iAZD+cGTIZGRkZGRkZP7U+vr6MmRkZGRk/nBkyGT+cAGQ/qIBLAKKNjYyNjYyNjY2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NjY2MjY2MjY2AAATADIAAAHCAsAAAwAHAAsADwATABcAGwAfACMAJwArAC8AMwA3ADsAPwBDAEcASwAAEzUzFQc1MxUHNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUhFQU1IRUHNTMVBzUzFQc1MxUHNTMVBzUzFfqWyMj6ZDJk/tRkZGT+omSWZP6iZJZk/qJklmT+ogGQ/nABkJZkZGRkZGRkZGQCijY2MjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjY2NjI2NjI2NjI2NjI2NjI2NjI2NjI2NgAADwAyAAABwgLAAAMABwALAA8AEwAXABsAHwAjACcAKwAvADMANwA7AAATNSEVBTUhFQU1MxUHNTMVBzUzFQc1IRUFNSEVBzUzFQc1MxUHNTMVBzUzFQU1MxUzNTMVBTUhFQU1IRUyAZD+cAGQ/nBkZGRkZGQBXv6iAZBkZGRkZGRkZP5wZMhk/nABkP6iASwCijY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2NjYyNjYyNjYAABQAMgAAAcICwAADAAcACwAPABMAFwAbAB8AIwAnACsALwAzADcAOwA/AEMARwBLAE8AABM1IRUFNSEVBTUzFTM1MxUFNTMVBzUzFQc1IRUFNSEVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1IRUFNSEVZAEs/qIBkP5wZMhk/nBkZGRkAV7+ogGQ/nBkyGT+cGTIZP5wZMhk/nBkyGT+cGTIZP5wAZD+ogEsAoo2NjI2NjI2NjY2MjY2MjY2MjY2MjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjY2NjI2NjI2NgAOADIAAAHCAsAAAwAHAAsADwATABcAGwAfACMAJwArAC8AMwA3AAATNSEVBTUhFQc1MxUHNTMVBzUzFQc1MxUHNTMVBzUzFQc1MxUHNTMVBzUzFQc1MxUHNTMVBzUzFTIBkP5wAZBkZGRklmRkZJZkZGSWZGRklmRkZGRkZGQCijY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2MjY2ABYAMgAAAcICwAADAAcACwAPABMAFwAbAB8AIwAnACsALwAzADcAOwA/AEMARwBLAE8AUwBXAAATNSEVBTUhFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUhFQU1IRUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1IRUFNSEVZAEs/qIBkP5wZMhk/nBkyGT+cGTIZP5wZMhk/qIBLP7UASz+omTIZP5wZMhk/nBkyGT+cGTIZP5wAZD+ogEsAoo2NjI2NjI2NjY2MjY2NjYyNjY2NjI2NjY2MjY2MjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjYyNjYAEwAyAAABwgLAAAMABwALAA8AEwAXABsAHwAjACcAKwAvADMANwA7AD8AQwBHAEsAABM1IRUFNSEVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNSEVBTUhFQc1MxUHNTMVBzUzFQU1MxUzNTMVBTUhFQU1IRVkASz+ogGQ/nBkyGT+cGTIZP5wZMhk/nBkyGT+cAGQ/qIBXmRkZGRkZP5wZMhk/nABkP6iASwCijY2MjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjYyNjYyNjYyNjYyNjYyNjY2NjI2NjI2NgAAGQAyAAABwgLAAAMABwALAA8AEwAXABsAHwAjACcAKwAvADMANwA7AD8AQwBHAEsATwBTAFcAWwBfAGMAABM1IRUFNSEVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUhFQU1IRVkASz+ogGQ/nBkyGT+cGTIZP5wZMhk/nBkyGT+cGTIZP5wZMhk/nBkyGT+cGQyZDJk/nBkZMj+cGSWlv5wAZD+ogFeAoo2NjI2NjI2NjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjY2NjI2NjY2MjY2NjY2NjI2NjY2MjY2NjYyNjYyNjYAEgAyAAABwgLAAAMABwALAA8AEwAXABsAHwAjACcAKwAvADMANwA7AD8AQwBHAAATNSEVBTUhFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUhFQU1IRUFNTMVBzUzFQc1MxUHNTMVBzUzFQc1MxUyAV7+ogGQ/nBkyGT+cGTIZP5wZMhk/nBkyGT+cAGQ/nABXv6iZGRkZGRkZGRkZGQCijY2MjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjYyNjYyNjYyNjYyNjYyNjYyNjYyNjYAABgAMgAAAcICwAADAAcACwAPABMAFwAbAB8AIwAnACsALwAzADcAOwA/AEMARwBLAE8AUwBXAFsAXwAAEzUzFQc1IRUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVBTUhFQU1IRUFNTMVMzUzFQU1MxUzNTMVBTUzFTM1MxUFNTMVMzUzFQU1MxUzNTMVlsj6ASz+opZklv5wZMhk/nBkyGT+cGTIZP5wZMhk/nABkP5wAZD+cGTIZP5wZMhk/nBkyGT+cGTIZP5wZMhkAoo2NjI2NjI2NjY2MjY2NjYyNjY2NjI2NjY2MjY2NjYyNjYyNjYyNjY2NjI2NjY2MjY2NjYyNjY2NjI2NjY2AAIAyAAAASwAaAADAAcAADc1MxUHNTMVyGRkZDI2NjI2NgASADIBkAHCAsAAAwAHAAsADwATABcAGwAfACMAJwArAC8AMwA3ADsAPwBDAEcAABM1MxUzNTMVBTUzFTM1MxUzNTMVMzUzFQU1MxUzNTMVMzUzFTM1MxUFNTMVMzUzFTM1MxUFNTMVMzUzFTM1MxUHNTMVMzUzFWRkZGT+ojJkMjIyMjL+cDJkMjIyMjL+cDJkMjJk/qIyMmQyMvqWMjICijY2NjYyNjY2NjY2NjYyNjY2NjY2NjYyNjY2NjY2MjY2NjY2NjI2NjY2AAACADIBLAHCAZQAAwAHAAATNSEVBTUhFTIBkP5wAZABXjY2MjY2AAAABAA2AAEAAAAAAAEACQAAAAEAAAAAAAIABwAJAAMAAQQJAAEAEgAQAAMAAQQJAAIADgAiRlYgVGlja2V0UmVndWxhcgBGAFYAIABUAGkAYwBrAGUAdABSAGUAZwB1AGwAYQByAAAAAgAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAASAAAAAwATABQAFQAWABcAGAAZABoAGwAcADQAMwAkABEBAgAQBnFwLnN1cAAAAA=='], side: ['FV Ticket Side', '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'] };
  const BLANK = '';   // blank glyph: keeps empty lines in sideways mode
  let nums = [];

  /* ---- fonts (Cosmos My fonts gives each font its own family id) ---- */
  const famOf = name => { const f = C.myFonts.list().find(x => x.name === name); return f ? f.fam : null; };
  const fontsReady = (async () => {
    try { await C.myFonts.load(); } catch (e) {}
    let fv = 0; try { fv = +localStorage.getItem('fvtLottoFontV') || 0; } catch (e) {}
    for (const [name, b64] of Object.values(FONTS)) {
      const old = famOf(name);
      if (old && fv >= FONT_VER) continue;
      if (old) { try { await C.myFonts.remove(old); } catch (e) {} }   // older font: replace it
      try { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); await C.myFonts.add(new Blob([bin], { type: 'font/ttf' }), name); }
      catch (e) { console.warn('[lotto] font', name, e); }
    }
    try { localStorage.setItem('fvtLottoFontV', String(FONT_VER)); } catch (e) {}
  })();

  /* ---- the line ---- */
  const clean = v => { const n = Math.abs(Math.trunc(parseFloat(String(v).replace(/[^\d.\-]/g, '')))); return Number.isFinite(n) ? n : null; };
  const two = n => String(n).padStart(2, '0');
  function line(list) {
    const a = (list || nums).map(clean).filter(n => n !== null).slice(0, 6);
    if (!a.length) return '';
    let w = a.slice(0, 5); if (S.sort) w = w.slice().sort((x, y) => x - y);
    const qp = S.qp ? ' q' : '';            // 'q' = the small superscript "QP" glyph
    let s = w.map(two).join(S.sep || ' ') + (w.length === 5 ? qp : '');
    if (a.length > 5) s = s.padEnd(S.pbCol, ' ') + two(a[5]) + qp;
    return S.side ? s.replace(/ /g, BLANK).split('').join('\n') : s;
  }
  const practice = () => String(S.try || '').split(/[^\d]+/).filter(Boolean);
  C.addTag('lotto', 'Lottery numbers', () => line() || line(practice()));   // no spectator numbers yet: the practice numbers

  /* ---- alignment (sideways) ----
     Measured on the blank CA ticket photo: paper edge to edge = 1129 px; the "A" is 47 px tall,
     its baseline is the row; the first number starts 109 px after the left edge; the Powerball
     is centered under "POWER". All of it scales with the ticket width (S.tw, mm):
     digits = the same height as the "A", the row starts just after the "A".
     Along the feed: canvas top = ticket left edge (turn on Flip if it comes out the other way).
     Across the head (px) depends on how high the row is on your torn piece: drag it on the Cosmos page. */
  function sideFit(nLines) {
    const mmpp = (+S.tw || 80) / 1129;
    const digit = 47 * mmpp;                 // mm, same as the "A"
    const size = +(digit / 1.4 * 8).toFixed(2);   // side glyph: digit height = 1.4 em
    const H = (+S.tw || 80) * 8, start = 109 * mmpp * 8;
    const y = start - 0.17 * size, bh = 0.6 * size + nLines * Math.round(size);
    const py = Math.max(0, Math.min(1, y / Math.max(1, H - bh)));
    const mid = Math.max(0, Math.min(1, 0.5 + 2 * 8 / Math.max(1, H - bh)));   // centered, then 2 mm to the right: clears the "A"
    return { size, len: +(+S.tw || 80).toFixed(1), py: +py.toFixed(4), mid: +mid.toFixed(4) };
  }
  /* Row height on the ticket (across the head), for the fold in the Cosmos demo video: fold directly below "QUICK PICK",
     fold against the left side. Test print 28 Dec: the row was 20.5 mm below the "A", so it moves 20.5 mm up (+x = up on the ticket). */
  const ROW_UP = 20.5 * 8 / 345;   // 345 = free dots across the head (384 - text block)
  const up = px => +Math.max(0, Math.min(1, px + ROW_UP)).toFixed(4);
  /* ---- shared template ---- */
  function make() {
    const fam = famOf(S.side ? FONTS.side[0] : FONTS.straight[0]);
    const fit = sideFit(line([8, 11, 28, 35, 39, 15]).split('\n').length);
    return {
      lotto: TPL_VER, lottoSide: !!S.side, lottoFit: S.side ? [S.tw, S.qp, S.pbCol, S.sep, 'e'].join('|') : '',
      text: '{lotto}', sample: line(practice()) || line([8, 11, 28, 35, 39, 15]),
      font: fam || 'Kalam', size: S.side ? fit.size : 21, lh: 1, ink: 0, mess: 0, bold: false, slant: false,
      align: 'center', mode: 'fixed', len: S.side ? fit.len : 65, lottoRow: 2, px: S.side ? up(0.5) : 0.5, py: S.side ? fit.mid : 0.45,
      dens: 2, feed: -1, flip: !!S.flip, mirror: false, source: 'inject', fallback: ''
    };
  }
  function template() {
    const want = make(), all = C.templates.all();
    const rec = all.find(t => t.name === TPL_NAME);
    if (rec && rec.tpl.lotto === TPL_VER && !!rec.tpl.lottoSide === !!S.side && rec.tpl.font === want.font && (rec.tpl.lottoFit || '') === want.lottoFit) {
      if (!!rec.tpl.flip !== !!S.flip) { rec.tpl.flip = !!S.flip; C.templates.update(rec.id, { tpl: rec.tpl }, true); }
      return rec;                         // keeps your position / length changes from the Cosmos page
    }
    if (rec && rec.tpl.lotto === TPL_VER && !!rec.tpl.lottoSide === !!S.side && (rec.tpl.lottoFit || '') === want.lottoFit) {   // only the font changed: keep your position
      rec.tpl.font = want.font; rec.tpl.flip = !!S.flip; C.templates.update(rec.id, { tpl: rec.tpl }, true); return C.templates.get(rec.id); }
    if (rec) { if (rec.tpl.lottoSide === want.lottoSide && rec.tpl.px != null) want.px = (S.side && !rec.tpl.lottoRow) ? up(rec.tpl.px) : rec.tpl.px;   // keep your across-the-head position
      C.templates.update(rec.id, { tpl: want }, true); return C.templates.get(rec.id); }
    const nw = C.templates.add(TPL_NAME, 'calculator', want); C.templates.lock(nw.id); return C.templates.get(nw.id);   // locked: cannot be changed or deleted by hand
  }

  /* ---- draw date after "Fri" (own row, 10.8 mm below the numbers; follows the numbers when you move the row) ----
     Drawn on top of the finished 1-bit print, so the numbers row and cosmos.js do not change. */
  const DG = {"A":"..###..|.#...#.|#.....#|#.....#|#.....#|#######|#.....#|#.....#|#.....#|#.....#|#.....#","B":"######.|#.....#|#.....#|#.....#|#.....#|######.|#.....#|#.....#|#.....#|#.....#|######.","C":".#####.|#.....#|#......|#......|#......|#......|#......|#......|#......|#.....#|.#####.","D":"#####..|#....#.|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#....#.|#####..","E":"#######|#......|#......|#......|#......|#####..|#......|#......|#......|#......|#######","F":"#######|#......|#......|#......|#......|#####..|#......|#......|#......|#......|#......","G":".#####.|#.....#|#......|#......|#......|#..####|#.....#|#.....#|#.....#|#.....#|.#####.","J":"....###|.....#.|.....#.|.....#.|.....#.|.....#.|.....#.|.....#.|#....#.|#....#.|.####..","L":"#......|#......|#......|#......|#......|#......|#......|#......|#......|#......|#######","M":"#.....#|##...##|##...##|#.#.#.#|#.#.#.#|#..#..#|#..#..#|#.....#|#.....#|#.....#|#.....#","N":"#.....#|##....#|##....#|#.#...#|#.#...#|#..#..#|#...#.#|#...#.#|#....##|#....##|#.....#","O":".#####.|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|.#####.","P":"######.|#.....#|#.....#|#.....#|#.....#|######.|#......|#......|#......|#......|#......","R":"######.|#.....#|#.....#|#.....#|#.....#|######.|#..#...|#...#..|#...#..|#....#.|#.....#","S":".#####.|#.....#|#......|#......|#......|.#####.|......#|......#|......#|#.....#|.#####.","T":"#######|...#...|...#...|...#...|...#...|...#...|...#...|...#...|...#...|...#...|...#...","U":"#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|.#####.","V":"#.....#|#.....#|#.....#|#.....#|.#...#.|.#...#.|.#...#.|..#.#..|..#.#..|...#...|...#...","Y":"#.....#|#.....#|.#...#.|.#...#.|..#.#..|...#...|...#...|...#...|...#...|...#...|...#...","0":".#####.|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|#.....#|.#####.","1":"...#...|..##...|.#.#...|...#...|...#...|...#...|...#...|...#...|...#...|...#...|.#####.","2":".#####.|#.....#|......#|......#|.....#.|....#..|...#...|..#....|.#.....|#......|#######","3":".#####.|#.....#|......#|......#|......#|..####.|......#|......#|......#|#.....#|.#####.","4":".....#.|....##.|...#.#.|..#..#.|.#...#.|#....#.|#######|.....#.|.....#.|.....#.|.....#.","5":"#######|#......|#......|#......|######.|......#|......#|......#|......#|#.....#|.#####.","6":".#####.|#.....#|#......|#......|######.|#.....#|#.....#|#.....#|#.....#|#.....#|.#####.","7":"#######|......#|......#|.....#.|.....#.|....#..|....#..|...#...|...#...|..#....|..#....","8":".#####.|#.....#|#.....#|#.....#|#.....#|.#####.|#.....#|#.....#|#.....#|#.....#|.#####.","9":".#####.|#.....#|#.....#|#.....#|#.....#|.######|......#|......#|......#|#.....#|.#####."};
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function dateText() {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(S.date || ''); if (!m || !MON[m[2] - 1]) return '';
    return MON[m[2] - 1] + m[3] + ' ' + m[1].slice(2);
  }
  const render0 = C.render;
  C.render = function (t, word, k = 1) {
    const r = render0.apply(this, arguments), txt = t && t.lotto && t.lottoSide ? dateText() : '';
    if (!txt) return r;
    const s = (+S.tw || 80) / 80, d = 8 * k * s;                      // dots per ticket mm
    const cx = r.box.x + r.box.w / 2 - 10.8 * d;                      // across the head: 10.8 mm below the numbers
    const y0 = r.box.y + (31 - 12.75) * d, pitch = 2.5 * d;           // along the feed: starts 31 mm from the left edge
    const cw = 2.1 * d / 7, ch = 2.9 * d / 11, pen = Math.max(2, Math.round(0.36 * d));
    const dot = (x, y) => { if (x < 0 || y < 0 || x >= r.w || y >= r.h) return;
      if (t.mirror) x = r.w - 1 - x; if (t.flip) { x = r.w - 1 - x; y = r.h - 1 - y; }
      r.rows[y * r.bpr + (x >> 3)] |= 0x80 >> (x & 7); };
    [...txt].forEach((c, i) => { const g = DG[c]; if (!g) return;
      g.split('|').forEach((row, gy) => [...row].forEach((p, gx) => { if (p !== '#') return;
        const y = Math.round(y0 + i * pitch + gx * cw), x = Math.round(cx + 1.45 * d - gy * ch);   // up on the ticket = +x
        for (let a = 0; a < pen; a++) for (let b = 0; b < pen; b++) dot(x - b, y + a); })); });
    return r;
  };

  window.FVLotto = {
    dateText,
    S, save, line, template, practice, ready: fontsReady,
    set(p) { Object.assign(S, p || {}); save(); fontsReady.then(template); },
    fromList(list) { nums = (list || []).map(clean).filter(n => n !== null).slice(0, 6); return nums.slice(); },
    clear() { nums = []; },
    /* print a ticket for these numbers (default: the last list) */
    async print(list) {
      await fontsReady;
      if (list) this.fromList(list);
      if (!nums.length) return false;
      const rec = template();
      await C.fontsReady(rec.tpl);
      return C.print(rec.tpl, '');
    },
    /* render for a preview canvas (live view grid) */
    async preview(cv, list) {
      await fontsReady; const rec = template(); await C.fontsReady(rec.tpl);
      const keep = nums; nums = (list || practice()).map(clean).filter(n => n !== null).slice(0, 6);
      try { const r = C.render(rec.tpl, ''); C.paint(cv, r); return r; } finally { nums = keep; }
    }
  };
  fontsReady.then(() => { try { template(); } catch (e) {} });
})();
