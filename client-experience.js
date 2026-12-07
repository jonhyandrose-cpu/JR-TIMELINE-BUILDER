/* JR client experience v1 — light check, client page, couple responses, sharing and "Send to couple".
   Additive: it enhances the existing views and never changes how timelines are saved unless the
   new database columns exist. */
(function(){
'use strict';
const STUDIO_EMAIL='jonhyandrose@gmail.com';
const $=s=>document.querySelector(s);
const E=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=v=>String(v||'').replace(/\s+/g,' ').trim();
const cleanML=v=>String(v||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/[ \t\u00a0]+/g,' ').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();
const PV=window.JR_PREVIEW===true&&window.parent!==window;
const D=PV?window.parent.document:document;
const S=()=>{try{if(PV)return window.parent.JRState?window.parent.JRState():null;return typeof state!=='undefined'?state:null}catch(e){return null}};
const ALL=()=>{try{if(PV){const A=window.parent.JRAll&&window.parent.JRAll();return Array.isArray(A)?A:[]}return typeof all!=='undefined'&&Array.isArray(all)?all:[]}catch(e){return []}};

/* ---------- time helpers ---------- */
function toMin(t){
  const s=String(t||'').toLowerCase();
  let m=s.match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)/);
  if(m){let h=+m[1]%12;if(/p/.test(m[3]))h+=12;return h*60+(+m[2]||0)}
  m=s.match(/\b(\d{1,2}):(\d{2})\b/);
  if(m){let h=+m[1];if(h<11)h+=12;return h*60+(+m[2])}
  return null;
}
function fmtMin(m){if(m==null)return '';let h=Math.floor(m/60),mi=Math.round(m%60);if(mi===60){h++;mi=0}const ap=h>=12?'pm':'am';h=h%12||12;return h+':'+String(mi).padStart(2,'0')+' '+ap}

/* ---------- light check (shared by editor, dashboard and client page) ---------- */
function analyze(d){
  const rows=d.timeline||[],keys=d.key_requests||[];
  const cerRow=rows.find(r=>/ceremony/i.test(r.item||'')&&!/prep|freshen|after/i.test(r.item||''));
  const cerStart=toMin(cerRow?.time)??toMin(d.ceremony);
  const durK=keys.join(' ').match(/Ceremony:[^|]*?(\d{2,3})\s*min/i);
  const cerDur=durK?Math.min(+durK[1],120):30;
  const firstLook=rows.some(r=>/first look/i.test(r.item||''))||keys.some(k=>/^First look:\s*yes/i.test(k));
  const need=15+(firstLook?10:40);
  return {cerStart,cerDur,cerEnd:cerStart==null?null:cerStart+cerDur,firstLook,need};
}
async function withLight(d){
  const a=analyze(d);
  if(!window.JRLightPlanner?.calculate||!d.location||!d.wedding_date)return {...a,ok:false,reason:'missing'};
  let info=null;try{info=await window.JRLightPlanner.calculate(d.location,d.wedding_date)}catch(e){}
  if(!info)return {...a,ok:false,reason:'nolight'};
  const sunset=toMin(info.sunset),golden=toMin(info.golden);
  if(a.cerEnd==null)return {...a,sunset,golden,info,reason:'noceremony'};
  const left=sunset-a.cerEnd;
  const status=left>=a.need?'ok':(left>=a.need-10&&left>=15?'tight':'short');
  return {...a,sunset,golden,info,left,status,reason:'ok'};
}

