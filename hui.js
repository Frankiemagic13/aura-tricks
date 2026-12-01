/* Soft dark settings look ("H") with tabs, shared by all trick pages.
   Use: <div id="sheet" data-hui='{"tabs":[{"n":"PIN","i":"pin","s":["Equation","Passcode"]}, ...]}'>
   - Each .lbl starts a section. A section goes to the first tab whose "s" list has a word that starts the .lbl text.
     An element with data-tab="Name" goes to that tab directly. Sections that match no tab go to the last tab.
   - The .lbl and the .grp / .seg right after it become one card.
   - The Done button in .shead / .hd moves to the new header, so its handlers stay. */
(function(){
const ICONS={
lab:'<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
magic:'<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M3 21l9-9M12.2 6.2 11 5"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><path d="M12 17h.01"/>',
pin:'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
unlock:'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 7.5-2"/>',
inject:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
peek:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
look:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2 0-1.5-1-2 0-3s4 1 5-2"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
calc:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
light:'<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
routine:'<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
buttons:'<rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="8" cy="12" r="1.5"/><circle cx="16" cy="12" r="1.5"/>',
sensor:'<path d="M5 12a7 7 0 0 1 14 0"/><path d="M8.5 12a3.5 3.5 0 0 1 7 0"/><circle cx="12" cy="16" r="1.5"/>',
phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
log:'<path d="M4 6h16M4 12h16M4 18h10"/>',
power:'<path d="M12 3v8.5"/><path d="M6.4 6.6a8 8 0 1 0 11.2 0"/>',
music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
vanish:'<path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6z"/><path d="M18 14l.8 2.2 2.2.8-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z"/>',
print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
volume:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/>',
people:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2a5 5 0 0 1 5.5 5.8"/>',
more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'};
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[n]||ICONS.more)+'</svg>';
const CSS=`
.hui .hui-help{margin:16px 0 0;border-radius:22px;background:var(--hb);box-shadow:8px 8px 18px var(--hd),-8px -8px 18px var(--hl);padding:6px 18px 14px;color:var(--ht);font-size:14px;line-height:1.45}
.hui .hui-help h4{font-size:12px;font-weight:700;color:var(--ha);text-transform:uppercase;letter-spacing:.3px;margin:14px 0 4px}
.hui .hui-help p{margin:4px 0;color:var(--ht)}.hui .hui-help ol,.hui .hui-help ul{margin:4px 0 4px 20px;padding:0}.hui .hui-help li{margin:3px 0}
.hui .hui-help b{color:#fff}.hui .hui-help .glist>div{display:flex;align-items:flex-start;gap:10px;margin:8px 0}.hui .hui-help .g{flex:none;width:34px;height:34px;border-radius:50%;background:#2c2c2e;color:#fff;display:inline-flex;align-items:center;justify-content:center}.hui .hui-help .g svg{width:18px;height:18px;color:#fff}.hui .hui-help .g{font:700 15px -apple-system;color:#fff}.hui .hui-help .glist>div>span:last-child{padding-top:6px}.hui .hui-help small{color:var(--hm);font-size:12.5px}
.hui{--hb:#1e2026;--hd:#121318;--hl:#2a2d35;--ht:#e9eaee;--hm:#7d818c;--ha:#ff9f0a;
  background:var(--hb)!important;color:var(--ht)!important;font-family:-apple-system,system-ui,"SF Pro Text","Helvetica Neue",sans-serif}
#sheet.hui{top:0!important;bottom:0!important;left:0!important;right:0!important;max-height:none!important;height:auto!important;max-width:none!important;margin:0!important;
  border-radius:0!important;padding:0 0 calc(env(safe-area-inset-bottom) + 30px)!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;box-shadow:none!important}
.hui .grab,.hui>.shead,.hui>.hd,.hui>h1{display:none!important}
.hui .hui-top{position:sticky;top:0;z-index:3;background:var(--hb);padding:calc(env(safe-area-inset-top) + 14px) 18px 8px}
.hui .hui-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
.hui .hui-title{font-size:28px;font-weight:700;letter-spacing:.2px;color:var(--ht);line-height:1.1}
.hui .hui-sub{font-size:14px;font-weight:600;color:var(--ha);margin-top:3px;letter-spacing:.2px}
.hui .hui-done{padding:8px 16px!important;width:auto!important;border-radius:18px!important;border:0!important;background:var(--hb)!important;color:var(--ha)!important;
  box-shadow:4px 4px 10px var(--hd),-4px -4px 10px var(--hl)!important;font:600 15px -apple-system,system-ui!important;text-align:center!important;height:auto!important}
.hui .hui-tabs{display:flex;gap:8px;padding:12px 0 8px}
.hui .hui-tabs button{flex:1;min-width:0;height:62px;border-radius:19px;border:0;background:var(--hb);box-shadow:5px 5px 12px var(--hd),-5px -5px 12px var(--hl);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:700 11px -apple-system,system-ui;color:var(--hm);padding:0 2px;
  transition:box-shadow .15s,color .15s}
.hui .hui-tabs button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.hui .hui-tabs button.on{box-shadow:inset 4px 4px 9px var(--hd),inset -4px -4px 9px var(--hl);color:var(--ha)}
.hui .hui-tabs svg{width:21px;height:21px}
.hui .hui-pane{display:none;padding:2px 16px 10px}.hui .hui-pane.on{display:block}
.hui .hui-card{margin:16px 0 0;border-radius:22px;background:var(--hb);box-shadow:8px 8px 18px var(--hd),-8px -8px 18px var(--hl);padding:4px 0 6px;overflow:hidden}
.hui .lbl{font-size:12px!important;font-weight:700!important;color:var(--hm)!important;text-transform:uppercase!important;letter-spacing:.3px;margin:18px 4px 6px!important}
.hui .hui-card>.lbl{margin:10px 18px 2px!important}
.hui .grp{background:transparent!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
.hui .r{min-height:48px;padding:0 18px!important;font-size:16px!important;color:var(--ht)}
.hui .r+.r::before{display:none!important}
.hui .note,.hui .snote{font-size:13px!important;color:var(--hm)!important;margin:10px 6px 0!important;line-height:1.4!important}
.hui .r select{color:#8d919c!important;font-size:16px!important;background:none!important;-webkit-appearance:none!important;appearance:none!important;direction:ltr!important;text-align:right!important;text-align-last:right;max-width:62%;border:0!important;outline:none}
.hui .r select option{color:#000}
.hui .r input[type=text],.hui .r input[type=number],.hui .r input:not([type]),.hui .r input.tx,.hui .r input[inputmode]{color:var(--ht)!important;font-size:16px!important;background:none!important}
.hui input[type=checkbox]{-webkit-appearance:none!important;appearance:none!important;width:51px!important;height:31px!important;min-width:51px;border-radius:16px!important;margin:0!important;
  background:#16171c!important;box-shadow:inset 2px 2px 5px #0c0d10,inset -2px -2px 5px #262931!important;position:relative!important;transform:none!important;cursor:pointer;flex:none;
  transition:background .2s,box-shadow .2s;outline:none;border:0!important}
.hui input[type=checkbox]::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.35);transition:left .2s}
.hui input[type=checkbox]:checked{background:var(--ha)!important;box-shadow:0 0 12px rgba(255,159,10,.35)!important}
.hui input[type=checkbox]:checked::after{left:22px}
.hui input[type=checkbox]:disabled{opacity:.4}
.hui .sbtn,.hui .btn{color:var(--ha)!important;font-weight:600!important;font-size:16px!important;background:none!important;border:0!important}
.hui .seg{background:var(--hb)!important;border-radius:14px!important;padding:4px!important;margin:8px 14px!important;box-shadow:inset 3px 3px 7px var(--hd),inset -3px -3px 7px var(--hl)}
.hui>.hui-pane>.seg,.hui .hui-pane>.seg{margin:14px 0 4px!important}
.hui .seg button{color:var(--hm)!important;font-weight:600!important;border-radius:11px!important}
.hui .seg button.on{background:var(--hb)!important;color:var(--ha)!important;box-shadow:3px 3px 7px var(--hd),-3px -3px 7px var(--hl)!important}
.hui .val,.hui .dim{color:#8d919c!important}
.hui .step button{background:var(--hb)!important;color:var(--ha)!important;box-shadow:3px 3px 7px var(--hd),-3px -3px 7px var(--hl)!important;border:0!important}
main.hui{padding-top:0!important;max-width:560px!important;min-height:100vh}
.hui .card{background:var(--hb)!important;border-radius:22px!important;box-shadow:8px 8px 18px var(--hd),-8px -8px 18px var(--hl)!important;margin:16px 0 0;padding:14px 18px!important}
.hui .card small{color:var(--hm)!important}
.hui .card .row{font-size:16px!important;min-height:40px}
.hui .card select,.hui .card input:not([type=checkbox]){background:var(--hb)!important;color:var(--ht)!important;border-radius:10px!important;box-shadow:inset 2px 2px 5px var(--hd),inset -2px -2px 5px var(--hl)}
.hui .hui-pane>button{display:block;width:100%;margin:14px 0 0;height:52px;border-radius:18px!important;border:0;background:var(--hb)!important;color:var(--ha)!important;
  font:600 17px -apple-system,system-ui!important;box-shadow:6px 6px 14px var(--hd),-6px -6px 14px var(--hl)!important}
.hui .hui-pane>button:active{box-shadow:inset 4px 4px 9px var(--hd),inset -4px -4px 9px var(--hl)!important}
.hui .hui-pane>small{display:block;margin:12px 6px 0;color:var(--hm)!important}
.hui .dot{box-shadow:0 0 6px currentColor}
/* list ("v":"list"): tabs from top to bottom; a tap rolls out the tab's settings under it */
.hui .hui-acc{display:flex;align-items:center;gap:14px;width:calc(100% - 32px);height:58px;margin:14px 16px 0;padding:0 16px 0 18px;border-radius:19px;border:0;background:var(--hb);
  box-shadow:5px 5px 12px var(--hd),-5px -5px 12px var(--hl);color:var(--ht);font:600 17px -apple-system,system-ui;text-align:left;transition:box-shadow .2s,color .2s}
.hui .hui-acc>svg:first-child{width:22px;height:22px;color:var(--hm);flex:none;transition:color .2s}
.hui .hui-acc span{flex:1}
.hui .hui-acc .hui-chev{width:18px;height:18px;color:var(--hm);flex:none;transition:transform .3s cubic-bezier(.3,1.4,.5,1),color .2s}
.hui .hui-acc.on{box-shadow:inset 4px 4px 9px var(--hd),inset -4px -4px 9px var(--hl);color:var(--ha)}
.hui .hui-acc.on svg{color:var(--ha)!important}.hui .hui-acc.on .hui-chev{transform:rotate(90deg)}
.hui-list .hui-pane{padding-bottom:6px}
.hui-list .hui-top{padding-bottom:4px}
`;
function norm(t){return String(t||'').replace(/\s+/g,' ').trim().toLowerCase()}
function build(box){
  if(box.classList.contains('hui'))return;
  let cfg={};try{cfg=JSON.parse(box.getAttribute('data-hui')||'{}')}catch(e){}
  const H=!!cfg.h;
  const tabs=(cfg.tabs||[]).map(t=>({n:t.n,i:t.i||'more',s:(t.s||[]).map(norm),x:!!t.x,el:null,btn:null}));
  /* a page with a data-tab="Help" card gets a Help tab at the end */
  if(box.querySelector('[data-tab="Help"]')&&!tabs.some(t=>norm(t.n)==='help'))tabs.push({n:'Help',i:'help',s:[],x:true,el:null,btn:null});
  if(!tabs.length)tabs.push({n:'Settings',i:'more',s:[]});
  if(!document.getElementById('hui-css')){const st=document.createElement('style');st.id='hui-css';st.textContent=CSS;document.head.appendChild(st)}
  /* 1. card = .lbl + the .grp / .seg right after it */
  box.querySelectorAll('.lbl').forEach(l=>{
    const n=l.nextElementSibling;if(!n||!(n.classList.contains('grp')||n.classList.contains('seg')))return;
    const c=document.createElement('div');c.className='hui-card';l.parentNode.insertBefore(c,l);c.appendChild(l);
    let x=c.nextElementSibling;while(x&&(x.classList.contains('grp')||x.classList.contains('seg'))){const nx=x.nextElementSibling;c.appendChild(x);x=nx}});
  /* 2. sections from the top-level children */
  const head=box.querySelector(':scope>.shead,:scope>.hd,:scope>h1');
  const kids=[...box.children].filter(e=>!e.matches('.grab,.shead,.hd,script,style,input[type=file]')&&e!==head);
  const secs=[];let cur=null,lead=[];
  const titleOf=e=>{const l=e.matches('.lbl')?e:e.querySelector('.lbl');return l?norm(l.textContent):null};
  kids.forEach(e=>{
    const t=e.getAttribute('data-tab')?'#'+e.getAttribute('data-tab'):titleOf(e);
    if(t!=null&&(e.matches('.lbl,.hui-card')||e.getAttribute('data-tab')||!cur)){cur={t,els:lead.concat([e])};lead=[];secs.push(cur)}
    else if(cur)cur.els.push(e);else lead.push(e)});
  if(lead.length){if(secs.length)secs[0].els=lead.concat(secs[0].els);else secs.push({t:'',els:lead})}
  /* 3. header + tabs + panes */
  const top=document.createElement('div');top.className='hui-top';
  const row=document.createElement('div');row.className='hui-row';
  const tw=document.createElement('div');const title=document.createElement('div');title.className='hui-title';title.textContent=cfg.title||document.title||'Settings';
  const sub=document.createElement('div');sub.className='hui-sub';tw.appendChild(title);tw.appendChild(sub);row.appendChild(tw);
  const done=head&&head.querySelector('button');
  if(done){done.classList.add('hui-done');row.appendChild(done)}
  top.appendChild(row);
  const lst=cfg.v==='list'&&tabs.length>1;
  const bar=document.createElement('div');bar.className='hui-tabs';if(tabs.length>1&&!lst)top.appendChild(bar);
  box.insertBefore(top,box.firstChild);
  tabs.forEach((t,i)=>{
    if(lst){t.btn=document.createElement('button');t.btn.type='button';t.btn.className='hui-acc';
      t.btn.innerHTML=svg(t.i)+'<span>'+t.n+'</span><svg class="hui-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
      box.appendChild(t.btn)}
    t.el=document.createElement('div');t.el.className='hui-pane';box.appendChild(t.el);
    if(!lst){t.btn=document.createElement('button');t.btn.type='button';t.btn.innerHTML=svg(t.i)+'<span>'+t.n+'</span>';bar.appendChild(t.btn)}
    t.btn.addEventListener('click',()=>lst?toggle(i):show(i))});
  secs.forEach(s=>{
    let tab=null;
    if(s.t&&s.t[0]==='#')tab=tabs.find(t=>norm(t.n)===norm(s.t.slice(1)));
    if(!tab&&s.t)tab=tabs.find(t=>t.s.some(w=>s.t.startsWith(w)));
    (tab||tabs.filter(t=>!t.x).pop()||tabs[tabs.length-1]).el.append(...s.els)});
  if(!cfg.ver){const vn=[...box.querySelectorAll('.note,.snote,small')].map(e=>e.textContent.trim()).find(t=>/^[\w ]+ v\d+$/.test(t));if(vn)cfg.ver=vn.split(' ').pop()}
  const KEY='hui-tab:'+location.pathname;
  const subOf=i=>i<0?(cfg.ver||''):tabs.length>1?tabs[i].n+(cfg.ver?'  ·  '+cfg.ver:''):(cfg.ver||tabs[0].n);
  function show(i){tabs.forEach((t,j)=>{t.el.classList.toggle('on',i===j);t.btn.classList.toggle('on',i===j)});
    sub.textContent=subOf(i);box.scrollTop=0;try{localStorage.setItem(KEY,String(i))}catch(e){}}
  /* roll out the cards of a pane (style: HUI.rollStyle or cfg.roll: unroll, drop, rise, side, none) */
  let rollA=[];
  function roll(pane){rollA.forEach(a=>{try{a.cancel()}catch(e){}});rollA=[];
    const st=window.HUI&&HUI.rollStyle||cfg.roll||'unroll';if(st==='none'||!pane.animate)return;
    [...pane.children].filter(e=>e.offsetParent!==null).forEach((el,n)=>{const d=60+n*70;let k,o={duration:420,delay:d,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'};
      if(st==='unroll'){
        k=[{clipPath:'inset(-30px -30px 100% -30px)',opacity:.4},{clipPath:'inset(-30px -30px -30px -30px)',opacity:1}];o.duration=480;
        el.querySelectorAll(':scope>.lbl,:scope>.grp>.r,:scope>.seg,:scope>.r,:scope>h4,:scope>p,:scope>ol,:scope>ul').forEach((r,m)=>rollA.push(r.animate(
          [{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:320,delay:d+80+m*40,easing:'ease-out',fill:'backwards'})))}
      else if(st==='drop'){k=[{opacity:0,transform:'perspective(900px) rotateX(-75deg)',transformOrigin:'50% 0'},{opacity:1,transform:'perspective(900px) rotateX(0deg)',transformOrigin:'50% 0'}];
        o.duration=560;o.easing='cubic-bezier(.3,1.35,.5,1)';o.delay=60+n*85}
      else if(st==='side'){k=[{opacity:0,transform:'translateX(50px)'},{opacity:1,transform:'none'}];o.delay=60+n*55}
      else k=[{opacity:0,transform:'translateY(34px) scale(.97)'},{opacity:1,transform:'none'}];
      rollA.push(el.animate(k,o))})}
  /* list: one tab open at a time; its pane opens under it (height animation) and rolls out its cards */
  let openI=-1;
  function hgt(el,from,to,ms){el.style.overflow='hidden';const a=el.animate([{height:from+'px'},{height:to+'px'}],{duration:ms,easing:'cubic-bezier(.25,.8,.25,1)'});
    a.onfinish=a.oncancel=()=>{el.style.overflow=''};return a}
  function collapse(i){const t=tabs[i],h=t.el.offsetHeight;t.btn.classList.remove('on');
    const a=hgt(t.el,h,0,260);a.onfinish=()=>{t.el.style.overflow='';t.el.classList.remove('on')}}
  function expand(i,quiet){const t=tabs[i];t.el.classList.add('on');t.btn.classList.add('on');const h=t.el.offsetHeight;
    if(!quiet){hgt(t.el,0,h,380);roll(t.el);
      setTimeout(()=>{const y=t.btn.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-top.offsetHeight-8;box.scrollTo({top:Math.max(0,y),behavior:'smooth'})},openI>=0?280:40)}}
  function toggle(i,quiet){const was=openI;if(was>=0)collapse(was);openI=was===i?-1:i;if(openI>=0)expand(openI,quiet);
    sub.textContent=subOf(openI);try{localStorage.setItem(KEY,String(openI))}catch(e){}}
  let start=0;try{start=+(localStorage.getItem(KEY)??0)}catch(e){}
  if(lst){box.classList.add('hui-list');if(start>=0&&start<tabs.length)toggle(start,true);else sub.textContent=subOf(-1);
    /* the settings open (body gets the class "open"): roll out the open tab again */
    let was=document.body.classList.contains('open');
    new MutationObserver(()=>{const now=document.body.classList.contains('open');if(now&&!was&&openI>=0){box.scrollTop=0;roll(tabs[openI].el)}was=now})
      .observe(document.body,{attributes:true,attributeFilter:['class']})}
  else show(start>=0&&start<tabs.length?start:0);
  box.classList.add('hui')}
function init(){document.querySelectorAll('[data-hui]').forEach(build)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
/* help panel for a page with no settings: HUI.helpPanel(title, html) -> {open, close};
   HUI.hold(element, ms, fn) runs fn when the element is held for ms */
function helpPanel(title,html){
  if(!document.getElementById('hui-hs-css')){const st=document.createElement('style');st.id='hui-hs-css';
    st.textContent='#hui-helpsheet{position:fixed;inset:0;z-index:9999;overflow-y:auto;-webkit-overflow-scrolling:touch;display:none;padding-bottom:calc(env(safe-area-inset-bottom) + 30px)}#hui-helpsheet.on{display:block}';document.head.appendChild(st)}
  const d=document.createElement('div');d.id='hui-helpsheet';
  d.setAttribute('data-hui',JSON.stringify({title,tabs:[{n:'Help',i:'help'}]}));
  d.innerHTML='<div class="shead"><span></span><b>Help</b><button type="button">Done</button></div><div data-tab="Help" class="hui-help"></div>';
  d.querySelector('.hui-help').innerHTML=html;document.body.appendChild(d);
  const btn=d.querySelector('.shead button');build(d);
  const close=()=>d.classList.remove('on'),open=()=>{d.scrollTop=0;d.classList.add('on')};
  btn.addEventListener('click',close);return{open,close}}
function hold(el,ms,fn){if(!el)return;let t=null;
  const go=()=>{clearTimeout(t);t=setTimeout(fn,ms)},stop=()=>clearTimeout(t);
  el.addEventListener('touchstart',go,{passive:true});['touchend','touchmove','touchcancel','mouseup','mouseleave'].forEach(n=>el.addEventListener(n,stop,{passive:true}));
  el.addEventListener('mousedown',go)}
window.HUI={build,init,helpPanel,hold};
})();
