/* phone.js — iPhone 16 Pro style simulator for the Atom routine preview.
 * Real screen size (393 × 852 pt), drawn at 1:1 and scaled to fit.
 * App icons are simple stand-ins, not Apple's artwork.
 *
 *   const sim = PhoneSim.mount(el);  sim.fit(width);
 *   await sim.key('cmd-space'); await sim.type('notes', 25, () => cancelled); await sim.key('return');
 */
(function (global) {
  'use strict';
  const W = 393, H = 852, BZ = 12;   // screen points, bezel
  const css = `
  .ipS{position:relative;flex:none}
  .ip{position:absolute;left:0;top:0;width:${W + BZ * 2}px;height:${H + BZ * 2}px;transform-origin:0 0;border-radius:68px;background:#0b0b0c;
    box-shadow:0 0 0 2px #46484d,0 0 0 4px #1b1c1f,0 20px 50px rgba(0,0,0,.55);padding:${BZ}px}
  .ip *{box-sizing:border-box}
  .ipScr{position:relative;width:${W}px;height:${H}px;border-radius:56px;overflow:hidden;background:#000;color:#fff;
    font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display",system-ui,sans-serif;-webkit-font-smoothing:antialiased;user-select:none}
  .ipIsl{position:absolute;left:50%;top:11px;width:126px;height:37px;border-radius:20px;background:#000;transform:translateX(-50%);z-index:50;transition:width .3s,height .3s}
  .ipSB{position:absolute;left:0;right:0;top:0;height:54px;display:flex;align-items:center;justify-content:space-between;padding:4px 34px 0 50px;z-index:40;font-size:17px;font-weight:600;letter-spacing:-.3px;pointer-events:none}
  .ipSB .r{display:flex;align-items:center;gap:6px}
  .ipHome{position:absolute;inset:0;background:radial-gradient(120% 70% at 20% 0%,#6b4ea8 0%,transparent 60%),radial-gradient(120% 80% at 100% 100%,#1f6f8b 0%,transparent 55%),linear-gradient(170deg,#2a1f4d,#101a33 60%,#0a1020);transition:transform .35s cubic-bezier(.2,.8,.3,1),filter .3s}
  .ipHome.dim{transform:scale(.94);filter:blur(10px) brightness(.7)}
  .ipWid{position:absolute;top:70px;left:27px;right:27px;display:grid;grid-template-columns:1fr 1fr;gap:22px}
  .ipW{height:158px;border-radius:22px;background:rgba(255,255,255,.14);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);padding:14px 16px;display:flex;flex-direction:column}
  .ipW small{font-size:13px;font-weight:600;opacity:.75}
  .ipGrid{position:absolute;top:268px;left:24px;right:24px;display:grid;grid-template-columns:repeat(4,1fr);row-gap:24px}
  .ipApp{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;font-weight:500;letter-spacing:-.1px;text-shadow:0 1px 2px rgba(0,0,0,.35)}
  .ipIc{width:62px;height:62px;border-radius:15px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.18)}
  .ipIc svg{width:34px;height:34px}
  .ipSearch{position:absolute;left:50%;bottom:132px;transform:translateX(-50%);height:32px;padding:0 14px;border-radius:16px;background:rgba(255,255,255,.2);
    backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);display:flex;align-items:center;gap:6px;font-size:14px;font-weight:600}
  .ipDock{position:absolute;left:12px;right:12px;bottom:12px;height:96px;border-radius:38px;background:rgba(255,255,255,.18);backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);
    display:grid;grid-template-columns:repeat(4,1fr);align-items:center;justify-items:center;padding:0 12px}
  .ipBar{position:absolute;left:50%;bottom:8px;width:139px;height:5px;border-radius:3px;background:#fff;transform:translateX(-50%);z-index:60;transition:background .2s}
  .ipBar.dark{background:#111}
  /* spotlight */
  .ipSpot{position:absolute;inset:0;z-index:20;opacity:0;pointer-events:none;transition:opacity .22s;background:rgba(0,0,0,.25)}
  .ipSpot.on{opacity:1}
  .ipSF{position:absolute;left:16px;right:16px;top:64px;display:flex;align-items:center;gap:12px;transform:translateY(-14px);transition:transform .25s cubic-bezier(.2,.8,.3,1)}
  .ipSpot.on .ipSF{transform:none}
  .ipSFi{flex:1;height:44px;border-radius:14px;background:rgba(120,120,128,.36);display:flex;align-items:center;gap:8px;padding:0 12px;font-size:17px}
  .ipSFi .ph{color:rgba(235,235,245,.6)}
  .ipCur{display:inline-block;width:2px;height:22px;border-radius:1px;background:#0a84ff;animation:ipBl 1s steps(1) infinite;margin-left:-6px}
  @keyframes ipBl{50%{opacity:0}}
  .ipSFc{font-size:17px;color:#0a84ff}
  .ipSRes{position:absolute;left:16px;right:16px;top:126px}
  .ipSH{font-size:13px;font-weight:600;color:rgba(235,235,245,.6);margin:0 4px 8px;display:flex;justify-content:space-between}
  .ipSCard{border-radius:16px;background:rgba(60,60,67,.55);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);padding:14px;display:flex;align-items:center;gap:14px;font-size:17px;font-weight:600;transition:background .15s}
  .ipSCard.hl{background:rgba(10,132,255,.55)}
  .ipSCard .sub{font-size:13px;font-weight:400;color:rgba(235,235,245,.6)}
  .ipSRow{display:grid;grid-template-columns:repeat(4,1fr);border-radius:16px;background:rgba(60,60,67,.55);padding:14px 6px}
  .ipSWeb{margin-top:10px;border-radius:16px;background:rgba(60,60,67,.55);padding:13px 14px;font-size:16px;display:flex;align-items:center;gap:12px}
  /* app */
  .ipAppV{position:absolute;inset:0;z-index:10;transform-origin:0 0;overflow:hidden;will-change:transform}
  .ipAppV.anim{transition:transform .42s cubic-bezier(.25,.9,.3,1),border-radius .42s,opacity .25s}
  .ipNav{position:absolute;left:0;right:0;top:54px;height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:17px}
  .ipCirc{width:36px;height:36px;border-radius:50%;background:rgba(120,120,128,.24);display:flex;align-items:center;justify-content:center}
  .ipTool{position:absolute;left:0;right:0;bottom:34px;height:50px;display:flex;align-items:center;justify-content:space-around;padding:0 18px}
  .ipCalcD{position:absolute;right:24px;left:24px;bottom:520px;text-align:right;font-size:84px;font-weight:300;letter-spacing:-2px;white-space:nowrap;overflow:hidden;line-height:1}
  .ipCalcX{position:absolute;right:26px;left:24px;bottom:615px;text-align:right;font-size:26px;color:rgba(235,235,245,.55);white-space:nowrap;overflow:hidden}
  .ipKeys{position:absolute;left:16px;right:16px;bottom:44px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
  .ipK{height:80px;border-radius:40px;background:#333336;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:500;transition:filter .08s,background .08s}
  .ipK.f{background:#5c5c60}.ipK.op{background:#3a3a8c}.ipK.op.f{background:#6262d0}.ipK.t{background:#5a5a5e}
  .ipHUD{position:absolute;left:50%;bottom:118px;transform:translate(-50%,8px);padding:10px 18px;border-radius:22px;background:rgba(44,44,48,.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
    font-size:17px;font-weight:600;display:flex;align-items:center;gap:8px;opacity:0;transition:opacity .15s,transform .15s;z-index:45;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.4)}
  .ipHUD.on{opacity:1;transform:translate(-50%,0)}
  .ipHUD kbd{font:600 15px -apple-system,system-ui;padding:3px 8px;border-radius:7px;background:rgba(255,255,255,.14)}
  .ipTxt .c{display:inline-block;width:2px;height:1.05em;vertical-align:-3px;border-radius:1px;animation:ipBl 1s steps(1) infinite;margin-left:1px}
  .ipBub{align-self:flex-end;max-width:75%;padding:9px 14px;border-radius:20px;background:#0a84ff;font-size:17px;line-height:1.3;margin:4px 0;white-space:pre-wrap;word-break:break-word}
  .ipBub.in{align-self:flex-start;background:#262628}
  .ipLock{position:absolute;inset:0;z-index:30;background-size:cover;background-position:center;transition:transform .45s cubic-bezier(.3,.7,.3,1),opacity .45s}
  .ipLock.gen{background:radial-gradient(120% 70% at 30% 10%,#7b5cc4 0%,transparent 60%),linear-gradient(170deg,#30245a,#0e1730 65%,#070b16)}
  .ipLock.up{transform:translateY(-100%);opacity:.6}
  .ipLock .ld{position:absolute;top:70px;left:0;right:0;text-align:center;font-size:21px;font-weight:600;opacity:.9}
  .ipLock .lt{position:absolute;top:92px;left:0;right:0;text-align:center;font-size:104px;font-weight:700;letter-spacing:-3px;line-height:1.1}
  .ipFace{position:absolute;left:50%;top:70px;transform:translateX(-50%);width:44px;height:44px;z-index:31;opacity:0;transition:opacity .2s}
  .ipFace.on{opacity:1}
  .ipLock .lb{position:absolute;bottom:52px;left:0;right:0;display:flex;justify-content:space-between;padding:0 46px}
  .ipLock .lb span{width:50px;height:50px;border-radius:50%;background:rgba(0,0,0,.35);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
  .ipRem{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:.5px solid rgba(84,84,88,.6);font-size:17px}
  .ipRem i{width:22px;height:22px;border-radius:50%;border:1.5px solid rgba(235,235,245,.35);flex:none}
  .ipTo{display:inline-block;padding:3px 9px;border-radius:12px;background:rgba(10,132,255,.25);color:#4aa3ff}
  .ipSel .tx{background:rgba(10,132,255,.4);border-radius:3px}
  .ipFlash{position:absolute;inset:0;background:#fff;z-index:70;opacity:0;pointer-events:none;transition:opacity .35s}
  .ipShot{position:absolute;left:14px;bottom:40px;width:92px;height:200px;border-radius:12px;border:3px solid #fff;z-index:69;background-size:cover;box-shadow:0 6px 18px rgba(0,0,0,.5);
    transform:scale(1.8) translate(40%,-40%);opacity:0;transition:transform .45s cubic-bezier(.2,.8,.3,1),opacity .3s;background:#222}
  .ipShot.on{transform:none;opacity:1}
  .ipBuzz{animation:ipBz .3s}
  @keyframes ipBz{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
  `;
  /* ---- simple stand-in glyphs (not Apple artwork) ---- */
  const G = {
    calc: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M7 10h8M11 6v8M20 10h8M8 22l6 6M14 22l-6 6M20 23h8M20 28h8"/></svg>',
    note: '<svg viewBox="0 0 34 34" fill="none" stroke="#7a5a00" stroke-width="2.6" stroke-linecap="round"><path d="M8 11h18M8 17h18M8 23h11"/></svg>',
    compass: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4"><circle cx="17" cy="17" r="12"/><path d="M21.5 12.5l-3 6-6 3 3-6z" fill="#fff"/></svg>',
    bubble: '<svg viewBox="0 0 34 34"><path d="M17 6c-6.6 0-12 4.3-12 9.6 0 3 1.7 5.6 4.4 7.4L8 28l5.5-3c1.1.3 2.3.4 3.5.4 6.6 0 12-4.3 12-9.8S23.6 6 17 6z" fill="#fff"/></svg>',
    flower: '<svg viewBox="0 0 34 34"><g fill="#fff" opacity=".95"><circle cx="17" cy="10" r="5"/><circle cx="24" cy="17" r="5"/><circle cx="17" cy="24" r="5"/><circle cx="10" cy="17" r="5"/></g><circle cx="17" cy="17" r="3.5" fill="#ff9f0a"/></svg>',
    cam: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4"><rect x="5" y="10" width="24" height="17" rx="4"/><circle cx="17" cy="18.5" r="5"/><path d="M12 10l2-3h6l2 3"/></svg>',
    gear: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4"><circle cx="17" cy="17" r="5"/><path d="M17 5v4M17 25v4M5 17h4M25 17h4M8.5 8.5l3 3M22.5 22.5l3 3M8.5 25.5l3-3M22.5 11.5l3-3"/></svg>',
    mail: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><rect x="5" y="9" width="24" height="17" rx="3"/><path d="M6 10l11 9 11-9"/></svg>',
    pin: '<svg viewBox="0 0 34 34"><path d="M17 5a8 8 0 0 0-8 8c0 6 8 15 8 15s8-9 8-15a8 8 0 0 0-8-8z" fill="#fff"/><circle cx="17" cy="13" r="3" fill="#34a853"/></svg>',
    clock: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="17" cy="17" r="12"/><path d="M17 10v7l5 3"/></svg>',
    phone: '<svg viewBox="0 0 34 34"><path d="M11 6l4 5-2.5 3c1.5 3 4 5.5 7 7l3-2.5 5 4-2 4c-9 0-18-9-18-18z" fill="#fff"/></svg>',
    note2: '<svg viewBox="0 0 34 34"><path d="M13 8v14.5a4 4 0 1 1-2.5-3.7V8l13-3v14.5a4 4 0 1 1-2.5-3.7V8.7z" fill="#fff"/></svg>',
    person: '<svg viewBox="0 0 34 34" fill="#fff"><circle cx="17" cy="12" r="5.5"/><path d="M6 28c1-6 5.5-9 11-9s10 3 11 9z"/></svg>',
    check: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><circle cx="9" cy="10" r="2.5" fill="#fff"/><circle cx="9" cy="17" r="2.5" fill="#fff"/><circle cx="9" cy="24" r="2.5" fill="#fff"/><path d="M15 10h12M15 17h12M15 24h12"/></svg>',
    sun: '<svg viewBox="0 0 34 34" fill="none" stroke="#ffd60a" stroke-width="2.4" stroke-linecap="round"><circle cx="17" cy="17" r="6" fill="#ffd60a"/><path d="M17 4v3M17 27v3M4 17h3M27 17h3M8 8l2 2M24 24l2 2M8 26l2-2M24 10l2-2"/></svg>',
    cal: '<svg viewBox="0 0 34 34"><text x="17" y="27" text-anchor="middle" font-size="20" font-weight="300" fill="#111" font-family="-apple-system,system-ui">4</text><text x="17" y="10" text-anchor="middle" font-size="7" font-weight="700" fill="#ff3b30" font-family="-apple-system,system-ui">FRI</text></svg>',
    book: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><path d="M6 8h8a3 3 0 0 1 3 3v16a3 3 0 0 0-3-3H6zM28 8h-8a3 3 0 0 0-3 3v16a3 3 0 0 1 3-3h8z"/></svg>',
    tv: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4"><rect x="5" y="8" width="24" height="16" rx="3"/><path d="M12 28h10"/></svg>',
    heart: '<svg viewBox="0 0 34 34"><path d="M17 28s-11-6.5-11-14a6 6 0 0 1 11-3.3A6 6 0 0 1 28 14c0 7.5-11 14-11 14z" fill="#ff375f"/></svg>',
    wallet: '<svg viewBox="0 0 34 34"><rect x="6" y="8" width="22" height="18" rx="4" fill="#fff"/><rect x="6" y="12" width="22" height="3" fill="#ff9f0a"/><rect x="6" y="16" width="22" height="3" fill="#30d158"/></svg>',
    store: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M12 25l9-16M22 25l-3-5M8 21h18"/></svg>',
    files: '<svg viewBox="0 0 34 34"><path d="M5 10a3 3 0 0 1 3-3h6l3 3h9a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#fff"/></svg>',
    find: '<svg viewBox="0 0 34 34" fill="none" stroke="#fff" stroke-width="2.4"><circle cx="17" cy="17" r="11"/><circle cx="17" cy="17" r="6"/><circle cx="17" cy="17" r="1.5" fill="#fff"/></svg>',
    short: '<svg viewBox="0 0 34 34"><path d="M10 6h10l8 8v10l-4 4H14l-8-8V10z" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg>'
  };
  const APPS = [
    ['Calculator', 'linear-gradient(#58585c,#2c2c2e)', 'calc'], ['Notes', 'linear-gradient(#fff6c2,#ffd60a)', 'note'],
    ['Safari', 'linear-gradient(#4fb6ff,#0a6cff)', 'compass'], ['Messages', 'linear-gradient(#62e07a,#25b844)', 'bubble'],
    ['Photos', 'linear-gradient(#ff7aa8,#a35cff)', 'flower'], ['Camera', 'linear-gradient(#8e8e93,#3a3a3c)', 'cam'],
    ['Settings', 'linear-gradient(#a2a2a8,#636366)', 'gear'], ['Mail', 'linear-gradient(#5ab8ff,#1a73ff)', 'mail'],
    ['Maps', 'linear-gradient(#7fe08f,#2fa84f)', 'pin'], ['Clock', 'linear-gradient(#3a3a3c,#111)', 'clock'],
    ['Weather', 'linear-gradient(#4aa8ff,#1b4fbf)', 'sun'], ['Calendar', 'linear-gradient(#fff,#f2f2f7)', 'cal'],
    ['Reminders', 'linear-gradient(#ff8a80,#ff3b30)', 'check'], ['Contacts', 'linear-gradient(#b0b0b8,#6e6e76)', 'person'],
    ['Books', 'linear-gradient(#ffb340,#ff7a00)', 'book'], ['TV', 'linear-gradient(#2c2c2e,#000)', 'tv'],
    ['Health', 'linear-gradient(#fff,#f2f2f7)', 'heart'], ['Wallet', 'linear-gradient(#2c2c2e,#000)', 'wallet'],
    ['App Store', 'linear-gradient(#4fb6ff,#0a6cff)', 'store'], ['Files', 'linear-gradient(#5ab8ff,#1a73ff)', 'files'],
    ['Find My', 'linear-gradient(#62e07a,#25b844)', 'find'], ['Shortcuts', 'linear-gradient(#ff5e8a,#5e5ce6)', 'short'],
    ['Phone', 'linear-gradient(#62e07a,#25b844)', 'phone'], ['Music', 'linear-gradient(#ff6b81,#ff2d55)', 'note2']
  ];
  const DOCK = ['Phone', 'Safari', 'Messages', 'Music'];
  const GRID = APPS.filter(a => !DOCK.includes(a[0])).slice(0, 16);
  const byName = n => APPS.find(a => a[0] === n);
  const icon = (a, size) => `<div class="ipIc" style="background:${a[1]};${size ? `width:${size}px;height:${size}px;border-radius:${size * .24}px` : ''}">${G[a[2]]}</div>`;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const escH = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

  const SB_ICONS = `<svg width="19" height="12" viewBox="0 0 19 12" fill="#fff"><rect x="0" y="8" width="3.2" height="4" rx="1"/><rect x="5" y="5.5" width="3.2" height="6.5" rx="1"/><rect x="10" y="3" width="3.2" height="9" rx="1"/><rect x="15" y="0" width="3.2" height="12" rx="1"/></svg>
    <svg width="17" height="12" viewBox="0 0 17 12" fill="#fff"><path d="M8.5 2.3c2.4 0 4.6.9 6.3 2.5l1.2-1.2A10.5 10.5 0 0 0 8.5.6 10.5 10.5 0 0 0 1 3.6l1.2 1.2a8.8 8.8 0 0 1 6.3-2.5zm0 3.4c1.5 0 2.8.5 3.9 1.5l1.2-1.2a7.3 7.3 0 0 0-10.2 0l1.2 1.2c1-1 2.4-1.5 3.9-1.5zm0 3.3c.6 0 1.1.2 1.5.6L8.5 11.1 7 9.6c.4-.4.9-.6 1.5-.6z"/></svg>
    <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="#fff" stroke-opacity=".4"/><rect x="2" y="2" width="16" height="9" rx="2.5" fill="#fff"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="#fff" fill-opacity=".45"/></svg>`;

  let clip = '';
  function mount(host) {
    if (!document.getElementById('ipCss')) { const st = document.createElement('style'); st.id = 'ipCss'; st.textContent = css; document.head.appendChild(st); }
    const wrap = document.createElement('div'); wrap.className = 'ipS';
    wrap.innerHTML = `<div class="ip"><div class="ipScr"></div></div>`;
    host.appendChild(wrap);
    const ip = wrap.querySelector('.ip'), scr = wrap.querySelector('.ipScr');
    let st = {};
    const q = s => scr.querySelector(s);

    function time() { const d = new Date(); return (d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0'); }
    function reset(opts = {}) {
      const d = new Date();
      const day = d.toLocaleDateString('en-US', { weekday: 'long' }), date = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
      scr.innerHTML = `
        <div class="ipIsl"></div>
        <div class="ipSB"><span class="t">${time()}</span><span class="r">${SB_ICONS}</span></div>
        <div class="ipHome">
          <div class="ipWid">
            <div class="ipW"><small>${day.toUpperCase()}</small><div style="font-size:46px;font-weight:300;letter-spacing:-1px;margin-top:auto">${d.getDate()}</div><small style="opacity:.6;font-weight:500">${date}</small></div>
            <div class="ipW"><small>Los Angeles</small><div style="font-size:44px;font-weight:300;margin-top:2px">68°</div><div style="margin-top:auto;font-size:13px;font-weight:600">Sunny</div><small style="opacity:.6;font-weight:500">H:72° L:55°</small></div>
          </div>
          <div class="ipGrid">${GRID.map(a => `<div class="ipApp" data-app="${a[0]}">${icon(a)}<span>${a[0]}</span></div>`).join('')}</div>
          <div class="ipSearch"><svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="#fff" stroke-width="2"><circle cx="5.5" cy="5.5" r="4.3"/><path d="M8.7 8.7L12 12"/></svg>Search</div>
          <div class="ipDock">${DOCK.map(n => `<div class="ipApp" data-app="${n}">${icon(byName(n))}</div>`).join('')}</div>
        </div>
        <div class="ipSpot"><div class="ipSF"><div class="ipSFi"><svg width="17" height="17" viewBox="0 0 13 13" fill="none" stroke="rgba(235,235,245,.6)" stroke-width="1.7"><circle cx="5.5" cy="5.5" r="4.3"/><path d="M8.7 8.7L12 12"/></svg><span class="sq"></span><span class="ipCur"></span><span class="ph">Search</span></div><span class="ipSFc">Cancel</span></div><div class="ipSRes"></div></div>
        ${opts.lock ? `<div class="ipLock${opts.lockImg ? '' : ' gen'}" ${opts.lockImg ? `style="background-image:url('${opts.lockImg}')"` : ''}>${opts.lockImg ? '' :
          `<div class="ld">${day}, ${date}</div><div class="lt">${time()}</div><div class="lb"><span></span><span></span></div>`}</div>
          <svg class="ipFace" viewBox="0 0 44 44" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M4 13V9a5 5 0 0 1 5-5h4M31 4h4a5 5 0 0 1 5 5v4M40 31v4a5 5 0 0 1-5 5h-4M13 40H9a5 5 0 0 1-5-5v-4M16 16v3M28 16v3M22 16v8h-2M16 30c3 3 9 3 12 0"/></svg>` : ''}
        <div class="ipHUD"></div>
        <div class="ipBar"></div>`;
      st = { app: null, view: null, spot: false, sq: '', calc: '', expr: '', locked: !!opts.lock, msg: '', sel: false, hist: [], redo: [] };
      spotResults();
      if (opts.lock) q('.ipSB').style.opacity = opts.lockImg ? '0' : '1';   // a screenshot has its own status bar
    }
    async function unlock() {
      if (!st.locked) return;
      const f = q('.ipFace'), l = q('.ipLock');
      f.classList.add('on'); await sleep(550);
      f.innerHTML = '<path d="M12 22l7 7 13-14" stroke="#30d158" stroke-width="3.5"/>'; await sleep(300);
      f.classList.remove('on');
      q('.ipSB').style.opacity = '1';
      l.classList.add('up'); await sleep(460);
      l.remove(); f.remove(); st.locked = false;
    }

    /* ---- spotlight ---- */
    function appFor(s) {
      s = String(s || '').trim().toLowerCase(); if (!s) return null;
      return APPS.find(a => a[0].toLowerCase().startsWith(s)) || APPS.find(a => a[0].toLowerCase().split(' ').some(w => w.startsWith(s))) || null;
    }
    function spotResults(hl) {
      const r = q('.ipSRes'); if (!r) return;
      if (!st.sq) {
        r.innerHTML = `<div class="ipSH"><span>Siri Suggestions</span></div><div class="ipSRow">${['Notes', 'Calculator', 'Messages', 'Safari'].map(n =>
          `<div class="ipApp">${icon(byName(n), 56)}<span>${n}</span></div>`).join('')}</div>`;
        return;
      }
      const a = appFor(st.sq);
      r.innerHTML = (a ? `<div class="ipSH"><span>Top Hit</span></div><div class="ipSCard${hl ? ' hl' : ''}">${icon(a, 58)}<div>${a[0]}<div class="sub">Application</div></div></div>` :
        `<div class="ipSH"><span>No apps</span></div>`) +
        `<div class="ipSWeb"><svg width="20" height="20" viewBox="0 0 13 13" fill="none" stroke="#0a84ff" stroke-width="1.6"><circle cx="5.5" cy="5.5" r="4.3"/><path d="M8.7 8.7L12 12"/></svg>Search Web for “${escH(st.sq)}”</div>`;
    }
    function spot(on) {
      st.spot = on; st.sq = '';
      const s = q('.ipSpot'); s.classList.toggle('on', on);
      q('.ipHome').classList.toggle('dim', on && !st.app);
      if (st.view) st.view.style.filter = on ? 'blur(10px) brightness(.7)' : '';
      q('.sq').textContent = ''; q('.ph').style.display = '';
      spotResults();
    }

    /* ---- apps ---- */
    function iconRect(name) {
      const el = scr.querySelector(`.ipHome [data-app="${CSS.escape(name)}"] .ipIc`);
      if (!el) return { x: W / 2 - 31, y: H / 2 - 31, w: 62, h: 62 };
      const s = scr.getBoundingClientRect(), r = el.getBoundingClientRect(), k = s.width / W;
      return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k };
    }
    function fromIcon(v, name) {
      const r = iconRect(name);
      v.style.transform = `translate(${r.x}px,${r.y}px) scale(${r.w / W},${r.h / H})`;
      v.style.borderRadius = '160px';
    }
    function appHTML(name) {
      const now = new Date().toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
      const chev = c => `<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2L2 10l8 8"/></svg>`;
      switch (name) {
        case 'Notes': return { bg: '#000', light: false, html: `
          <div class="ipNav"><span style="display:flex;align-items:center;gap:6px;color:#e5b800">${chev('#e5b800')}Notes</span><span style="display:flex;gap:10px"><span class="ipCirc"><svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="#e5b800" stroke-width="2"><path d="M8 1v11M4 5l4-4 4 4M2 9v7h12V9"/></svg></span><span class="ipCirc" style="color:#e5b800;font-weight:700">···</span></span></div>
          <div style="position:absolute;top:112px;left:0;right:0;text-align:center;font-size:13px;color:rgba(235,235,245,.5)">${now}</div>
          <div class="ipTxt" style="position:absolute;top:140px;left:20px;right:20px;font-size:17px;line-height:1.35;white-space:pre-wrap;word-break:break-word"><span class="tx"></span><span class="c" style="background:#e5b800"></span></div>
          <div class="ipTool">${['M4 6h12M4 11h12M4 16h8', 'M3 7h14v10H3zM7 7l1.5-2h3L13 7', 'M4 16l9-9 3 3-9 9H4z', 'M4 4h8M4 4v12h12v-8M10 10l6-6'].map(p => `<svg width="24" height="24" viewBox="0 0 20 20" fill="none" stroke="#e5b800" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`).join('')}</div>` };
        case 'Calculator': {
          const K = [['AC', 't'], ['±', 't'], ['%', 't'], ['÷', 'op'], ['7'], ['8'], ['9'], ['×', 'op'], ['4'], ['5'], ['6'], ['−', 'op'], ['1'], ['2'], ['3'], ['+', 'op'], ['⌫'], ['0'], ['.'], ['=', 'op']];
          return { bg: '#000', light: false, html: `<div class="ipCalcX"></div><div class="ipCalcD">0</div><div class="ipKeys">${K.map(k => `<div class="ipK ${k[1] || ''}" data-k="${k[0]}">${k[0]}</div>`).join('')}</div>` };
        }
        case 'Messages': return { bg: '#000', light: false, html: `
          <div class="ipNav" style="height:92px;flex-direction:column;justify-content:center;gap:4px;top:50px"><div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(#a0a0a8,#6c6c74);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600">J</div><div style="font-size:12px">Jordan ›</div>
            <span style="position:absolute;left:16px;top:30px">${chev('#0a84ff')}</span></div>
          <div class="msgs" style="position:absolute;top:150px;left:14px;right:14px;bottom:110px;display:flex;flex-direction:column;justify-content:flex-end"><div class="ipBub in">Pick any number</div></div>
          <div style="position:absolute;left:12px;right:12px;bottom:40px;display:flex;align-items:center;gap:10px"><span class="ipCirc" style="font-size:22px">+</span>
            <div class="ipTxt" style="flex:1;min-height:38px;border-radius:19px;border:1px solid rgba(120,120,128,.5);padding:8px 14px;font-size:17px"><span class="tx"></span><span class="c" style="background:#0a84ff"></span><span class="ph" style="color:rgba(235,235,245,.35)">iMessage</span></div></div>` };
        case 'Safari': return { bg: '#f2f2f7', light: true, html: `
          <div class="pg" style="position:absolute;top:60px;left:20px;right:20px;bottom:130px;color:#111;font-size:15px"><div style="font-size:28px;font-weight:700;margin:40px 0 18px">Start Page</div><div style="color:#6c6c70">Favorites</div></div>
          <div style="position:absolute;left:12px;right:12px;bottom:40px;height:50px;border-radius:25px;background:rgba(255,255,255,.95);box-shadow:0 4px 18px rgba(0,0,0,.15);display:flex;align-items:center;gap:8px;padding:0 18px;color:#111;font-size:17px">
            <svg width="16" height="16" viewBox="0 0 13 13" fill="none" stroke="#8e8e93" stroke-width="1.7"><circle cx="5.5" cy="5.5" r="4.3"/><path d="M8.7 8.7L12 12"/></svg>
            <span class="ipTxt" style="flex:1;white-space:nowrap;overflow:hidden"><span class="tx"></span><span class="c" style="background:#0a84ff"></span><span class="ph" style="color:#8e8e93">Search or enter website</span></span></div>` };
        case 'Reminders': return { bg: '#000', light: false, html: `
          <div class="ipNav"><span style="display:flex;align-items:center;gap:6px;color:#0a84ff">${chev('#0a84ff')}Lists</span><span class="ipCirc" style="color:#0a84ff;font-weight:700">···</span></div>
          <div style="position:absolute;top:104px;left:20px;font-size:34px;font-weight:700;color:#0a84ff">Reminders</div>
          <div class="rl" style="position:absolute;top:160px;left:20px;right:20px"><div class="ipRem"><i></i><span>Buy cards</span></div></div>
          <div style="position:absolute;left:20px;bottom:44px;color:#0a84ff;font-size:17px;font-weight:600">⊕ New Reminder</div>` };
        default: {
          const a = byName(name) || ['App', '#333', 'gear'];
          return { bg: '#000', light: false, html: `
            <div style="position:absolute;top:100px;left:20px;font-size:34px;font-weight:700">${escH(name)}</div>
            <div style="position:absolute;top:170px;left:0;right:0;display:flex;justify-content:center;opacity:.9">${icon(a, 90)}</div>
            <div class="ipTxt" style="position:absolute;top:300px;left:20px;right:20px;min-height:44px;border-radius:12px;background:#1c1c1e;padding:11px 14px;font-size:17px;white-space:pre-wrap;word-break:break-word"><span class="tx"></span><span class="c" style="background:#0a84ff"></span></div>` };
        }
      }
    }
    async function openApp(name) {
      if (st.view) { st.view.remove(); st.view = null; }
      const def = appHTML(name);
      const v = document.createElement('div');
      v.className = 'ipAppV';
      v.style.background = def.bg; v.style.color = def.light ? '#111' : '#fff';
      v.innerHTML = def.html;
      fromIcon(v, name); v.style.opacity = '.4';
      scr.insertBefore(v, q('.ipSpot'));
      st.app = name; st.view = v; st.calc = ''; st.expr = '';
      q('.ipSB').style.color = def.light ? '#111' : '#fff';
      q('.ipSB').querySelectorAll('svg [fill="#fff"]').forEach(e => e.setAttribute('fill', def.light ? '#111' : '#fff'));
      q('.ipBar').classList.toggle('dark', def.light);
      q('.ipHome').classList.remove('dim');
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      v.classList.add('anim'); v.style.transform = 'none'; v.style.borderRadius = '56px'; v.style.opacity = '1';
      await sleep(430);
      v.style.borderRadius = '0';
    }
    async function goHome() {
      if (st.spot) spot(false);
      const v = st.view, name = st.app;
      st.app = null; st.view = null;
      q('.ipSB').querySelectorAll('svg [fill="#111"]').forEach(e => e.setAttribute('fill', '#fff'));
      q('.ipSB').style.color = '#fff'; q('.ipBar').classList.remove('dark');
      if (!v) return;
      v.style.borderRadius = '56px';
      fromIcon(v, name); v.style.opacity = '0';
      await sleep(420); v.remove();
    }

    /* ---- new note / message / tab / reminder ---- */
    function addRem() {
      const l = st.view.querySelector('.rl'); const r = document.createElement('div');
      r.className = 'ipRem cur'; r.innerHTML = '<i></i><span></span><b class="c" style="display:inline-block;width:2px;height:1.05em;background:#0a84ff;margin-left:-10px;animation:ipBl 1s steps(1) infinite"></b>';
      l.querySelectorAll('.ipRem .c').forEach(c => c.remove()); l.appendChild(r);
    }
    function newItem(k) {
      if (!st.view) return;
      if (st.app === 'Notes' && k === 'cmd-n') {
        const t = txtEl(); if (!t) return; t.style.transition = 'opacity .12s'; t.style.opacity = '0';
        setTimeout(() => { setText(''); t.style.opacity = '1'; }, 130); return;
      }
      if (st.app === 'Messages' && k === 'cmd-n') {
        st.view.querySelector('.ipNav').innerHTML = `<div style="position:absolute;left:0;right:0;top:4px;text-align:center;font-size:17px;font-weight:600">New Message</div><span style="position:absolute;right:16px;top:4px;color:#0a84ff">Cancel</span>
          <div style="position:absolute;left:0;right:0;top:44px;border-bottom:.5px solid rgba(84,84,88,.6);padding:10px 16px;font-size:17px;text-align:left"><span style="color:rgba(235,235,245,.6)">To: </span><span class="toTx"></span><span class="c" style="display:inline-block;width:2px;height:1.05em;background:#0a84ff;vertical-align:-3px;animation:ipBl 1s steps(1) infinite"></span></div>`;
        st.view.querySelector('.ipNav').style.cssText = 'position:absolute;left:0;right:0;top:54px;height:96px';
        st.view.querySelector('.msgs').innerHTML = ''; setText(''); st.msg = 'to'; return;
      }
      if (st.app === 'Safari' && k === 'cmd-t') {
        st.view.querySelector('.pg').innerHTML = '<div style="font-size:28px;font-weight:700;margin:40px 0 18px">New Tab</div><div style="color:#6c6c70">Favorites</div>';
        setText(''); return;
      }
      if (st.app === 'Reminders' && k === 'cmd-n') { addRem(); return; }
      setText('');
    }

    /* ---- text ---- */
    function txtEl() { return st.view ? st.view.querySelector('.ipTxt') : null; }
    function addText(ch) {
      if (!st.view) return;
      if (st.sel && !st._inSet) { setSel(false); st._inSet = true; setText(''); st._inSet = false; }
      if (st.app === 'Calculator') return calcKey(ch);
      if (st.app === 'Messages' && st.msg === 'to') { const t = st.view.querySelector('.toTx'); t.textContent += ch; return; }
      if (st.app === 'Reminders') { const r = st.view.querySelector('.ipRem.cur span'); if (r) r.textContent += ch; return; }
      const t = txtEl(); if (!t) return;
      const tx = t.querySelector('.tx'), ph = t.querySelector('.ph');
      if (ph) ph.style.display = 'none';
      tx.textContent += ch;
      if (st.app === 'Notes') {   // first line = bold title, like Notes
        const s = tx.textContent, i = s.indexOf('\n');
        tx.innerHTML = '<b style="font-size:28px;line-height:1.2">' + escH(i < 0 ? s : s.slice(0, i)) + '</b>' + (i < 0 ? '' : escH(s.slice(i)));
        tx.dataset.raw = s;
      }
    }
    function rawText() { const t = txtEl(); if (!t) return ''; const tx = t.querySelector('.tx'); return tx.dataset.raw ?? tx.textContent; }
    function setText(s) {
      const t = txtEl(); if (!t) return; const tx = t.querySelector('.tx'); tx.textContent = ''; delete tx.dataset.raw;
      const was = st._inSet; st._inSet = true;
      for (const ch of s) addText(ch);
      st._inSet = was;
      if (!s) { const ph = t.querySelector('.ph'); if (ph) ph.style.display = ''; }
    }
    /* calculator */
    const CK = { '*': '×', 'x': '×', '/': '÷', '-': '−', '+': '+', '=': '=', '.': '.', '\n': '=', '\b': '⌫' };
    function calcKey(ch) {
      const k = /[0-9]/.test(ch) ? ch : CK[ch.toLowerCase()];
      if (!k) return;
      const kEl = st.view.querySelector(`[data-k="${k}"]`);
      if (kEl) { kEl.classList.add('f'); setTimeout(() => kEl.classList.remove('f'), 110); }
      const D = st.view.querySelector('.ipCalcD'), X = st.view.querySelector('.ipCalcX');
      if (k === '=') {
        const ex = (st.expr + st.calc).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        let r = '';
        try { if (/^[0-9.+\-*/]+$/.test(ex)) { r = Function('"use strict";return (' + ex + ')')(); r = Number.isFinite(r) ? String(+r.toFixed(8)) : 'Error'; } } catch (e) { r = 'Error'; }
        X.textContent = st.expr + st.calc; st.calc = r; st.expr = ''; D.textContent = r || '0'; return;
      }
      if (k === '⌫') { st.calc = st.calc.slice(0, -1); D.textContent = st.calc || '0'; return; }
      if ('+−×÷'.includes(k)) { st.expr += (st.calc || '0') + k; X.textContent = st.expr; st.calc = ''; D.textContent = '0'; return; }
      st.calc += k; D.textContent = st.calc.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    /* ---- HUD ---- */
    let hudT = 0;
    function hud(html) { const h = q('.ipHUD'); h.innerHTML = html; h.classList.add('on'); clearTimeout(hudT); hudT = setTimeout(() => h.classList.remove('on'), 800); }
    const kbd = k => k.split('-').map(p => `<kbd>${({ cmd: '⌘', command: '⌘', shift: '⇧', alt: '⌥', option: '⌥', ctrl: '⌃', control: '⌃', return: 'return ⏎', enter: 'return ⏎', space: 'space', backspace: '⌫', delete: '⌫', tab: 'tab ⇥', escape: 'esc', up: '↑', down: '↓', left: '←', right: '→' })[p] || p.toUpperCase()}</kbd>`).join('');

    /* ---- selection, clipboard, undo ---- */
    function setSel(on) {
      st.sel = on;
      const t = txtEl(); if (t) t.classList.toggle('ipSel', on);
      if (st.spot) { const e = q('.sq'); if (e) e.style.background = on ? 'rgba(10,132,255,.45)' : ''; }
    }
    function snap() { if (st.view && st.app !== 'Calculator') { st.hist.push(rawText()); if (st.hist.length > 50) st.hist.shift(); st.redo = []; } }
    function replaceSel(s) { if (st.sel) { setSel(false); setText(''); } }
    async function edit(k) {
      if (k === 'cmd-a') { setSel(true); return true; }
      if (k === 'cmd-c') { const s = st.spot ? st.sq : rawText(); if (st.sel && s) { clip = s; hud('Copied'); } else hud('Nothing selected'); return true; }
      if (k === 'cmd-x') { if (st.sel) { if (st.spot) { clip = st.sq; st.sq = ''; q('.sq').textContent = ''; spotResults(); } else { clip = rawText(); snap(); setText(''); } setSel(false); hud('Cut'); } else hud('Nothing selected'); return true; }
      if (k === 'cmd-v') {
        if (!clip) { hud('Clipboard is empty'); return true; }
        if (st.spot) { if (st.sel) { st.sq = ''; setSel(false); } st.sq += clip; q('.sq').textContent = st.sq; q('.ph').style.display = 'none'; spotResults(); return true; }
        if (!st.view) return true;
        snap(); replaceSel(); for (const ch of clip) addText(ch); return true;
      }
      if (k === 'cmd-z') { if (st.hist.length) { st.redo.push(rawText()); setText(st.hist.pop()); } setSel(false); return true; }
      if (k === 'cmd-shift-z') { if (st.redo.length) { st.hist.push(rawText()); setText(st.redo.pop()); } return true; }
      if (k === 'alt-backspace') { snap(); setText(rawText().replace(/\S+\s*$|\s+$/, '')); return true; }
      if (k === 'cmd-backspace') { snap(); const s = rawText(), i = s.lastIndexOf('\n'); setText(i < 0 ? '' : s.slice(0, i + 1)); return true; }
      if (k === 'cmd-shift-3' || k === 'cmd-shift-4') {
        const f = document.createElement('div'); f.className = 'ipFlash'; scr.appendChild(f);
        requestAnimationFrame(() => { f.style.transition = 'none'; f.style.opacity = '.9'; requestAnimationFrame(() => { f.style.transition = ''; f.style.opacity = '0'; }); });
        const th = document.createElement('div'); th.className = 'ipShot';
        th.style.background = st.view ? st.view.style.background : '#2a1f4d'; scr.appendChild(th);
        await sleep(60); th.classList.add('on'); hud('Screenshot');
        setTimeout(() => { th.style.opacity = '0'; setTimeout(() => { th.remove(); f.remove(); }, 400); }, 1600);
        return true;
      }
      if (k === 'cmd-l') { hud('Address bar'); return true; }
      if (k === 'cmd-tab') { hud('App switcher'); return true; }
      if (k === 'cmd-f') { hud('Find in app'); return true; }
      if (k === 'cmd-w') {
        if (st.app === 'Safari' && st.view) {
          const pg = st.view.querySelector('.pg'); pg.style.transition = 'transform .25s, opacity .25s'; pg.style.transform = 'scale(.85)'; pg.style.opacity = '0';
          setTimeout(() => { pg.innerHTML = '<div style="font-size:28px;font-weight:700;margin:40px 0 18px">Start Page</div><div style="color:#6c6c70">Favorites</div>'; pg.style.transform = ''; pg.style.opacity = '1'; }, 260);
          setText(''); hud('Tab closed');
        } else hud('Close');
        return true;
      }
      if (k === 'cmd-up' || k === 'cmd-down' || /^(alt|cmd|shift)-(left|right)$/.test(k) || /^(left|right|up|down)$/.test(k)) { setSel(false); return true; }
      return false;
    }

    /* ---- public ---- */
    async function key(k) {
      k = String(k || '').toLowerCase();
      hud(kbd(k));
      if (st.locked) { hud('Locked'); return; }
      if (k === 'cmd-space') { if (st.spot) spot(false); else spot(true); await sleep(120); return; }
      if (k === 'cmd-h') { await goHome(); return; }
      if (k === 'escape') { if (st.spot) spot(false); return; }
      if (k === 'return' || k === 'enter') {
        if (st.spot) {
          const a = appFor(st.sq);
          spotResults(true); await sleep(160);
          spot(false);
          if (a) await openApp(a[0]); else hud('No app found');
          return;
        }
        if (st.app === 'Calculator') return calcKey('=');
        if (st.app === 'Messages' && st.msg === 'to') {
          const t = st.view.querySelector('.toTx'); if (t.textContent) t.innerHTML = '<span class="ipTo">' + escH(t.textContent) + '</span>';
          st.msg = 'body'; return;
        }
        if (st.app === 'Reminders') { const c = st.view.querySelector('.ipRem.cur'); if (c && c.textContent) { c.classList.remove('cur'); addRem(); } return; }
        if (st.app === 'Messages') {
          const s = rawText(); if (!s) return;
          const b = document.createElement('div'); b.className = 'ipBub'; b.textContent = s;
          st.view.querySelector('.msgs').appendChild(b); setText(''); return;
        }
        if (st.app === 'Safari') {
          const s = rawText(); if (!s) return;
          const nt = /^(?:https?:\/\/)?([^\/]+)\/([^\/?]+)\/publish\?message=(.*)$/i.exec(s);
          st.view.querySelector('.pg').innerHTML = `<div style="height:3px;background:#0a84ff;width:0;transition:width .5s" class="ld"></div>` + (nt ?
            `<div style="margin-top:60px;text-align:center"><div style="font-size:44px">✓</div><div style="font-size:22px;font-weight:700;margin:8px 0 6px">Sent to ntfy</div><div style="color:#6c6c70;font-size:14px">${escH(nt[1])} · ${escH(nt[2])}</div><div style="margin-top:18px;padding:12px;border-radius:12px;background:#fff;font-size:15px;text-align:left;box-shadow:0 1px 4px rgba(0,0,0,.08)">${escH((() => { try { return decodeURIComponent(nt[3].replace(/\+/g, ' ')); } catch (e) { return nt[3]; } })())}</div></div>` :
            (/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(s) ? `<div style="margin-top:40px;color:#6c6c70;font-size:13px">${escH(s.replace(/^https?:\/\//, '').split('/')[0])}</div><div style="font-size:24px;font-weight:700;margin:6px 0 14px">Website</div><div style="height:120px;border-radius:14px;background:#e5e5ea"></div><div style="height:12px;width:80%;border-radius:6px;background:#e5e5ea;margin-top:14px"></div><div style="height:12px;width:60%;border-radius:6px;background:#e5e5ea;margin-top:10px"></div>` : `<div style="font-size:22px;font-weight:700;margin:30px 0 10px">${escH(s)}</div><div style="color:#6c6c70">Search results</div>`));
          requestAnimationFrame(() => { const l = st.view.querySelector('.ld'); if (l) l.style.width = '100%'; });
          setText(''); return;
        }
        addText('\n'); return;
      }
      if (k === 'backspace' || k === 'delete') {
        if (st.spot) { st.sq = st.sq.slice(0, -1); q('.sq').textContent = st.sq; q('.ph').style.display = st.sq ? 'none' : ''; spotResults(); return; }
        if (st.app === 'Calculator') return calcKey('\b');
        snap();
        if (st.sel) { setSel(false); setText(''); return; }
        setText(rawText().slice(0, -1)); return;
      }
      if (k === 'cmd-n' || k === 'cmd-t') { setSel(false); newItem(k); return; }
      if (await edit(k)) return;
    }
    async function type(str, msPerChar, cancelled) {
      if (st.spot && st.sel) { st.sq = ''; setSel(false); }
      else if (st.view && str) snap();
      for (const ch of String(str)) {
        if (cancelled && cancelled()) return;
        if (st.spot) { st.sq += ch; q('.sq').textContent = st.sq; q('.ph').style.display = 'none'; spotResults(); }
        else addText(ch);
        await sleep(msPerChar);
      }
    }
    function buzz() { ip.classList.remove('ipBuzz'); void ip.offsetWidth; ip.classList.add('ipBuzz'); }
    function fit(width) {
      const k = width / (W + BZ * 2);
      ip.style.transform = `scale(${k})`;
      wrap.style.width = width + 'px'; wrap.style.height = ((H + BZ * 2) * k) + 'px';
    }
    setInterval(() => { const t = scr.querySelector('.ipSB .t'); if (t) t.textContent = time(); }, 15000);
    reset(); fit(220);
    return { el: wrap, reset, unlock, key, type, hud, buzz, fit, appFor, setClip(t) { clip = String(t || ''); }, get clip() { return clip; }, get app() { return st.app; }, get spot() { return st.spot; } };
  }

  global.PhoneSim = { mount, APPS: APPS.map(a => a[0]), W, H, BZ };
})(window);