/* ---------- styles ---------- */
const css=`
.jrX-bar{position:relative;height:58px;margin:22px 0 6px}
.jrX-bar .b{position:absolute;left:0;right:0;top:24px;height:10px;border-radius:10px;background:#ebe5db}
.jrX-bar .s{position:absolute;top:24px;height:10px;border-radius:10px}
.jrX-bar .t{position:absolute;font-size:10.5px;letter-spacing:.04em;color:#756f68;white-space:nowrap;transform:translateX(-50%)}
.jrX-bar .t.up{top:2px}.jrX-bar .t.dn{top:40px}
.jrX-bar .pin{position:absolute;top:16px;width:1px;height:26px;background:#191816}
.jrX-legend{display:flex;flex-wrap:wrap;gap:14px;font-size:11.5px;color:#756f68;margin-top:6px}
.jrX-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.jrX-stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:18px}
.jrX-stats div{border:1px solid #ded8cf;border-radius:12px;padding:12px 10px;text-align:center;background:#fff}
.jrX-stats b{display:block;font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:24px;line-height:1.1}
.jrX-stats span{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#9a8068}
.jrX-msg{margin-top:16px;font-size:15px;line-height:1.6;color:#3a3631;white-space:pre-line}
.jrX-note{font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-size:21px;line-height:1.45;color:#3a3631;white-space:pre-line}
.jrX-sign{font-family:'Cormorant Garamond',Georgia,serif;font-size:18px;color:#5a524a;margin-top:10px}
.jrX-alert{margin-top:16px;border:1px solid #e7d3bf;background:#fbf4ec;border-radius:14px;padding:16px}
.jrX-btns{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
.jrX-btn{flex:1;min-width:130px;min-height:46px;border-radius:999px;border:1px solid #191816;background:#191816;color:#fff;font:600 12px/1 -apple-system,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;padding:0 16px}
.jrX-btn.o{background:#fff;color:#191816;border-color:#ded8cf}
.jrX-btn.sage{background:#4e795b;border-color:#4e795b}
.jrX-done{margin-top:14px;padding:14px 16px;border-radius:12px;background:#edf4ee;color:#3e6149;font-size:14px;line-height:1.5}
.jrX-share{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.jrX-share a,.jrX-share button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border:1px solid #ded8cf;border-radius:999px;background:#fff;color:#191816;font:500 13px -apple-system,Arial,sans-serif;text-decoration:none;cursor:pointer}
.jrX-share .main{grid-column:1/-1;background:#191816;color:#fff;border-color:#191816;letter-spacing:.12em;text-transform:uppercase;font-size:12px;font-weight:600}
.jrX-ta{width:100%;min-height:90px;border:1px solid #ded8cf;border-radius:12px;padding:12px 14px;font:16px/1.5 -apple-system,Arial,sans-serif;margin-top:12px}
.jrX-pill{display:inline-block;font-size:11px;padding:5px 10px;border-radius:999px;margin-left:6px;white-space:nowrap}
.jrX-pill.ok{background:#e7f0e9;color:#3e6149}.jrX-pill.warn{background:#f8efe2;color:#7a5a2e}.jrX-pill.bad{background:#f8e6e2;color:#9a3d33}
#jrXCheck{margin:0 0 26px;padding:16px 18px;border-radius:14px;font-size:14px;line-height:1.55}
#jrXCheck.ok{background:#edf4ee;border:1px solid #cfe2d3}#jrXCheck.tight{background:#fbf4ec;border:1px solid #ecd6bd}#jrXCheck.short{background:#fbefec;border:1px solid #efcdc5}#jrXCheck.wait{background:#f6f3ee;border:1px solid #ded8cf}
#jrXCheck b{font-size:15px}
.jrX-modal{position:fixed;inset:0;z-index:200;background:rgba(17,16,14,.5);display:flex;align-items:flex-end;justify-content:center}
.jrX-sheet{background:#fbfaf7;width:100%;max-width:640px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:22px 20px calc(24px + env(safe-area-inset-bottom))}
.jrX-sheet h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;font-size:28px;margin:4px 0 12px}
.jrX-tabs{display:flex;gap:8px;margin-bottom:12px}
.jrX-tabs button{flex:1;min-height:42px;border-radius:999px;border:1px solid #ded8cf;background:#fff;font:500 13px -apple-system,Arial,sans-serif;cursor:pointer}
.jrX-tabs button.on{background:#191816;color:#fff;border-color:#191816}
.jrX-sheet input,.jrX-sheet textarea{width:100%;border:1px solid #ded8cf;border-radius:10px;padding:11px 12px;font:16px/1.55 -apple-system,Arial,sans-serif;background:#fff}
.jrX-sheet label{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#9a8068;margin:12px 0 6px;font-weight:600}
.jrX-has-light .jrPreviewLightSlot,.jrX-has-light .jrPublicLight:not(.jrX-light){display:none!important}
.jrX-ed{position:relative}
.jrX-x{position:absolute;top:10px;right:0;z-index:3;min-width:34px;height:34px;padding:0 10px;border-radius:999px;border:1px solid #ded8cf;background:#fff;color:#756f68;font:600 12px -apple-system,Arial,sans-serif;cursor:pointer}
.jrX-lmWrap .jrX-x{top:-4px}
.jrX-off>*:not(.jrX-x){opacity:.28}
.jrX-off{background:repeating-linear-gradient(135deg,transparent 0 10px,rgba(154,128,104,.06) 10px 20px)}
.jrX-edit{outline:none;border-radius:6px;transition:background .2s;cursor:text}
.jrX-edit:hover{background:rgba(227,191,116,.12)}
.jrX-edit:focus{background:#fff8ea;box-shadow:0 0 0 2px #e3bf74}
.jrX-editHint{position:sticky;top:0;z-index:5;background:#f8efe2;color:#7a5a2e;font:13px/1.45 -apple-system,Arial,sans-serif;padding:10px 16px}
.jrX-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#191816;color:#fff;padding:11px 18px;border-radius:999px;font:13px -apple-system,Arial,sans-serif;z-index:300}
.jrX-plans{margin-top:8px}
.jrX-plansGrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.jrX-plan.sm{padding:12px;margin-top:0;border-radius:12px}.jrX-plan.sm .jrX-pt{font-size:17px}.jrX-plan.sm .jrX-pb{font-size:12.5px;line-height:1.45}
.jrX-plan.sm details{font-size:12px}.jrX-plan.sm .jrX-pr span{min-width:58px}
.jrX-rec{display:inline-block;font:600 8.5px -apple-system,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;font-style:normal;background:#191816;color:#fff;padding:3px 7px;border-radius:999px;vertical-align:3px}
.jrX-sbtn{margin-top:10px;width:100%;min-height:36px;border-radius:999px;border:1px solid #191816;background:#fff;color:#191816;font:600 11px -apple-system,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
@media(max-width:420px){.jrX-plansGrid{grid-template-columns:1fr}}
.jrX-plan{position:relative;border:1px solid #ded8cf;border-radius:14px;padding:16px;margin-top:10px;background:#fff}
.jrX-plan.rec{border-color:#191816}
.jrX-tag{position:absolute;top:-9px;left:14px;background:#191816;color:#fff;font:600 9.5px -apple-system,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;padding:3px 9px;border-radius:999px}
.jrX-pt{font-family:'Cormorant Garamond',Georgia,serif;font-size:22px;line-height:1.2}.jrX-pt b{font-weight:600;margin-right:6px}
.jrX-pb{font-size:14px;line-height:1.5;color:#5a524a;margin:6px 0 0}
.jrX-plan details{margin-top:10px;font-size:13px}.jrX-plan summary{cursor:pointer;color:#9a8068;letter-spacing:.08em;text-transform:uppercase;font-size:11px;font-weight:600}
.jrX-pr{margin-top:8px}.jrX-pr div{display:flex;gap:12px;padding:5px 0;border-top:1px solid #f0ebe3;color:#3a3631}.jrX-pr span{min-width:72px;color:#9a8068}.jrX-pr em{font-style:normal;flex:1}
.jrP{margin:-8px 0 28px;padding:14px;border:1px solid #ded8cf;border-radius:14px;background:#fff}
.jrP-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.jrP-tabs button{min-height:36px;padding:0 14px;border-radius:999px;border:1px solid #ded8cf;background:#fff;font:500 13px -apple-system,Arial,sans-serif}.jrP-tabs button.on{background:#191816!important;color:#fff!important;border-color:#191816!important}
.jrP-in{width:100%;border:1px solid #ded8cf;border-radius:10px;padding:9px 11px;font:16px -apple-system,Arial,sans-serif;margin-top:6px}
.jrP-row{display:grid;grid-template-columns:96px 1fr 34px;gap:6px;margin-top:6px}.jrP-row input{border:1px solid #ded8cf;border-radius:8px;padding:8px;font:15px -apple-system,Arial,sans-serif;min-width:0}.jrP-row button{border:1px solid #ded8cf;border-radius:8px;background:#fff}
.jrX-mini{margin-top:8px;min-height:34px;padding:0 12px;border-radius:999px;border:1px solid #191816;background:#191816;color:#fff;font:500 12px -apple-system,Arial,sans-serif}
.jrX-liX{float:right;margin-left:8px;border:0;background:transparent;color:#b0a99f;font-size:13px;cursor:pointer;padding:0 4px}.jrX-liX:hover{color:#b04a3a}
.jrLP{position:fixed;inset:0;z-index:250;background:#f6f3ee;display:flex;flex-direction:column}
.jrLP-bar{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#191816;color:#f4f1ea}
.jrLP-t{flex:1;min-width:0}.jrLP-t b{display:block;font:600 10.5px -apple-system,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap}.jrLP-hint{background:#f8efe2;color:#7a5a2e;font:12.5px/1.4 -apple-system,Arial,sans-serif;padding:8px 14px}.jrLP-t span{display:block;font:12px -apple-system,Arial,sans-serif;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jrLP-bar button{min-height:36px;padding:0 12px;border-radius:999px;border:1px solid #5a554e;background:transparent;color:#f4f1ea;font:500 13px -apple-system,Arial,sans-serif}
.jrLP-bar button.dark{background:#f4f1ea;color:#191816;border-color:#f4f1ea}
.jrLP-ck{display:flex;align-items:center;gap:6px;font:12px -apple-system,Arial,sans-serif;white-space:nowrap}
.jrLP-f{flex:1;width:100%;border:0;background:#f6f3ee}
@media(max-width:520px){.jrX-stats b{font-size:21px}.jrX-share{grid-template-columns:1fr 1fr}}
`;
const tbCss=`
/* Botones de arriba con el mismo estilo que Finanzas: rectángulos suaves, negro para lo principal */
.top:has(.toolbar [data-jrx-links]),.top:has(.toolbar>button[onclick^="save"]){flex-wrap:wrap;gap:14px}
.top .toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end}
#app .top .toolbar,#app .sdShell .top .toolbar{flex-wrap:wrap!important;overflow:visible!important;gap:8px!important}
.top:has(.toolbar>button[onclick^="save"]) .toolbar{flex:1 1 100%;justify-content:flex-start}
.top .toolbar>button,.top .toolbar [data-jrx-links] a{border-radius:12px!important;padding:0 16px!important;min-height:42px;font-size:14px!important;font-weight:600!important;letter-spacing:0!important;border:1px solid #e3ddd3!important;background:#fff!important;color:#191816!important;display:inline-flex!important;align-items:center;gap:6px;line-height:1.2;text-decoration:none;white-space:nowrap;box-shadow:none!important}
.top .toolbar>button:hover,.top .toolbar [data-jrx-links] a:hover{background:#f6f3ee!important}
.top .toolbar>button.primary{background:#191816!important;color:#fff!important;border-color:#191816!important}
.top .toolbar>button.primary:hover{background:#2c2a27!important}
.top .toolbar [data-jrx-links]{display:inline-flex!important;flex-wrap:nowrap!important;gap:8px!important;order:3}
.top .toolbar>button[onclick^="save"]{order:4}
.top .toolbar>button[data-jrx-send]{order:5}
@media (max-width:640px){.top{flex-wrap:wrap;gap:12px}.top .toolbar{justify-content:flex-start}.top .toolbar [data-jrx-links]{flex-wrap:wrap!important}}
`;
const st=document.createElement('style');st.textContent=css+tbCss;document.head.appendChild(st);
const isHidden=(x,k)=>((x&&x.client_view&&Array.isArray(x.client_view.hidden))?x.client_view.hidden:[]).includes(k)||(k==='light_message'&&x&&x.show_light_message===false);
function toast(t){const e=document.createElement('div');e.className='jrX-toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}

/* ---------- light bar (client) ---------- */
function lightBar(L){
  if(L.reason!=='ok')return '';
  const start=Math.min(L.cerStart-40,L.golden-30),end=L.sunset+30,span=end-start,p=m=>Math.max(0,Math.min(100,(m-start)/span*100));
  const cs=p(L.cerStart),ce=p(L.cerEnd),g=p(L.golden),s=p(L.sunset);
  return '<div class="jrX-bar"><div class="b"></div>'+
    '<div class="s" style="left:'+g+'%;width:'+(s-g)+'%;background:#e3bf74"></div>'+
    '<div class="s" style="left:'+s+'%;width:'+(100-s)+'%;background:#5b5650"></div>'+
    '<div class="s" style="left:'+cs+'%;width:'+Math.max(2,ce-cs)+'%;background:#191816;height:14px;top:22px"></div>'+
    '<span class="t up" style="left:'+((cs+ce)/2)+'%">Ceremony</span>'+
    '<span class="t dn" style="left:'+cs+'%">'+fmtMin(L.cerStart)+'</span>'+
    '<div class="pin" style="left:'+s+'%"></div><span class="t up" style="left:'+s+'%">Sunset</span>'+
    '<span class="t dn" style="left:'+s+'%">'+fmtMin(L.sunset)+'</span></div>'+
    '<div class="jrX-legend"><span><i style="background:#191816"></i>Ceremony</span><span><i style="background:#e3bf74"></i>Golden hour</span><span><i style="background:#5b5650"></i>After sunset</span></div>'+
    '<div class="jrX-stats"><div><b>'+fmtMin(L.golden).replace(/ (am|pm)/,'')+'</b><span>Golden hour</span></div><div><b>'+fmtMin(L.sunset).replace(/ (am|pm)/,'')+'</b><span>Sunset</span></div><div><b>'+Math.max(0,L.left)+'′</b><span>After ceremony</span></div></div>';
}
function clientLightCopy(L,x){
  if(L.reason!=='ok')return '';
  if(plansOn(x))return '<p class="jrX-msg">Your ceremony ends close to sunset. You\'ll find a short note about your light right below your timeline.</p>';
  if(isHidden(x,'light_message')&&!x.__preview)return '';
  const custom=cleanML(x.light_note);
  if(L.status==='ok'&&custom)return '<p class="jrX-msg jrX-lm">'+E(custom)+'</p>';
  if(L.status==='ok')return '<p class="jrX-msg jrX-lm">Your day is beautifully timed with the light. Your ceremony ends at '+fmtMin(L.cerEnd)+', leaving about '+L.left+' minutes of natural light before sunset at '+fmtMin(L.sunset)+(L.firstLook?', and your first look gives us time for portraits earlier in the day':'')+'.</p>';
  const note=cleanML(x.light_note)||'Your ceremony ends at '+fmtMin(L.cerEnd)+' and the sun sets at '+fmtMin(L.sunset)+', which leaves about '+Math.max(0,L.left)+' minutes of natural light for '+(L.firstLook?'your family photos and sunset portraits':'your family, wedding party and couple portraits')+'. We\'d love to talk about '+(L.firstLook?'a little more time after the ceremony':'a first look or an earlier ceremony')+' so every photo glows.';
  return '<div class="jrX-alert"><div class="eyebrow" style="margin-bottom:8px">A note about your light</div><p class="jrX-msg jrX-lm" style="margin:0">'+E(note)+'</p><div class="jrX-btns" data-jrx-light><button class="jrX-btn" data-resp="light_accepted">Sounds good</button></div><p class="jrX-msg" style="font-size:14px;color:#756f68;margin-top:12px">Prefer another option? Just reply to our email and we\'ll update this same link.</p></div>';
}

/* ---------- client page ---------- */
async function fetchRow(slug){
  try{const r=await fetch(API+'?public_slug=eq.'+encodeURIComponent(slug)+'&select=*',{headers:headers()});if(!r.ok)return null;return (await r.json())[0]||null}catch(e){return null}
}
function shareBlock(url,couple){
  const text='Our wedding day timeline '+(couple?'· '+couple+' ':'')+'🤍';
  return '<section class="publicSection jrX-shareSec"><h2>Share your timeline</h2><p class="jrX-msg" style="margin-top:0">Send it to your planner, family and wedding party. They\'ll always see the latest version.</p><div class="jrX-share">'+
    '<button type="button" class="main" data-share>Share</button>'+
    '<a href="https://wa.me/?text='+encodeURIComponent(text+' '+url)+'" target="_blank" rel="noopener">WhatsApp</a>'+
    '<a href="sms:&body='+encodeURIComponent(text+' '+url)+'">iMessage</a>'+
    '<a href="mailto:?subject='+encodeURIComponent('Our wedding day timeline'+(couple?' · '+couple:''))+'&body='+encodeURIComponent('Here is our wedding day timeline by Jonhy & Rose:\n\n'+url)+'">Email</a>'+
    '<button type="button" data-copy="'+E(url)+'">Copy link</button></div></section>';
}
function respondBlock(x){
  let done=x&&x.client_status;
  const outdated=done&&x.client_responded_at&&x.updated_at&&new Date(x.updated_at)-new Date(x.client_responded_at)>60000;
  if(outdated)return '<section class="publicSection jrX-respond"><h2>Your timeline was updated</h2><p class="jrX-msg" style="margin-top:0">We made some changes after you confirmed it'+(x.updated_at?' (updated '+new Date(x.updated_at).toLocaleDateString('en-US',{month:'long',day:'numeric'})+')':'')+'. Please take another look and let us know it still looks perfect.</p><div class="jrX-btns" data-jrx-main><button class="jrX-btn" data-resp="accepted">Looks perfect</button></div><p class="jrX-msg" style="font-size:14px;color:#756f68;margin-top:12px">Need a change? Just reply to our email and we\'ll update this same link.</p></section>';
  if(done==='accepted')return '<section class="publicSection jrX-respond"><h2>Your timeline</h2><div class="jrX-done">You confirmed this timeline'+(x.client_responded_at?' on '+new Date(x.client_responded_at).toLocaleDateString('en-US',{month:'long',day:'numeric'}):'')+'. Thank you! If anything changes, we\'ll update this same link.</div></section>';
  return '<section class="publicSection jrX-respond"><h2>Does everything look right?</h2><p class="jrX-msg" style="margin-top:0">Take a moment to review your day. When it all looks right, let us know with one tap.</p>'+
    (done==='changes_requested'?'<div class="jrX-done" style="background:#fbf4ec;color:#7a5a2e">We received your changes and we\'re on it.</div>':'')+
    '<div class="jrX-btns" data-jrx-main><button class="jrX-btn" data-resp="accepted">Looks perfect</button></div><p class="jrX-msg" style="font-size:14px;color:#756f68;margin-top:12px">Need a change? Just reply to our email and we\'ll update this same link.</p></section>';
}
async function respond(slug,status,comment,box,isPreview){
  if(isPreview){box.innerHTML='<div class="jrX-done">Preview · the couple would see a confirmation here and you\'d be notified.</div>';return}
  try{
    const r=await fetch(API.replace(/\/wedding_timelines$/,'')+'/rpc/respond_timeline',{method:'POST',headers:{...headers(),'Content-Type':'application/json'},body:JSON.stringify({p_slug:slug,p_status:status,p_comment:comment||null})});
    if(!r.ok)throw new Error('rpc');
    const msg={accepted:'Thank you! Your timeline is confirmed. Jonhy & Rose have been notified.',changes_requested:'Got it! We received your note and will update your timeline soon.',light_accepted:'Wonderful! We\'ll adjust your timeline and share the update on this same link.',light_discuss:'Of course. We\'ll reach out to talk it through.',plan_A:'First look it is! We\'ll update your timeline and let you know.',plan_B:'An earlier ceremony it is! We\'ll confirm the time with your venue and update your timeline.',plan_C:'Perfect, we\'ll keep your current timeline. Photos after sunset will use flash.'}[status];
    box.innerHTML='<div class="jrX-done">'+E(msg)+'</div>';
  }catch(e){
    const body=(status==='accepted'?'Hi Jonhy & Rose! Our timeline looks perfect.':status==='light_accepted'?'Hi Jonhy & Rose! Your light suggestion sounds good to us.':'Hi Jonhy & Rose! About our timeline:')+(comment?'\n\n'+comment:'')+'\n\n'+location.href;
    box.innerHTML='<div class="jrX-done" style="background:#f6f3ee;color:#3a3631">Please send us a quick note so we get it right away:<div class="jrX-btns"><a class="jrX-btn" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="mailto:'+STUDIO_EMAIL+'?subject='+encodeURIComponent('Our wedding timeline')+'&body='+encodeURIComponent(body)+'">Email Jonhy & Rose</a></div></div>';
  }
}
async function enhanceClient(card,isPreview){
  if(card.dataset.jrx)return;card.dataset.jrx='1';
  let x,slug=null;
  if(isPreview){
    const v=id=>document.getElementById('f_'+id)?.value||'';
    x={couple_name:v('couple_name'),wedding_date:v('wedding_date'),location:v('location'),ceremony:v('ceremony'),
       timeline:Array.from(document.querySelectorAll('#rows .timelineRow')).map(r=>({time:r.querySelector('input')?.value||'',item:r.querySelector('textarea')?.value||''})),
       key_requests:(document.getElementById('requests')?.value||'').split('\n').filter(Boolean),
       __preview:true,client_view:S()?.client_view||{},show_light_message:S()?.show_light_message!==false,studio_note:document.getElementById('jrXStudioNote')?.value||S()?.studio_note||'',light_note:document.getElementById('jrXLightNote')?.value||S()?.light_note||''};
  }else{
    slug=new URLSearchParams(location.search).get('timeline');
    if(!slug){const m=location.pathname.match(/^\/timelines\/([^/]+)/i);if(m){try{slug=(typeof fixedClientRoutes!=='undefined'&&fixedClientRoutes[m[1].toLowerCase()])||null}catch(e){slug=null}}}
    if(!slug)return;
    x=await fetchRow(slug);if(!x)return;
    if(PV)x.__preview=true;
  }
  const url=isPreview?'(client link)':(window.JR_PUBLIC_ORIGIN||location.origin)+location.pathname+location.search;
  const head=card.querySelector('.publicHead');
  if(head&&(clean(x.studio_note)||(isPreview&&hasCol('studio_note'))))head.insertAdjacentHTML('afterend','<section class="publicSection jrX-noteSec"><div class="eyebrow" style="margin-bottom:10px">A note from us</div><p class="jrX-note">'+E(x.studio_note)+'</p><p class="jrX-sign">— Jonhy &amp; Rose</p></section>');
  // light: replace the plain light card with the bar experience
  const L=await withLight(x);
  const oldLight=card.querySelectorAll('.jrPublicLight,.jrPreviewLightSlot');
  const essential=[...card.querySelectorAll('.publicSection')].find(s=>/Essential Information/i.test(s.querySelector('h2')?.textContent||''));
  if(L.reason==='ok'){
    oldLight.forEach(n=>n.remove());
    card.classList.add('jrX-has-light');
    const html='<section class="publicSection jrX-light jrPublicLight"><h2>Your wedding light</h2><p class="jrX-msg" style="margin-top:0">Where your ceremony sits in the light on '+E(x.wedding_date)+'.</p>'+lightBar(L)+clientLightCopy(L,x)+'<div class="muted" style="margin-top:12px;font-size:11px">Planning reference · calculated for your venue. Clouds, buildings and terrain can change the light on the day.</div></section>';
    if(essential)essential.insertAdjacentHTML('beforebegin',html);else card.insertAdjacentHTML('beforeend',html);
  }
  if(plansOn(x)){const tl=secBy(card,/Photography Timeline/i),ph=plansBlock(x,isPreview,L);if(tl)tl.insertAdjacentHTML('afterend',ph);else card.insertAdjacentHTML('beforeend',ph)}
  card.insertAdjacentHTML('beforeend',respondBlock(isPreview?null:x)+(isPreview?'':shareBlock(url,x.couple_name)));
  card.addEventListener('click',async e=>{
    const sh=e.target.closest('[data-share]');
    if(sh){e.preventDefault();const data={title:'The Wedding Day · '+(x.couple_name||''),text:'Our wedding day timeline 🤍',url};
      if(navigator.share){try{await navigator.share(data)}catch(_){}}else{try{await navigator.clipboard.writeText(url);toast('Link copied')}catch(_){}}return}
    const cp=e.target.closest('[data-copy]');
    if(cp){e.preventDefault();try{await navigator.clipboard.writeText(cp.dataset.copy);toast('Link copied')}catch(_){prompt('Copy this link:',cp.dataset.copy)}return}
    const ask=e.target.closest('[data-ask]');
    if(ask){const box=ask.closest('.jrX-btns');box.outerHTML='<div data-jrx-ask><textarea class="jrX-ta" placeholder="Tell us what you\'d like to change"></textarea><div class="jrX-btns"><button class="jrX-btn" data-send-change>Send to Jonhy & Rose</button></div></div>';return}
    const sc=e.target.closest('[data-send-change]');
    if(sc){const wrap=sc.closest('[data-jrx-ask]'),txt=wrap.querySelector('textarea').value;if(!clean(txt)){wrap.querySelector('textarea').focus();return}await respond(slug,'changes_requested',txt,wrap,isPreview);return}
    const rb=e.target.closest('[data-resp]');
    if(rb){const box=/^plan_/.test(rb.dataset.resp)?rb.closest('.jrX-plans'):rb.closest('.jrX-btns');box.innerHTML='<div class="muted" style="padding:10px 0">Sending…</div>';await respond(slug,rb.dataset.resp,'',box,isPreview)}
  });
  if(!isPreview&&!PV){
    const byKey=k=>({note:card.querySelector('.jrX-noteSec'),light:card.querySelector('.jrX-light'),essential:secBy(card,/Essential Information/i),key_moments:secBy(card,/Key Moments/i),timeline:secBy(card,/Photography Timeline/i)})[k];
    ['note','light','essential','key_moments','timeline'].forEach(k=>{if(isHidden(x,k)){const n=byKey(k);if(n)n.remove()}});
  }
  if(isPreview||PV)setupPreviewEdit(card,x);
  if(!isPreview&&x.couple_name)document.title=x.couple_name+' · The Wedding Day';
}
function secBy(card,re){return [...card.querySelectorAll('.publicSection')].find(s=>re.test(s.querySelector('h2')?.textContent||''))}

/* ---------- preview edit mode: tap to edit, ✕ to hide ---------- */
function hiddenList(){const st=S();if(!st)return [];st.client_view=st.client_view&&typeof st.client_view==='object'?st.client_view:{};if(!Array.isArray(st.client_view.hidden))st.client_view.hidden=[];return st.client_view.hidden}
function setHidden(k,on){const h=hiddenList();const i=h.indexOf(k);if(on&&i<0)h.push(k);if(!on&&i>=0)h.splice(i,1);if(k==='light_message'){const st=S();if(st)st.show_light_message=!on;const cb=document.getElementById('jrXShowLight');if(cb)cb.checked=!on}}
function fire(el){if(!el)return;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
function setupPreviewEdit(card,x){
  if(card.dataset.jrxEdit)return;card.dataset.jrxEdit='1';
  const canSave=hasCol('client_view');
  const bar=document.querySelector('.jrDraftOverlay .jrDraftBar');
  if(bar&&!document.querySelector('.jrX-editHint'))bar.insertAdjacentHTML('afterend','<div class="jrX-editHint">Edit mode · tap any text to edit it · ✕ hides it from the couple · changes go to your editor; tap <b>Save Online</b> to publish'+(canSave?'':' · hiding sections saves once the database update is approved')+'</div>');
  const sections={note:card.querySelector('.jrX-noteSec'),light:card.querySelector('.jrX-light'),essential:secBy(card,/Essential Information/i),key_moments:secBy(card,/Key Moments/i),timeline:secBy(card,/Photography Timeline/i)};
  const hidden=hiddenList();
  Object.entries(sections).forEach(([k,sec])=>{if(!sec)return;sec.classList.add('jrX-ed');
    const b=document.createElement('button');b.type='button';b.className='jrX-x';b.setAttribute('aria-label','Hide section');
    const paint=()=>{const off=hiddenList().includes(k);sec.classList.toggle('jrX-off',off);b.textContent=off?'Show':'✕'};
    b.onclick=e=>{e.stopPropagation();setHidden(k,!hiddenList().includes(k));paint()};sec.prepend(b);paint();});
  // light message: its own ✕ and editable text
  const lm=card.querySelector('.jrX-lm');
  if(lm){const w=document.createElement('div');w.className='jrX-ed jrX-lmWrap';lm.replaceWith(w);w.appendChild(lm);
    const b=document.createElement('button');b.type='button';b.className='jrX-x';const paint=()=>{const off=hiddenList().includes('light_message');w.classList.toggle('jrX-off',off);b.textContent=off?'Show':'✕'};
    b.onclick=e=>{e.stopPropagation();setHidden('light_message',!hiddenList().includes('light_message'));paint()};w.prepend(b);paint();
    editable(lm,v=>{const st=S();if(st)st.light_note=v;const t=D.getElementById('jrXLightNote');if(t){t.value=v;fire(t)}});}
  const note=card.querySelector('.jrX-note');
  if(note){if(!clean(note.textContent))note.textContent='Write a personal note…';editable(note,v=>{if(v==='Write a personal note…')return;const st=S();if(st)st.studio_note=v;const t=D.getElementById('jrXStudioNote');if(t){t.value=v;fire(t)}})}
  const h1=card.querySelector('.publicHead h1');if(h1)editable(h1,v=>{const f=D.getElementById('f_couple_name');if(f){f.value=v;fire(f)}});
  // essential info values
  let labelMap={};try{if(typeof labels!=='undefined')Object.entries(labels).forEach(([k,l])=>labelMap[l.toLowerCase()]=k)}catch(e){}
  (sections.essential?.querySelectorAll('.infoItem')||[]).forEach(it=>{const k=labelMap[(it.querySelector('small')?.textContent||'').toLowerCase()];const v=it.querySelector('div');if(k&&v)editable(v,val=>{const f=D.getElementById('f_'+k);if(f){f.value=val;fire(f)}})});
  // key moments: each line maps to a non-empty line of the editor box
  const kmLis=[...(sections.key_moments?.querySelectorAll('li')||[])];
  /* Cada renglón se ubica por su texto (no por su posición), así borrar uno no mueve a los demás */
  kmLis.forEach(li=>{li.dataset.orig=clean(li.innerText);
    const apply=val=>{val=clean(String(val||'').replace(/✕\s*$/,''));const ta=D.getElementById('requests');if(!ta)return;const lines=ta.value.split('\n');const idx=lines.findIndex(l=>clean(l)===li.dataset.orig);if(idx<0)return;
      if(val)lines[idx]=val;else lines.splice(idx,1);ta.value=lines.filter(l=>l.trim()).join('\n');fire(ta);
      if(val)li.dataset.orig=clean(val);else li.remove()};
    editable(li,apply);
    const x=document.createElement('button');x.type='button';x.className='jrX-liX';x.textContent='✕';x.title='Quitar este renglón';x.contentEditable='false';
    x.onmousedown=e=>{e.preventDefault();e.stopPropagation();apply('')};li.appendChild(x)});
  // timeline rows map 1:1 to editor rows
  const edRows=[...D.querySelectorAll('#rows .timelineRow')];
  [...(sections.timeline?.querySelectorAll('.publicRow')||[])].forEach((r,i)=>{const er=edRows[i];if(!er)return;
    const t=r.querySelector('.publicTime'),it=r.querySelector('.jrEventTitle')||r.querySelector('.publicItem');
    if(t)editable(t,val=>{const inp=er.querySelector('input');if(inp){inp.value=val;fire(inp)}});
    if(it)editable(it,val=>{const ta=er.querySelector('textarea');if(ta){const rest=ta.value.split(/\r?\n/).slice(1);ta.value=[val,...rest].join('\n');fire(ta)}});});
  const pn=card.querySelector('.jrX-pnote');if(pn)editable(pn,v=>{const P=S()?.client_view?.plans;if(P)P.note=v});
  // light plans: title, line and rows are editable
  card.querySelectorAll('.jrX-plan[data-pk]').forEach(pc=>{const k=pc.dataset.pk;const P=()=>S()?.client_view?.plans?.[k];
    const d=pc.querySelector('details');if(d)d.open=true;
    const t=k==='B'?null:pc.querySelector('.jrX-ptt');if(t)editable(t,v=>{const p=P();if(p)p.title=v});
    const b=pc.querySelector('.jrX-pb');if(b)editable(b,v=>{const p=P();if(p)p.blurb=v});
    if(k!=='B')pc.querySelectorAll('.jrX-pr [data-i]').forEach(r=>{const i=+r.dataset.i;const tm=r.querySelector('span'),it=r.querySelector('em');
      if(tm)editable(tm,v=>{const p=P();if(p&&p.rows[i])p.rows[i].time=v});
      if(it)editable(it,v=>{const p=P();if(p&&p.rows[i])p.rows[i].item=v});});});
}
function editable(el,onSave){el.contentEditable='true';el.spellcheck=true;el.classList.add('jrX-edit');
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&el.tagName!=='P'){e.preventDefault();el.blur()}});
  el.addEventListener('blur',()=>{const v=el.tagName==='P'?cleanML(el.innerText):clean(el.innerText);onSave(v)});}

/* ---------- editor: light check + notes + Send to couple ---------- */
let editorTimer=null,lastLight=null;
function editorData(){
  const v=id=>document.getElementById('f_'+id)?.value||'';
  return {couple_name:v('couple_name'),wedding_date:v('wedding_date'),location:v('location'),ceremony:v('ceremony'),
    timeline:(S()?.timeline||[]).map(r=>({time:r.time,item:r.item})),
    key_requests:(document.getElementById('requests')?.value||'').split('\n').filter(Boolean)};
}
async function runCheck(){
  const box=document.getElementById('jrXCheck');if(!box)return;
  box.className='wait';box.innerHTML='Revisando la luz…';
  const L=await withLight(editorData());lastLight=L;
  if(L.reason==='missing'){box.innerHTML='<b>Revisión de luz</b><br>Agrega el venue y la fecha para calcular el atardecer.';return}
  if(L.reason==='nolight'){box.innerHTML='<b>Revisión de luz</b><br>No pude calcular el atardecer para este venue. Revisa la dirección.';return}
  if(L.reason==='noceremony'){box.innerHTML='<b>Revisión de luz</b><br>Atardecer '+fmtMin(L.sunset)+'. Agrega la hora de la ceremonia en el timeline para revisar la luz.';return}
  const after=L.firstLook?'familia (15) + retratos al atardecer (10)':'familia (15) + bridal party (15) + pareja (25)';
  const head={ok:'✓ La luz alcanza',tight:'⚠ La luz queda justa',short:'⚠ Falta luz natural'}[L.status];
  box.className=L.status;
  box.innerHTML='<b>'+head+'</b><br>Ceremonia '+fmtMin(L.cerStart)+'–'+fmtMin(L.cerEnd)+' · atardecer '+fmtMin(L.sunset)+' · golden hour desde '+fmtMin(L.golden)+'.<br>Quedan <b>'+Math.max(0,L.left)+' min</b> de luz después de la ceremonia y se necesitan <b>'+L.need+' min</b> para '+after+'.'+
    (L.firstLook?'<br>Con first look: los retratos de pareja y bridal party van antes de la ceremonia.':'')+
    (L.status==='ok'?'<br><span style="color:#3e6149">Se envía la plantilla "Your timeline is ready".</span>':'<br><span style="color:#7a5a2e">La pareja verá una nota sobre su luz con botones para responder. Se sugiere la plantilla "Wedding light".</span>');
}
function scheduleCheck(){clearTimeout(editorTimer);editorTimer=setTimeout(runCheck,700)}
function hasCol(c){const st=S(),a=ALL();return !!(st&&Object.prototype.hasOwnProperty.call(st,c))||!!(a[0]&&Object.prototype.hasOwnProperty.call(a[0],c))}
function setupEditor(){
  const body=document.querySelector('.editorBody');if(!body||body.dataset.jrx)return;body.dataset.jrx='1';
  const h1=body.querySelector('h1');
  const check=document.createElement('div');check.id='jrXCheck';check.className='wait';check.textContent='Revisando la luz…';
  (body.querySelector('.sectionTitle')||h1).insertAdjacentElement('beforebegin',check);
  const tb=document.querySelector('.top .toolbar');
  if(tb&&!tb.querySelector('[data-jrx-send]')){const b=document.createElement('button');b.type='button';b.dataset.jrxSend='1';b.className='primary';b.textContent='Send to couple';b.onclick=openSend;tb.appendChild(b)}
  studioLinks(tb);
  if(hasCol('studio_note')){
    const kmTitle=[...body.querySelectorAll('.sectionTitle')].find(t=>/Key Moments/i.test(t.textContent));
    const wrap=document.createElement('div');
    wrap.innerHTML='<h3 class="sectionTitle">Note from us</h3><textarea id="jrXStudioNote" class="jrX-ta" placeholder="A personal note the couple sees at the top of their timeline"></textarea><h3 class="sectionTitle">Light note (only if light is tight)</h3><textarea id="jrXLightNote" class="jrX-ta" placeholder="Leave empty to use the automatic explanation"></textarea>';
    (kmTitle||check).insertAdjacentElement('beforebegin',wrap);
    const sn=wrap.querySelector('#jrXStudioNote'),ln=wrap.querySelector('#jrXLightNote');
    sn.value=S()?.studio_note||'';ln.value=S()?.light_note||'';
    sn.oninput=()=>{const st=S();if(st)st.studio_note=sn.value};ln.oninput=()=>{const st=S();if(st)st.light_note=ln.value};
  }
  body.addEventListener('input',scheduleCheck);body.addEventListener('change',scheduleCheck);body.addEventListener('click',e=>{if(e.target.closest('.move,button'))scheduleCheck()});
  if(hasCol('show_light_message')){
    const t=document.createElement('label');t.style.cssText='display:flex;gap:10px;align-items:center;margin:-14px 0 26px;font-size:14px;cursor:pointer';
    t.innerHTML='<input type="checkbox" id="jrXShowLight" style="width:20px;height:20px;accent-color:#191816"> Show the light message to the couple';
    check.insertAdjacentElement('afterend',t);const cb=t.querySelector('input');cb.checked=!isHidden(S(),'light_message');
    cb.onchange=()=>setHidden('light_message',!cb.checked);
  }
  runCheck();
  setTimeout(setupPlansEditor,0);
}

/* ---------- Atajos: portal de la pareja y su perfil en Finanzas ---------- */
async function studioLinks(tb){
  if(!tb||PV)return;const st=S();if(!st||!st.id)return;
  let box=tb.querySelector('[data-jrx-links]');
  if(box&&box.dataset.id===st.id)return;
  if(!box){box=document.createElement('span');box.dataset.jrxLinks='1';box.style.cssText='display:inline-flex;gap:6px;flex-wrap:wrap';tb.appendChild(box)}
  box.dataset.id=st.id;box.innerHTML='';
  try{const r=await fetch(API.replace(/\/wedding_timelines$/,'')+'/rpc/jr_timeline_links',{method:'POST',headers:{...headers(),'Content-Type':'application/json'},body:JSON.stringify({p_id:st.id})});
    const j=r.ok?await r.json():null;if(!j||box.dataset.id!==st.id)return;
    const a=(href,txt)=>'<a href="'+href+'" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;padding:8px 12px;border:1px solid #e3ddd3;border-radius:999px;font-size:13px;color:#191816;text-decoration:none;background:#fff">'+txt+'</a>';
    box.innerHTML=(j.slug?a('https://weddings.jonhyandrosephotography.com/'+encodeURIComponent(j.slug)+'?studio=1','👁 Su portal'):'')+(j.wedding_id?a('https://the-studio-jr.vercel.app/finanzas?w='+encodeURIComponent(j.wedding_id),'💰 Perfil y finanzas'):'');
  }catch(e){}
}
setInterval(()=>{const tb=document.querySelector('.top .toolbar');if(tb&&document.querySelector('.editorBody'))studioLinks(tb)},1500);
/* ---------- Send to couple ---------- */
const SB={jr:{name:'Jonhy & Rose',caps:'JONHY &amp; ROSE',foot:'JONHY &amp; ROSE PHOTOGRAPHY STUDIO · CANCÚN · RIVIERA MAYA',logo:null,color:'#191816',acct:'jonhyandrose@gmail.com',portal:'https://weddings.jonhyandrosephotography.com/'},
 vv:{name:'Velvet Vows',caps:'VELVET VOWS',foot:'VELVET VOWS STUDIO · CANCÚN · RIVIERA MAYA',logo:'https://portal.velvetvowsstudio.com/vv-icon-180.png?v=1',color:'#7b2324',acct:'velvetvowstudio@gmail.com',portal:'https://portal.velvetvowsstudio.com/'},
 pic:{name:'PIC · Photographer in Cancún',caps:'PIC · PHOTOGRAPHER IN CANCÚN',foot:'PIC · CANCÚN · BY JONHY &amp; ROSE PHOTOGRAPHY STUDIO',logo:'https://picby.jonhyandrosephotography.com/pic-app-180.png?v=1',color:'#191816',acct:'photographerincancun@gmail.com',portal:'https://picby.jonhyandrosephotography.com/'}};
let BR=SB.jr;
const firstNames=c=>clean(c).split(/\s*(?:&|and|y|\+)\s*/i).map(s=>s.split(' ')[0]).filter(Boolean).join(' & ')||'there';
function templates(d,L,url){
  const names=firstNames(d.couple_name);
  const ready={subject:'Your wedding day timeline · '+clean(d.couple_name),
    body:'Hi '+names+',\n\nYour wedding portal is ready! Inside you’ll find your photography timeline, built around your coverage and the sunset on your date, plus your Wedding Day Guide with everything to have ready for the getting ready. It stays up to date whenever something changes.\n\nTake a look when you have a moment. At the end of the page you can tap "Looks perfect" or let us know if anything needs a tweak. Feel free to share it with your planner, family and wedding party.'+'\n\nLooking forward to your day,\n'+BR.name};
  ready.lightPara=L&&L.reason==='ok'?'Good news about the light: your ceremony ends at '+fmtMin(L.cerEnd)+' and sunset is at '+fmtMin(L.sunset)+', so we\'ll have beautiful natural light for your photos.':'';
  const left=L&&L.reason==='ok'?Math.max(0,L.left):null;
  const light={subject:'A note about your wedding light · '+clean(d.couple_name),
    body:'Hi '+names+',\n\nWe went through your timeline with a lot of care and wanted to share something important about the light.\n\n'+(left!=null?'Your ceremony is at '+fmtMin(L.cerStart)+' and the sun sets at '+fmtMin(L.sunset)+'. That leaves about '+left+' minutes of natural light after the ceremony, and we need around '+L.need+' minutes for '+(L.firstLook?'your family photos and sunset portraits':'your family, wedding party and couple portraits')+'.':'The time between your ceremony and sunset is very short for all the photos we have planned.')+(plansOn(S())?'\n\nWe prepared three simple plans in your wedding portal so you can choose what feels right. It takes two minutes. You\'ll also find your Wedding Day Guide there.':'\n\nA few options we\'d love you to consider:\n\n• '+(L&&L.firstLook?'Adding a little more time after the ceremony for portraits.':'A first look before the ceremony, so we can do your portraits and wedding party photos in beautiful light.')+'\n• Moving the ceremony a bit earlier, so every photo happens in natural light.\n• Keeping the current plan, knowing that some photos after sunset will use flash.\n\nYou can see your wedding light and reply right from your wedding portal, where you’ll also find your Wedding Day Guide. We\'re happy to talk it through anytime.')+'\n\nLooking forward to your day,\n'+BR.name};
  return {ready,light};
}
function emailHTML(d,subjectBody,url,pay,payLabel){
  // Gmail-safe: no table/cell backgrounds (Gmail drops them); colors live on the links themselves.
  const paras=E(subjectBody).split(/\n\n+/).map(p=>p.replace(/\n/g,'<br>'));
  let signTop='Looking forward to your day,';
  const signRx=new RegExp(E(BR.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*$','i');if(paras.length&&signRx.test(paras[paras.length-1])){const last=paras.pop();signTop=last.split('<br>')[0].replace(signRx,'').trim()||signTop}
  const origin=window.JR_PUBLIC_ORIGIN||location.origin;
  const btn=(href,label,dark)=>'<div style="text-align:center;padding:10px 0 '+(dark?'28':'32')+'px"><a href="'+E(href)+'" style="display:inline-block;background-color:'+(dark?BR.color:'#ffffff')+';color:'+(dark?'#ffffff':BR.color)+';border:1px solid '+BR.color+';border-radius:999px;padding:15px 32px;font-size:12px;letter-spacing:2px;text-decoration:none;font-weight:bold">'+E(label.toUpperCase())+'</a></div>';
  return '<div style="max-width:520px;margin:0 auto;font-family:Helvetica,Arial,sans-serif;color:#3a3631;text-align:left">'+
  '<div style="text-align:center;padding:30px 0 6px"><img src="'+(BR.logo||origin+'/app-icon-192.png?v=14')+'" width="64" height="64" alt="'+E(BR.name)+'" style="display:inline-block;width:64px;height:64px;border:0"></div>'+
  '<div style="text-align:center;font-size:10px;letter-spacing:4px;color:#8e7d6d;padding-top:14px">THE WEDDING DAY</div>'+
  '<div style="text-align:center;font-family:Georgia,\'Times New Roman\',serif;font-size:38px;line-height:44px;font-style:italic;color:#24231f;padding:10px 0 6px">'+E(d.couple_name)+'</div>'+
  '<div style="text-align:center;font-size:11px;line-height:19px;letter-spacing:2px;color:#72685e">'+E(String(d.wedding_date||'').toUpperCase())+'</div>'+
  '<div style="text-align:center;color:#cfc5b6;padding:18px 0 22px">———</div>'+
  paras.map(p=>'<p style="font-size:15px;line-height:25px;margin:0 0 16px">'+p+'</p>').join('')+
  btn(url,'View your timeline',true)+
  (pay?btn(pay,payLabel||'Make a payment',false):'')+
  '<div style="text-align:center;font-family:Georgia,\'Times New Roman\',serif;font-size:20px;font-style:italic;color:#5a524a">'+signTop+'</div>'+
  '<div style="text-align:center;font-size:11px;letter-spacing:4px;color:#24231f;padding:6px 0 30px">'+BR.caps+'</div>'+
  '<div style="text-align:center;font-size:10px;letter-spacing:2px;color:#9c8d7b;border-top:1px solid #e8e3db;padding:16px 0">'+BR.foot+'</div></div>';
}
async function openSend(){
  if(typeof sync==='function'){try{sync()}catch(e){}}
  const st=S();if(!st?.id||!st.public_slug){alert('Save Online first, then send it to the couple.');return}
  const info=await coupleEmail(st);BR=SB[(info&&info.brand)||'jr']||SB.jr;
  const url=(BR!==SB.jr&&info&&info.slug)?BR.portal+info.slug+'#timeline':(window.JR_PUBLIC_ORIGIN||location.origin)+'/?timeline='+st.public_slug;
  const d={couple_name:st.couple_name,wedding_date:st.wedding_date};
  const L=lastLight&&lastLight.reason==='ok'?lastLight:await withLight(editorData());
  const T=templates(d,L,url);let cur=(L&&L.reason==='ok'&&L.status!=='ok')?'light':'ready';
  const m=document.createElement('div');m.className='jrX-modal';
  m.innerHTML='<div class="jrX-sheet"><div class="eyebrow">Send to couple'+(BR!==SB.jr?' · <b style="color:'+(BR===SB.vv?'#7b2324':'#a08f62')+'">'+E(BR.name)+'</b> · se envía desde '+E(BR.acct):'')+'</div><h3>'+E(d.couple_name||'Timeline')+'</h3>'+
    '<label>To</label><div style="display:flex;gap:8px"><input id="jrXTo" type="email" placeholder="Buscando su correo…" style="flex:1"><button type="button" class="jrX-mini" data-cpy="jrXTo">Copiar</button></div>'+
    '<label>CC</label><div style="display:flex;gap:8px"><input id="jrXCc" type="email" placeholder="(no tiene)" style="flex:1"><button type="button" class="jrX-mini" data-cpy="jrXCc">Copiar</button></div>'+
    '<div class="jrX-tabs"><button data-t="ready">Timeline ready</button><button data-t="light">Wedding light</button></div>'+
    '<div id="jrXHint" class="muted" style="font-size:12.5px"></div>'+
    '<label id="jrXLightWrap" style="display:flex;gap:10px;align-items:center;text-transform:none;letter-spacing:0;font-size:14px;color:#191816;font-weight:500;cursor:pointer"><input type="checkbox" id="jrXLightPara" checked style="width:20px;height:20px;accent-color:#191816"> Include the light message</label>'+
    '<label style="display:flex;gap:10px;align-items:center;text-transform:none;letter-spacing:0;font-size:15px;color:#191816;font-weight:500;cursor:pointer;margin-top:16px"><input type="checkbox" id="jrXPayOn" style="width:22px;height:22px;accent-color:#191816"> Add payment button</label>'+
    '<div id="jrXPayBox" style="display:none"><label>Payment link</label><input id="jrXPay" type="url" placeholder="https://buy.stripe.com/…">'+
    '<label>Payment button text</label><input id="jrXPayLabel" value="Make your final payment"></div>'+
    '<label>Subject</label><input id="jrXSubj"><label>Message</label><textarea id="jrXBody" rows="14"></textarea>'+
    '<div class="muted" style="font-size:12px;margin-top:8px">The link to their timeline goes on the "View your timeline" button: '+E(url)+'</div>'+
    '<div class="jrX-share" style="margin-top:16px"><button class="main" data-x="email">✨ Email con diseño · abrir Gmail</button><a data-x="wa" target="_blank" rel="noopener" href="#">WhatsApp</a><a data-x="mail" href="#">Open in Mail</a><button data-x="text">Copy text</button><button data-x="close">Close</button></div></div>';
  document.body.appendChild(m);
  const subj=m.querySelector('#jrXSubj'),bod=m.querySelector('#jrXBody'),hint=m.querySelector('#jrXHint');
  const lp=m.querySelector('#jrXLightPara'),lw=m.querySelector('#jrXLightWrap');
  const withPara=(body,on)=>{const p=T.ready.lightPara;if(!p)return body;const clean2=body.replace('\n\n'+p,'');return on?clean2.replace(/\n\nLooking forward to your day,/,'\n\n'+p+'\n\nLooking forward to your day,'):clean2};
  lp.onchange=()=>{if(cur==='ready'){bod.value=withPara(bod.value,lp.checked);upd()}};
  const setT=t=>{cur=t;subj.value=T[t].subject;bod.value=t==='ready'?withPara(T.ready.body,lp.checked):T[t].body;lw.style.display=(t==='ready'&&T.ready.lightPara)?'flex':'none';m.querySelectorAll('.jrX-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    hint.textContent=t==='light'?'Para cuando hay un tema con el sol. Edita lo que quieras antes de enviar.':(L&&L.status&&L.status!=='ok'?'Ojo: la revisión de luz marca que falta luz. Considera la plantilla "Wedding light".':'La luz alcanza: esta es la plantilla recomendada.');upd()};
  const payEl=m.querySelector('#jrXPay'),payLbl=m.querySelector('#jrXPayLabel'),payOn=m.querySelector('#jrXPayOn'),payBox=m.querySelector('#jrXPayBox');const payUrl=()=>payOn.checked?clean(payEl.value):'';const payTxt=()=>payUrl()?'\n\n'+(clean(payLbl.value)||'Make a payment')+': '+payUrl():'';
  const toEl=m.querySelector('#jrXTo'),ccEl=m.querySelector('#jrXCc');
  const upd=()=>{const plain=bod.value+'\n\nView your timeline: '+url+payTxt();m.querySelector('[data-x="wa"]').href='https://wa.me/?text='+encodeURIComponent(plain);m.querySelector('[data-x="mail"]').href='mailto:'+encodeURIComponent(clean(toEl.value)).replace(/%40/g,'@').replace(/%2C/gi,',')+'?'+(clean(ccEl.value)?'cc='+encodeURIComponent(clean(ccEl.value))+'&':'')+'subject='+encodeURIComponent(subj.value)+'&body='+encodeURIComponent(plain)};
  toEl.oninput=upd;ccEl.oninput=upd;
  {const r=info;if(r&&r.to){toEl.value=r.to;if(r.cc)ccEl.value=r.cc}else toEl.placeholder='Escribe su correo'}
  subj.oninput=upd;bod.oninput=upd;payEl.oninput=upd;payLbl.oninput=upd;payOn.onchange=()=>{payBox.style.display=payOn.checked?'block':'none';upd();if(payOn.checked)payEl.focus()};
  {const pre=clean(S()?.client_view?.pay_url||'');if(pre&&!(S()?.client_view?.paid)){payEl.value=pre;payOn.checked=true;payBox.style.display='block'}}
  m.querySelectorAll('.jrX-tabs button').forEach(b=>b.onclick=()=>setT(b.dataset.t));
  m.addEventListener('click',async e=>{
    if(e.target===m){m.remove();return}
    const cp=e.target.closest('[data-cpy]');if(cp){const v=clean(m.querySelector('#'+cp.dataset.cpy).value);if(v){try{await navigator.clipboard.writeText(v);cp.textContent='✓ Copiado';setTimeout(()=>cp.textContent='Copiar',1400)}catch(_){prompt('Copy:',v)}}return}
    const a=e.target.closest('[data-x]');if(!a)return;const k=a.dataset.x;
    if(k!=='close')markSent();
    if(k==='close'){m.remove();return}
    if(k==='text'){e.preventDefault();const t=bod.value+'\n\nView your timeline: '+url+payTxt();try{await navigator.clipboard.writeText(t);toast('Message copied')}catch(_){prompt('Copy:',t)}return}
    if(k==='email'){e.preventDefault();const html=emailHTML(d,bod.value,url,payUrl(),clean(payLbl.value)),plain=bod.value+'\n\nView your timeline: '+url+payTxt();
      try{if(window.ClipboardItem&&navigator.clipboard?.write){await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]);toast('Email copied · paste it in Gmail')}
          else{await navigator.clipboard.writeText(plain);toast('Text copied (design not supported here)')}}catch(_){prompt('Copy:',plain)}
      openGmailTo(clean(toEl.value),clean(ccEl.value),subj.value);
      return}
  });
  setT(cur);
}


/* ---------- Correo de la pareja (desde Finanzas) y Gmail listo ---------- */
function wDateISO(t){t=String(t||'').trim();let m=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if(m){let y=+m[3];if(y<100)y+=2000;return y+'-'+String(m[1]).padStart(2,'0')+'-'+String(m[2]).padStart(2,'0')}
  m=t.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];
  const d=new Date(t.replace(/(\d)(st|nd|rd|th)\b/gi,'$1'));if(isNaN(d))return null;
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
async function coupleEmail(st){const iso=wDateISO(st&&st.wedding_date);if(!iso)return null;
  try{const r=await fetch(API.replace(/\/wedding_timelines$/,'')+'/rpc/studio_couple_email',{method:'POST',headers:{...headers(),'Content-Type':'application/json'},body:JSON.stringify({p_date:iso,p_names:st.couple_name||''})});
    return r.ok?await r.json():null}catch(e){return null}}
function openGmailTo(to,cc,su){const q=(k,v)=>v?k+'='+encodeURIComponent(v):'';
  if(/iPhone|iPad|iPod/i.test(navigator.userAgent)){location.href='googlegmail://co?'+[q('to',to),q('cc',cc),q('subject',su)].filter(Boolean).join('&');return}
  window.open('https://mail.google.com/mail/?authuser='+encodeURIComponent(BR.acct)+'&view=cm&fs=1&'+[q('to',to),q('cc',cc),q('su',su)].filter(Boolean).join('&'),'_blank')}

/* ---------- Light plans A · B · C ---------- */
const PK=['A','B','C'];
/* Guardado: A = first look, B = ceremonia antes, C = mantener. Se muestran como A mantener · B first look · C ceremonia antes. */
const DL={C:'A',A:'B',B:'C'};
/* Plan B siempre sale del timeline actual: mismas filas, todo N minutos antes. */
const cerIdx=rows=>(rows||[]).findIndex(r=>/ceremony/i.test(String(r.item||'').split('\n')[0])&&!/prep|freshen|after/i.test(String(r.item||'').split('\n')[0]));
function bShift(P,rows){const b=P&&P.B;if(!b)return 60;if(+b.shift>0)return +b.shift;
  const ci=cerIdx(rows),bi=cerIdx(b.rows);if(ci>=0&&bi>=0){const d=toMin(rows[ci].time)-toMin(b.rows[bi].time);if(d>0&&d<=180)return d}return 60}
function liveB(P,rowsIn){const b=P&&P.B;if(!b)return b;const rows=(rowsIn||[]).filter(r=>String(r.item||r.time||'').trim());if(!rows.length)return b;
  const d=bShift(P,rows),ci=cerIdx(rows),cer=ci>=0?toMin(rows[ci].time):null;
  const out=rows.map(r=>{const m=toMin(r.time);return{time:m==null?r.time:fmtT(m-d),item:String(r.item||'').split('\n')[0].trim()}});
  const auto=!b.blurb||/^Moving the ceremony/.test(b.blurb);
  const auto2=auto||/^Your ceremony moves|^Everything moves/.test(b.blurb||'');
  return Object.assign({},b,{shift:d,rows:out,title:'Ceremony '+d+' min earlier',
    blurb:auto2?(cer!=null?'Your ceremony moves to '+fmtMin(cer-d)+' ('+d+' minutes earlier) and the rest of your day moves with it, so you get more natural light. Needs confirmation from your venue.':'Everything moves '+d+' minutes earlier for more natural light. Needs confirmation from your venue.'):b.blurb})}
function livePlans(x){const P=x&&x.client_view&&x.client_view.plans;if(!P||!P.B)return P;return Object.assign({},P,{B:liveB(P,x.timeline)})}
function plansOn(x){const p=livePlans(x);return !!(p&&p.enabled&&PK.some(k=>p[k]&&p[k].on!==false&&(p[k].rows||[]).length))}
function plansBlock(x,isPreview,L){
  if(!plansOn(x))return '';
  const P=livePlans(x),st=String(x.client_status||'');
  const chosen=/^plan_[ABC]$/.test(st)?st.slice(5):null;
  const left=L&&L.reason==='ok'?Math.max(0,L.left):null;
  const auto='This is your official timeline. It\'s a little tight on natural light'+(left!=null?': the sun sets at '+fmtMin(L.sunset)+', about '+left+' minutes after your ceremony':'')+'. If you\'d like more daylight photos, here are two alternatives.';
  const note=cleanML(P.note)||auto;
  let body;
  if(chosen&&!isPreview&&!PV&&P[chosen]){
    body=chosen==='C'?'<div class="jrX-done">You chose <b>A · keep your timeline</b> ✓. Photos after sunset will use flash.</div>'
      :'<div class="jrX-done">You chose <b>'+DL[chosen]+' · '+E(P[chosen].title)+'</b>. We\'ll update your timeline here and let you know.</div>';
  }else{
    const cards=['A','B'].filter(k=>P[k]&&P[k].on!==false&&(P[k].rows||[]).length).map(k=>{const p=P[k];
      return '<div class="jrX-plan sm" data-pk="'+k+'">'+
        '<div class="jrX-pt"><b>'+DL[k]+'</b> <span class="jrX-ptt">'+E(p.title||'')+'</span>'+(k==='A'?' <i class="jrX-rec">Recommended</i>':'')+'</div>'+(p.blurb?'<p class="jrX-pb">'+E(p.blurb)+'</p>':'')+
        '<details><summary>View this timeline</summary><div class="jrX-pr">'+(p.rows||[]).map((r,i)=>'<div data-i="'+i+'"><span>'+E(r.time)+'</span><em>'+E(String(r.item||'').split('\n')[0])+'</em></div>').join('')+'</div></details>'+
        '<button class="jrX-sbtn" data-resp="plan_'+k+'">I\'d prefer '+DL[k]+'</button></div>'}).join('');
    const keep='<div class="jrX-plan sm"><div class="jrX-pt"><b>A</b> <span>Keep my timeline</span></div><p class="jrX-pb">Your timeline stays exactly as it is above. Photos after sunset'+(L&&L.sunset!=null?' ('+fmtMin(L.sunset)+')':'')+' will use flash.</p><button class="jrX-sbtn" data-resp="plan_C">I\'ll keep my timeline</button></div>';
    body='<div class="jrX-plansGrid">'+keep+cards+'</div>';
  }
  return '<section class="publicSection jrX-plansSec"><h2>A note about your light</h2><p class="jrX-msg jrX-pnote" style="margin-top:0">'+E(note)+'</p><div class="jrX-plans">'+body+'</div></section>';
}
const fmtT=m=>{if(m==null)return '';m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mi=m%60;const ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+String(mi).padStart(2,'0')+' '+ap};
function genPlans(rowsIn,L){
  const rows=(rowsIn||[]).map(r=>({time:r.time||'',item:r.item||''}));
  const ci=rows.findIndex(r=>/ceremony/i.test(r.item)&&!/prep|freshen|after/i.test(r.item));
  const cer=ci>=0?toMin(rows[ci].time):(L&&L.cerStart);
  const sunset=L&&L.sunset,cerEnd=(L&&L.cerEnd)||(cer!=null?cer+30:null),need=(L&&L.need)||55;
  const shift=(r,d)=>{const m=toMin(r.time);return {time:m==null?r.time:fmtT(m+d),item:r.item}};
  const sortR=a=>a.map((r,i)=>({r,i,m:toMin(r.time)})).sort((p,q)=>(p.m??1e4+p.i)-(q.m??1e4+q.i)||p.i-q.i).map(o=>o.r);
  const first=t=>String(t).split('\n')[0].trim();
  const isEnd=r=>/service ends|coverage ends|ends$/i.test(first(r.item));
  const sunTxt=sunset!=null?' ('+fmtMin(sunset)+')':'';
  // C: as is
  const C={on:true,title:'Keep the current timeline',blurb:'Everything stays as planned. Photos after sunset'+sunTxt+' will use flash.',rows:rows.map(r=>shift({time:r.time,item:first(r.item)},0))};
  if(cer==null)return {enabled:true,A:{on:false,title:'First look',blurb:'',rows:[]},B:{on:false,title:'Earlier ceremony',blurb:'',rows:[]},C};
  // A: first look, day starts 1 hr earlier
  const a=rows.map((r,i)=>{const m=toMin(r.time);const it=first(r.item);
    if(m!=null&&m<cer&&/getting ready|details|hair|make ?up|dress/i.test(it))return shift({time:r.time,item:it},-60);
    if(isEnd(r))return shift({time:r.time,item:it},-60);
    if(m!=null&&m>cer&&/couple/i.test(it))return {time:r.time,item:'Sunset portraits · 10 min'};
    return shift({time:r.time,item:it},0)});
  a.push({time:fmtT(cer-120),item:'First look'},{time:fmtT(cer-105),item:'Couple portraits'});
  const A={on:true,title:'First look',blurb:'See each other before the ceremony. Your couple portraits happen in daylight, and after the ceremony you get to enjoy your guests.',rows:sortR(a)};
  // B: earlier ceremony, enough to cover photos before sunset
  let d=sunset!=null&&cerEnd!=null?Math.ceil(Math.max(30,cerEnd+need-sunset)/30)*30:60;d=Math.min(d,120);
  const B={on:true,title:'Ceremony at '+fmtMin(cer-d),blurb:'Moving the ceremony '+(d===60?'one hour':d+' minutes')+' earlier puts every photo in natural light. Needs confirmation from your venue.',rows:sortR(rows.map(r=>shift({time:r.time,item:first(r.item)},-d)))};
  return {enabled:true,A,B,C};
}
function plansState(){const st=S();if(!st)return null;st.client_view=st.client_view&&typeof st.client_view==='object'?st.client_view:{};return st.client_view}
function renderPlansEditor(box){
  const cv=plansState();if(!cv)return;const P=cv.plans;
  const st=S(),ch=/^plan_[ABC]$/.test(String(st?.client_status||''))?st.client_status.slice(5):null;
  let h='<label style="display:flex;gap:10px;align-items:center;font-size:14px;cursor:pointer"><input type="checkbox" id="jrPOn" style="width:20px;height:20px;accent-color:#191816"'+(P&&P.enabled?' checked':'')+'> Que la pareja elija un plan de luz (A · B · C)</label>';
  if(ch==='C')h+='<div class="jrX-done" style="margin-top:12px">La pareja eligió <b>A · mantener su timeline</b> ✓. No hay nada que cambiar.</div>';
  else if(ch&&P&&P[ch])h+='<div class="jrX-done" style="margin-top:12px">La pareja eligió <b>'+DL[ch]+' · '+E(ch==='B'?liveB(P,st&&st.timeline).title:P[ch].title)+'</b>. <button type="button" class="jrX-mini" data-papply="'+ch+'">Aplicar al timeline</button></div>';
  if(P&&P.enabled){
    if(box.dataset.tab==='C')box.dataset.tab='A';
    h+='<div class="jrP-tabs">'+['A','B'].map(k=>'<button type="button" data-ptab="'+k+'"'+(box.dataset.tab===k?' class="on"':'')+'>'+DL[k]+' · '+(k==='A'?'First look':'Ceremonia antes')+(P[k]&&P[k].on===false?' (off)':'')+'</button>').join('')+'<button type="button" data-pregen>↻ Rehacer desde mi timeline</button></div>'+
      '<p style="font-size:12.5px;color:#6f6a63;margin:8px 0 0"><b>A · Mantener</b> = tu timeline actual (el de arriba), aceptando flash después del atardecer. No se edita aquí. <b>B · First look</b> = recomendado, lo ajustas tú. <b>C · Ceremonia antes</b> = tu timeline actual movido los minutos que elijas.</p>';
    const k=box.dataset.tab||'A',p=P[k]||(P[k]={on:true,title:'',blurb:'',rows:[]});
    if(k==='B'){const lb=liveB(P,st&&st.timeline)||p,d=lb.shift||60;
      h+='<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:10px 0"><input type="checkbox" data-pf="on"'+(p.on!==false?' checked':'')+'> Mostrar este plan</label>'+
        '<label style="display:flex;gap:10px;align-items:center;font-size:14px;margin:6px 0 10px">Adelantar la ceremonia <select data-pshift style="padding:8px 10px;border-radius:10px;border:1px solid #ddd;font:inherit">'+[30,45,60,90,120].map(m=>'<option value="'+m+'"'+(m===d?' selected':'')+'>'+(m<60?m+' min':m===60?'1 hora':(m/60)+' horas')+'</option>').join('')+(([30,45,60,90,120].includes(d))?'':'<option value="'+d+'" selected>'+d+' min</option>')+'</select></label>'+
        '<p style="font-size:12.5px;color:#6f6a63;margin:0 0 8px">Se arma solo con tu timeline actual: los mismos renglones, todos '+d+' min antes. Si cambias tu timeline, este plan se actualiza solo. Para la pareja se llama <b>Ceremony '+d+' min earlier</b>.</p>'+
        '<div style="font-weight:600;font-size:14px;margin-bottom:4px">'+E(lb.title||'')+'</div>'+
        '<textarea class="jrP-in" data-pf="blurb" rows="2" placeholder="Una frase para la pareja">'+E(lb.blurb||'')+'</textarea>'+
        (lb.rows||[]).map(r=>'<div class="jrP-row" style="opacity:.85"><input value="'+E(r.time)+'" readonly><input value="'+E(r.item)+'" readonly></div>').join('');
      box.innerHTML=h;return}
    h+='<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:10px 0"><input type="checkbox" data-pf="on"'+(p.on!==false?' checked':'')+'> Mostrar este plan</label>'+
      '<input class="jrP-in" data-pf="title" value="'+E(p.title)+'" placeholder="Título">'+
      '<textarea class="jrP-in" data-pf="blurb" rows="2" placeholder="Una frase para la pareja">'+E(p.blurb)+'</textarea>'+
      (p.rows||[]).map((r,i)=>'<div class="jrP-row"><input data-pr="'+i+'" data-pk="time" value="'+E(r.time)+'"><input data-pr="'+i+'" data-pk="item" value="'+E(r.item)+'"><button type="button" data-pdel="'+i+'">×</button></div>').join('')+
      '<button type="button" class="jrX-mini" data-padd>+ Renglón</button>';
  }
  box.innerHTML=h;
}
function setupPlansEditor(){
  const after=document.getElementById('jrXShowLight')?.closest('label')||document.getElementById('jrXCheck');
  if(!after||document.getElementById('jrPlans')||!hasCol('client_view'))return;
  const box=document.createElement('div');box.id='jrPlans';box.className='jrP';box.dataset.tab='A';after.insertAdjacentElement('afterend',box);
  const regen=async()=>{const L=lastLight&&lastLight.reason==='ok'?lastLight:await withLight(editorData());const cv=plansState();const old=cv.plans||{};const g=genPlans(S().timeline,L);PK.forEach(k=>{if(old[k]&&old[k].on===false)g[k].on=false});g.enabled=true;cv.plans=g};
  box.addEventListener('change',async e=>{const cv=plansState();const t=e.target;
    if(t.id==='jrPOn'){if(t.checked){if(!cv.plans||!PK.some(k=>(cv.plans[k]?.rows||[]).length))await regen();cv.plans.enabled=true}else if(cv.plans)cv.plans.enabled=false;renderPlansEditor(box);return}
    if(t.dataset.pf==='on'){cv.plans[box.dataset.tab].on=t.checked;renderPlansEditor(box)}
    if(t.dataset.pshift!=null&&cv.plans&&cv.plans.B){cv.plans.B.shift=+t.value;const lb=liveB(cv.plans,S().timeline);Object.assign(cv.plans.B,{rows:lb.rows,title:lb.title,blurb:lb.blurb});renderPlansEditor(box)}});
  box.addEventListener('input',e=>{const cv=plansState();const t=e.target,p=cv.plans&&cv.plans[box.dataset.tab];if(!p)return;
    if(t.dataset.pf==='title'||t.dataset.pf==='blurb')p[t.dataset.pf]=t.value;
    if(t.dataset.pr!=null)p.rows[+t.dataset.pr][t.dataset.pk]=t.value});
  box.addEventListener('click',e=>{const cv=plansState();const t=e.target.closest('button');if(!t)return;
    if(t.dataset.ptab){box.dataset.tab=t.dataset.ptab;renderPlansEditor(box);return}
    if(t.dataset.pregen!=null){if(confirm('¿Rehacer el plan B (first look) desde tu timeline actual? Se pierden los cambios hechos a mano en los planes.')){regen().then(()=>renderPlansEditor(box))}return}
    const p=cv.plans&&cv.plans[box.dataset.tab];
    if(t.dataset.pdel!=null&&p){p.rows.splice(+t.dataset.pdel,1);renderPlansEditor(box);return}
    if(t.dataset.padd!=null&&p){p.rows.push({time:'',item:''});renderPlansEditor(box);return}
    if(t.dataset.papply){const k=t.dataset.papply,src=k==='B'?liveB(cv.plans,S().timeline):cv.plans[k];if(!src||!confirm('¿Reemplazar el timeline con el plan '+k+'? Después dale Save Online.'))return;
      const st=S();const full={};(st.timeline||[]).forEach(r=>{const f=String(r.item||'').split('\n')[0].trim();if(f&&!full[f])full[f]=r.item});st.timeline=src.rows.map(r=>({time:r.time,item:full[String(r.item||'').trim()]||r.item}));if(typeof renderEditor==='function')renderEditor();toast('Plan '+k+' aplicado · dale Save Online')}});
  renderPlansEditor(box);
}


/* ---------- Preview = the real couple page, editable in place ---------- */
function openLivePreview(){
  if(typeof sync==='function'){try{sync()}catch(e){}}
  const st=S();if(!st)return;
  const m=document.createElement('div');m.className='jrLP';
  const plansChecked=!!(st.client_view&&st.client_view.plans&&st.client_view.plans.enabled);
  m.innerHTML='<div class="jrLP-bar"><div class="jrLP-t"></div>'+
    (hasCol('client_view')?'<label class="jrLP-ck"><input type="checkbox" id="jrLPPlans"'+(plansChecked?' checked':'')+'> Planes A·B·C</label>':'')+
    '<button type="button" data-lp="reload" title="Actualizar">↻</button><button type="button" data-lp="save" class="dark">Guardar</button><button type="button" data-lp="close">Cerrar</button></div>'+'<div class="jrLP-hint">Así lo ve la pareja · toca cualquier texto para editarlo · <b>Guardar</b> lo publica</div>'+
    '<iframe class="jrLP-f" src="/?timeline='+encodeURIComponent(st.public_slug||'draft')+'&jrpreview=1&t='+Date.now()+'"></iframe>';
  document.body.appendChild(m);document.body.style.overflow='hidden';
  const f=m.querySelector('iframe');const reload=()=>{const w=f.contentWindow;if(w)w.location.reload()};
  const pc=m.querySelector('#jrLPPlans');
  if(pc)pc.onchange=async()=>{const on=D.getElementById('jrPOn');if(on){on.checked=pc.checked;on.dispatchEvent(new Event('change',{bubbles:true}))}await new Promise(r=>setTimeout(r,1500));reload()};
  m.addEventListener('click',async e=>{const b=e.target.closest('[data-lp]');if(!b)return;const k=b.dataset.lp;
    if(k==='reload'){reload();return}
    if(k==='save'){try{const a=f.contentDocument&&f.contentDocument.activeElement;if(a&&a.blur)a.blur()}catch(_){}
      const oa=window.alert;window.alert=()=>{};try{await window.save();toast('Guardado ✓ · la pareja ya lo ve')}finally{window.alert=oa}return}
    if(k==='close'){try{const a=f.contentDocument&&f.contentDocument.activeElement;if(a&&a.blur)a.blur()}catch(_){}
      m.remove();document.body.style.overflow='';const pb=document.getElementById('jrPlans');if(pb)renderPlansEditor(pb);
      if(typeof renderEditor==='function'){try{renderEditor()}catch(_){}}
      const sn=document.getElementById('jrXStudioNote'),ln=document.getElementById('jrXLightNote');if(sn)sn.value=st.studio_note||'';if(ln)ln.value=st.light_note||'';}
  });
}
if(!PV)window.JRPreviewDraft=openLivePreview;
if(!PV){window.JRState=()=>{try{return state}catch(e){return null}};window.JRAll=()=>{try{return all}catch(e){return []}}}


/* ---------- Borradores automáticos: marcar como enviado ---------- */
async function markSent(){
  const st=S();if(!st||!st.id)return;st.client_view=st.client_view&&typeof st.client_view==='object'?st.client_view:{};
  if(st.client_view.sent_at)return;st.client_view.sent_at=new Date().toISOString();
  try{await fetch(API+'?id=eq.'+st.id,{method:'PATCH',headers:{...headers(),'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({client_view:st.client_view})});
    const A=ALL().find(t=>t.id===st.id);if(A)A.client_view=st.client_view;const b=document.getElementById('jrAutoDraft');if(b)b.remove()}catch(e){}
  autoDraftBanner();
}
async function unmarkSent(){
  const st=S();if(!st||!st.id||!st.client_view)return;delete st.client_view.sent_at;
  try{await fetch(API+'?id=eq.'+st.id,{method:'PATCH',headers:{...headers(),'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({client_view:st.client_view})});
    const A=ALL().find(t=>t.id===st.id);if(A)A.client_view=st.client_view}catch(e){}
  const b=document.getElementById('jrAutoDraft');if(b)b.remove();
}
/* Estado de envío de CUALQUIER timeline: "Ya se lo envié" se sincroniza con Finanzas, Pendientes y avisos */
function autoDraftBanner(){
  const st=S(),body=document.querySelector('.editorBody');if(!st||!st.id||!body)return;
  const cv=st.client_view&&typeof st.client_view==='object'?st.client_view:{},ad=cv.auto_draft,sent=cv.sent_at;
  const old=document.getElementById('jrAutoDraft');const sig=(sent||'')+'|'+st.id;
  if(old){if(old.dataset.sig===sig)return;old.remove()}
  const d=document.createElement('div');d.id='jrAutoDraft';d.dataset.sig=sig;d.className='jrX-done';
  if(sent){const dt=new Date(sent);
    d.style.cssText='margin:0 0 18px;background:#eef3ec;color:#3f5a3c;display:flex;align-items:center;gap:10px;flex-wrap:wrap';
    d.innerHTML='<span style="flex:1">✓ <b>Enviado a la pareja</b> el '+dt.toLocaleDateString('es-MX',{day:'numeric',month:'short'})+' · ya está en Finanzas y en tus avisos</span><button type="button" class="jrX-mini" id="jrUnSent">Deshacer</button>';
  }else{
    d.style.cssText='margin:0 0 18px;background:#fbf4ec;color:#7a5a2e;display:flex;align-items:center;gap:10px;flex-wrap:wrap';
    d.innerHTML='<span style="flex:1">'+(ad?'<b>Timeline base automático</b> · armado con su cuestionario'+(ad.at?' ('+new Date(ad.at).toLocaleDateString('es-MX',{day:'numeric',month:'short'})+')':'')+'. ':'')+'<b>Aún no está marcado como enviado.</b> Si ya se lo mandaste (desde aquí, Gmail o WhatsApp), márcalo para que Finanzas y tus avisos lo sepan.</span><button type="button" class="jrX-mini" id="jrMarkSent" style="background:#191816;color:#fff;border-color:#191816">✓ Ya se lo envié</button>';
  }
  const c=document.getElementById('jrXCheck');(c||body.firstChild).insertAdjacentElement('beforebegin',d);
  const m=d.querySelector('#jrMarkSent');if(m)m.onclick=async()=>{m.disabled=true;await markSent();toast('Marcado como enviado ✓ · avisado en Finanzas')};
  const u=d.querySelector('#jrUnSent');if(u)u.onclick=async()=>{if(!confirm('¿Quitar la marca de enviado?'))return;await unmarkSent();toast('Marcado como no enviado')};
}

/* ---------- dashboard: response status ---------- */
function decorateDashboard(){
  const A=ALL();if(!A.length)return;
  document.querySelectorAll('.wedding').forEach(card=>{
    if(card.dataset.jrx)return;const btn=card.querySelector('[onclick^="openTimeline"]');if(!btn)return;
    const id=(btn.getAttribute('onclick').match(/'([^']+)'/)||[])[1];const x=A.find(t=>t.id===id);if(!x)return;card.dataset.jrx='1';
    const map={accepted:['ok','Accepted ✓'],changes_requested:['warn','Changes requested'],light_accepted:['ok','Light plan ✓'],light_discuss:['warn','Wants to talk'],plan_A:['ok','Eligió B · first look'],plan_B:['warn','Eligió C · ceremonia antes'],plan_C:['ok','Eligió A · mantener']};
    let s=map[x.client_status];
    if(!s&&x.client_view&&x.client_view.auto_draft&&!x.client_view.sent_at)s=['warn','Borrador · por enviar'];
    if(!s)return;
    if(x.client_responded_at&&x.updated_at&&new Date(x.updated_at)-new Date(x.client_responded_at)>60000)s=['warn',x.client_status==='accepted'?'Updated since accepted':'Updated since reply'];
    const c=card.querySelector('.couple');if(c)c.insertAdjacentHTML('beforeend','<span class="jrX-pill '+s[0]+'" title="'+E(x.client_comment||'')+'">'+s[1]+'</span>');
  });
}

/* ---------- save(): include notes only when the columns exist ---------- */
if(typeof save==='function'&&!window.__jrxSave){
  window.__jrxSave=true;const orig=save;
  window.save=async function(){
    const st=S();if(hasCol('studio_note')&&st){
      const origFetch=window.fetch;
      window.fetch=function(u,o){if(typeof u==='string'&&u.indexOf(API)===0&&o&&(o.method==='POST'||o.method==='PATCH')&&o.body){try{const b=JSON.parse(o.body);b.studio_note=st.studio_note||null;b.light_note=st.light_note||null;if(hasCol('show_light_message'))b.show_light_message=st.show_light_message!==false;if(hasCol('client_view'))b.client_view=st.client_view||{};o={...o,body:JSON.stringify(b)}}catch(e){}}return origFetch.call(this,u,o)};
      try{return await orig.apply(this,arguments)}finally{window.fetch=origFetch}
    }
    return orig.apply(this,arguments);
  };
}

/* ---------- observer ---------- */
let busy=false;
new MutationObserver(()=>{if(busy)return;busy=true;queueMicrotask(()=>{busy=false;
  setupEditor();decorateDashboard();autoDraftBanner();
  const draft=document.querySelector('.jrDraftOverlay .publicCard');if(draft)enhanceClient(draft,true);
  const pub=document.querySelector('#app .public .publicCard');if(pub&&pub.querySelector('.publicHead')&&!document.querySelector('.jrDraftOverlay'))enhanceClient(pub,false);
})}).observe(document.documentElement,{childList:true,subtree:true});
window.JRClientExperience={analyze,withLight,toMin,fmtMin};
})();
