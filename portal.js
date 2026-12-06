/* Portal de la pareja (después de reservar): menú de inicio + Invoice · Contract · Questionnaire · Timeline,
   con botón para volver al menú y "Add to calendar" (Google y Apple/Outlook). Lo usa wedding.html cuando la reserva ya está pagada. */
(function(){
const CSS=`
.pt{max-width:600px;margin:0 auto;padding:0 18px 70px}
.cover .count{font-family:'Cormorant Garamond',serif;font-size:54px;line-height:1;color:#fff;margin-top:22px}
.cover .cu{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#cfc8bd}
.ptMenu{display:grid;gap:10px;margin-top:24px}
.ptItem{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:16px 18px;text-decoration:none;color:var(--ink);cursor:pointer;width:100%;font:inherit;text-align:left}
.ptItem .ic{flex:0 0 42px;height:42px;border-radius:50%;background:var(--paper);display:flex;align-items:center;justify-content:center;font-family:'Cormorant Garamond',serif;font-size:20px;font-style:italic}
.ptItem .tx{flex:1;min-width:0}
.ptItem b{display:block;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:25px;line-height:1.1}
.ptItem small{color:var(--muted);font-size:13px}
.ptItem .st{font-size:10px;letter-spacing:.14em;text-transform:uppercase;border-radius:999px;padding:4px 9px;white-space:nowrap;background:var(--paper);color:var(--taupe)}
.ptItem .st.ok{background:#eaf2e6;color:#3d6b33}.ptItem .st.due{background:#fbf0dc;color:#8a5a12}
.ptBack{display:inline-flex;align-items:center;gap:6px;margin:22px 0 4px;padding:9px 14px 9px 10px;border-radius:999px;border:1px solid var(--line);background:#fff;font:inherit;font-size:14px;color:var(--ink);cursor:pointer}
.calRow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}
.calRow:last-child{border:0}
.calRow b{font-weight:500;display:block}.calRow small{color:var(--muted);font-size:13px}
.calBtns{display:flex;gap:6px;flex:0 0 auto}
.calBtns a{font-size:12px;border:1px solid var(--line);border-radius:999px;padding:7px 10px;color:var(--ink);text-decoration:none;background:#fff;white-space:nowrap}
.inv .row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--line);font-size:15px}
.inv .row span:first-child{color:var(--muted)}
.inv .head{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--taupe);margin-bottom:10px}
.qIntro{background:#fbf7f0;border-left:3px solid var(--gold);border-radius:10px;padding:14px 16px;font-size:15px;color:#3c3934;margin-bottom:14px}
.qGroup{margin-top:24px}
.qGroup h3{font-family:'Cormorant Garamond',serif;font-weight:400;font-size:26px;margin:0 0 10px}
.qQ{margin-bottom:14px}
.qQ label{display:block;font-size:14px;color:#2f2c28;margin-bottom:6px}
.qQ input,.qQ textarea,.qQ select{width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font:inherit;font-size:15px;background:#fff;color:var(--ink)}
.qQ .hint{font-size:12px;color:var(--muted);margin:-2px 0 6px}
.qBar{position:sticky;bottom:0;background:linear-gradient(transparent,var(--paper) 30%);padding:18px 0 calc(10px + env(safe-area-inset-bottom));display:grid;gap:8px}
ul.incl{margin:8px 0 0;padding-left:18px;color:#3c3934;font-size:15px}ul.incl li{margin:4px 0}
#signSheet{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:20px}.ssBack{position:absolute;inset:0;background:rgba(25,24,22,.4)}.ssCard{position:relative;background:#fff;width:100%;max-width:330px;border-radius:20px;padding:20px 18px 16px;box-shadow:0 12px 34px rgba(0,0,0,.22);text-align:center}.ssCard b.t{display:block;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:24px;margin-bottom:4px}.ssCard p{color:#3c3934;font-size:14px;margin:0 0 14px}.ssCard .btn{padding:12px;font-size:15px}.ssChk{display:flex;gap:8px;align-items:flex-start;text-align:left;font-size:13px;color:#3c3934;margin:12px 0 10px;cursor:pointer}.ssChk input{width:18px;height:18px;margin-top:1px;accent-color:#191816;flex:none}#ssLaterGo:disabled{opacity:.45}.ssLink{background:none;border:0;color:var(--muted);font:inherit;font-size:13px;text-decoration:underline;margin-top:10px;cursor:pointer}
.payBox{margin-top:16px}.payNow{background:linear-gradient(135deg,#c9a77c,#b08a5c)!important;color:#191816!important;font-size:17px!important;font-weight:600;letter-spacing:.02em;padding:17px 20px!important;box-shadow:0 8px 22px rgba(176,138,92,.35);border:0!important}
.wiseCard{margin-top:14px;background:#fff;border:1px solid #cfeeb6;border-radius:14px;padding:12px 14px;font-size:14px}.wiseT{font-size:14px;font-weight:500;color:#2b2925}.wiseW{font-weight:700;color:#163300;background:#9fe870;border-radius:5px;padding:0 5px;font-size:.92em}
.wiseRow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 4px}.wiseRow b{font-size:16px;font-weight:600;margin-left:4px}.wiseCopy{border:1px solid #163300;background:#fff;color:#163300;border-radius:999px;padding:4px 12px;font:inherit;font-size:12px;cursor:pointer}
.wiseHow{color:var(--muted);font-size:13px}.wiseHow a{color:#163300;font-weight:600}
.qAns{white-space:pre-line;font-size:15px;line-height:1.5;color:#2b2925;background:#fff;border:1px solid var(--line);border-radius:12px;padding:11px 14px}.qAns.empty{color:#a39d94;font-style:italic}
.qChips{display:flex;flex-wrap:wrap;gap:6px}.qChip{background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:14px}
.qCbs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.qCb{display:flex!important;align-items:center;gap:8px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0!important;font-size:14px;cursor:pointer}.qCb input{width:18px!important;height:18px;margin:0;padding:0;accent-color:#191816;flex:none}.qCb:has(input:checked){border-color:#191816;background:#fbf7f0}
.qPrintHead{display:none}.qOther{margin-top:8px}.qQ textarea{min-height:84px;resize:none;overflow:hidden}.qActs{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}.qActs .btn{flex:1;min-width:150px}
@media print{body.printQ .qPrintHead{display:block;font-size:13px;color:#555;margin:-4px 0 14px}body.printQ .signed{display:none}body.printQ .cover,body.printQ .ptBack,body.printQ .qActs,body.printQ .qBar,body.printQ .appCard,body.printQ .sign,body.printQ .stBanner,body.printQ #studioBanner{display:none!important}body.printQ{background:#fff}body.printQ .qAns,body.printQ .qChip{border-color:#ddd}body.printQ .qQ{break-inside:avoid}body.printQ .qGroup h3{break-after:avoid}}
.appCard{margin-top:14px}.appHead{display:flex;gap:14px;align-items:center}.appHead img{border-radius:12px;flex:none;box-shadow:0 2px 8px rgba(0,0,0,.18)}.appHead b{display:block;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:22px;line-height:1.15}.appHead small{color:var(--muted);font-size:13px}.appSteps{list-style:none;margin:14px 0 8px;padding:0;display:grid;gap:9px}.appSteps li{display:flex;gap:10px;align-items:center;font-size:15px}.appSteps .n{flex:none;width:24px;height:24px;border-radius:50%;background:#191816;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center}.appFoot{color:var(--muted);font-size:13px}
.pdfView{border:1px solid #e6e0d6;border-radius:12px;overflow:hidden;background:#f4f1ec;height:70vh;min-height:420px;-webkit-overflow-scrolling:touch;overflow-y:auto}.pdfView iframe{width:100%;height:100%;border:0;display:block}
.ptSaved{font-size:12px;color:var(--muted);text-align:center}
.sigPair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.sigPair .sigbox+.sigbox{margin-top:0}
.sigPair .sigline{font-size:24px;min-height:48px}
@media(max-width:420px){.calRow{flex-direction:column;align-items:flex-start}.sigPair{grid-template-columns:1fr}}
`;
const $=id=>document.getElementById(id);
const esc=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const usd=n=>'$'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2})+' USD';
const dfmt=d=>d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const pdate=s=>{const[y,m,d]=String(s).slice(0,10).split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const ymd=d=>d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
const SITE='https://timeline.jonhyandrosephotography.com',PORTAL='https://weddings.jonhyandrosephotography.com/';

// ---------- Cuestionario (mismas preguntas que el de Studio Ninja, en el mismo orden) ----------
const Q=[
 ['About you',[
  ["Bride's full name",'t','name1'],['How does the bride prefer to be called?','t'],["Groom's full name",'t','name2'],['How does the groom prefer to be called?','t'],['Your Instagram handles','t','','So we can tag you when we share your photos. E.g. @bride · @groom',null,'q50'],
  ['How did you meet?','a'],['How long have you been together?','t'],["What's one of your favorite memories together with your partner?",'a'],
  ['What is your favorite thing to do together on a Sunday?','a'],['If you could choose 3 words to describe your relationship, what would they be?','t'],
  ['What are the 3 most important things for you that describe your perfect wedding?','a','','The more details the better, you can write a scene you imagine to happen!'],
  ['What are the 3 most important things you want to remember from your wedding day?','a'],['What do you expect from us as a photographers?','a']]],
 ['Your photos',[
  ['What photo styles would you like us to include?','cb','','Choose all that you love',['Traditional','Romantic','Candid','Editorial','Documentary','Model','Blurry',"What's trending"]],['Are there any poses that make you feel uncomfortable?','a'],
  ['Would you like photos of the "getting ready"?','sel','','',['Yes please, we both want all the experience!!','No, thank you','Just for bride','Just for groom','Only when the bride and groom are fully dressed','Only when bride is fully dressed','Only when groom is fully dressed']],['Would you like a magazine-style photo session?','sel','','',['YES! For both','Just for bride','Just for groom','No, thank you'],'q49','',true],['Will you want a first look?','yn','','A first look gives you a private moment together and more time for couple portraits in the best light.'],
  ['Will you want a dad/mom/siblings reveal?','yn'],['Will you want a bridesmaids reveal?','yn'],['Are you both writing personal vows?','yn']]],
 ['Family',[
  ['For the family portraits, is important for you to have photos with:','sel','','',['Immediate Family','Extended Family']],
  ['Are there any family situations that I should be aware of so as not to create an awkward moment when taking pictures?','a','','E.g. divorce, separation, loss of a family member?'],
  ['If there is a situation, how would you like the family photos to be taken?','a'],
  ['Is there a specific photo with someone in your family that you are dying to have and we cannot miss?','a','','E.g. with your great-grandmother, grandmother, your lifelong favorite cousin'],
  ['Are there any specific photos or moments that are important to a family member?','a']]],
 ['Your team',[
  ['Will there be other photographers at the wedding besides our team?','t'],['Do you have videography service?','t','','Enter the name of the company'],
  ['Confirm the wedding package that you hired','t','package'],['Do you have any additional services contracted?','cb','','',['No','Extra photographer','Extra hour','Welcome party / Rehearsal','Drone'],'',true],
  ["Bride's phone number?",'t','phone'],['Another phone or best way to contact','t'],['Name and best way to contact your wedding coordinator?','t','planner']]],
 ['Your day',[
  ['Wedding date','t','date'],['Location of event','t','venue'],['Ceremony type or multiple ceremonies?','cb','','Choose all that apply',['Symbolic','Civil','Christian','Catholic','Hindu','Maya','Chinese','Jewish'],'',true],['Estimated guests?','t','guests'],
  ['How many bridesmaids and groomsmen?','t'],["Bride's getting ready location?",'t'],["Groom's getting ready location?",'t'],
  ['Place and time of the ceremony?','t','ceremony'],['What is the most important part of the ceremony for you as a couple?','a'],['How long do you expect the ceremony to last?','t'],
  ['Will the ceremony be outdoors or will it be indoors?','t'],['Place and time of the cocktail?','t'],['Is there any special setup for the cocktail hour that you would like to be captured?','a'],
  ['Place and time of the reception?','t'],['Will there be pyrotechnics, flowers or papers at first dance time or at the end of the ceremony?','a','','This helps us plan the lighting.'],
  ['Do you have any specific events or surprises planned that you need to know about in advance?','a','','E.g. A dance your family organized for you'],
  ["We love getting to know the entire team that makes each wedding possible! Can you share the wedding vendors behind yours and their IG accounts once you have everyone?",'a']]]
];
const ALLQ=Q.flatMap(g=>g[1]);{let n=0;ALLQ.forEach(q=>{q.k=q[5]||('q'+(++n))})}

let P=null,API=null,view='home';
function css(){if($('ptCss'))return;const s=document.createElement('style');s.id='ptCss';s.textContent=CSS;document.head.appendChild(s)}
function wd(){return pdate(P.wedding_date)}
function first(){return String(P.couple||'').split(/\s*(?:&|\band\b|\+)\s*/i).map(x=>x.trim().split(/\s+/)[0]).filter(Boolean).join(' & ')}
function bal(){return P.balance_usd!=null?Math.max(0,Number(P.balance_usd)):Math.max(0,Number(P.total_usd||0)-paidSum())}
function paidSum(){return (P.payments||[]).reduce((a,p)=>a+Number(p.amount_usd||0),0)}
function qDone(){return !!(P.questionnaire&&P.questionnaire.submitted_at)}
function signed(){return !!P.signed_name}
function isS(){return P.kind==='session'}
function incl(){const l=String(P.package_details||'').split('\n').map(x=>x.replace(/^[-•·]\s*/,'').trim()).filter(Boolean);return l.length?'<ul class="incl">'+l.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':''}
function inclCard(){const h=incl();return h?'<div class="card" style="margin-top:14px"><div class="num" style="margin-bottom:2px">What\'s included</div><b style="font-family:\'Cormorant Garamond\',serif;font-weight:400;font-size:26px">'+esc(P.package_name||'')+'</b>'+h+'</div>':''}
function dueDate(){return isS()?wd():addDays(wd(),-30)}
function onFile(){return !signed()&&!!P.contract_url}
function isPdf(){return /\/storage\/v1\/object\/public\/contracts\//.test(String(P.contract_url||''))}
function pdfDl(){return P.contract_url+'?download='+encodeURIComponent('Jonhy & Rose Agreement - '+(P.couple||'')+'.pdf')}
function qImported(){const a=(P.questionnaire&&P.questionnaire.answers)||{};return qDone()&&!Object.keys(a).some(k=>/^q\d+$/.test(k))}
let editQ=false;

// ---------- Calendario ----------
function events(){
  const d=wd(),pk=P.package_name||'',venue=P.venue||'';
  const ev=[{id:'wed',title:isS()?'Photo session · Jonhy & Rose Photography':'Our wedding · Jonhy & Rose Photography',start:d,end:addDays(d,1),loc:venue,
    det:'Photography by Jonhy & Rose Photography Studio\n'+(isS()?'Session: ':'Collection: ')+pk+(P.session_time?'\nTime: '+P.session_time:'')+(isS()&&bal()>0?'\nBalance due on your session day: '+usd(bal()):'')+'\nYour portal: '+portalUrl(),alarm:isS()?-1:-7,label:isS()?'Your session':'Your wedding day',sub:dfmt(d)+(P.session_time?' · '+P.session_time:'')+(venue?' · '+venue:'')+(isS()&&bal()>0?' · balance due that day':'')}];
  if(bal()>0&&!isS()){const due=addDays(d,-30);ev.push({id:'pay',title:'Wedding photography balance due · Jonhy & Rose',start:due,end:addDays(due,1),loc:'',
    det:'Remaining balance: '+usd(bal())+'\nPay securely from your portal: '+portalUrl('invoice'),alarm:-3,label:'Balance due',sub:dfmt(due)+' · '+usd(bal())})}
  if(!qDone()&&!isS()){const qd=addDays(d,-90);ev.push({id:'q',title:'Wedding questionnaire for Jonhy & Rose',start:qd,end:addDays(qd,1),loc:'',
    det:'Fill out your wedding questionnaire so we can build your photography timeline: '+portalUrl('questionnaire'),alarm:-2,label:'Questionnaire',sub:'Recommended by '+dfmt(qd)})}
  return ev;
}
function gUrl(e){return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(e.title)+'&dates='+ymd(e.start)+'/'+ymd(e.end)+'&details='+encodeURIComponent(e.det)+(e.loc?'&location='+encodeURIComponent(e.loc):'')}
function ics(list){
  const st=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');const f=s=>String(s).replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n');
  let o='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Jonhy & Rose//Portal//EN\r\nCALSCALE:GREGORIAN\r\n';
  list.forEach(e=>{o+='BEGIN:VEVENT\r\nUID:'+e.id+'-'+P.slug+'@jonhyandrose\r\nDTSTAMP:'+st+'\r\nDTSTART;VALUE=DATE:'+ymd(e.start)+'\r\nDTEND;VALUE=DATE:'+ymd(e.end)+'\r\nSUMMARY:'+f(e.title)+'\r\nDESCRIPTION:'+f(e.det)+'\r\n'+(e.loc?'LOCATION:'+f(e.loc)+'\r\n':'')+
    'BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:'+f(e.title)+'\r\nTRIGGER:-P'+Math.abs(e.alarm)+'D\r\nEND:VALARM\r\nEND:VEVENT\r\n'});
  return o+'END:VCALENDAR\r\n';
}
function b64u(t){const b=new TextEncoder().encode(t);let s='';b.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function icsHref(list){return '/api/ics?n='+encodeURIComponent((list[0]&&list[0].id||'event')+'-'+(P.slug||''))+'&d='+b64u(ics(list))}
function calCard(only){
  const ev=events().filter(e=>!only||only.includes(e.id));
  return '<div class="card"><div class="num" style="margin-bottom:2px">Add to your calendar</div>'+ev.map(e=>'<div class="calRow"><div><b>'+esc(e.label)+'</b><small>'+esc(e.sub)+'</small></div><div class="calBtns"><a target="_blank" rel="noopener" href="'+gUrl(e)+'">Google</a><a href="'+icsHref([e])+'">Apple · Outlook</a></div></div>').join('')+'</div>';
}

// ---------- Pantallas ----------
function portalUrl(v){return (P.brand==='vv'?'https://portal.velvetvowsstudio.com/':P.brand==='pic'?'https://picby.jonhyandrosephotography.com/':PORTAL)+(P.slug||'')+(v?'#'+v:'')}
function back(){return '<button class="ptBack" type="button" onclick="JRPortal.go(\'home\')">← Menu</button>'}
function item(v,ic,t,sub,st,cls){return '<button class="ptItem" type="button" onclick="JRPortal.go(\''+v+'\')"><span class="ic">'+ic+'</span><span class="tx"><b>'+t+'</b><small>'+sub+'</small></span>'+(st?'<span class="st '+(cls||'')+'">'+st+'</span>':'')+'</button>'}
function standalone(){try{return window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}}
function appCard(){if(standalone())return '';const ua=navigator.userAgent||'',and=/Android/i.test(ua);
  const st=(n,t)=>'<li><span class="n">'+n+'</span><span>'+t+'</span></li>';
  const shareIc='<svg width="15" height="18" viewBox="0 0 15 18" aria-hidden="true" style="vertical-align:-3px"><path d="M7.5 1v10M4 4.5 7.5 1 11 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 7.5H2.5v9h10v-9H10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  return '<div class="card appCard"><div class="appHead"><img src="/portal-icon-180.png?v=1" alt="" width="52" height="52"><div><b>Keep your '+(isS()?'client':'wedding')+' portal on your phone</b><small>One tap from your home screen, like an app</small></div></div><ol class="appSteps">'+
   (and?st(1,'Open this page in <b>Chrome</b>')+st(2,'Tap the menu <b>⋮</b> at the top right')+st(3,'Tap <b>Add to Home screen</b>, then <b>Add</b>')
       :st(1,'Open this page in <b>Safari</b>')+st(2,'Tap the Share button '+shareIc+' at the bottom')+st(3,'Choose <b>Add to Home Screen</b>, then tap <b>Add</b>'))+
   '</ol><small class="appFoot">You\'ll see <b>'+(isS()?'J&amp;R Portal':'J&amp;R Wedding')+'</b> with our monogram on your home screen.</small></div>'}
function home(){
  const days=Math.ceil((wd()-new Date())/864e5);
  const due=addDays(wd(),-30),qd=addDays(wd(),-90);
  const invSt=bal()<=0?['Paid','ok']:['Balance '+usd(bal()).replace(' USD',''),'due'];
  if(isS())return '<div class="ptMenu">'+item('invoice','$','Invoice',bal()>0?'Balance due on your session day':'Paid in full · thank you',invSt[0],invSt[1])+
    item('contract','§','Contract',signed()?'Signed '+dfmt(new Date(P.signed_at)):onFile()?(isPdf()?'Signed · view or download PDF':'Your agreement on file'):'Read and sign your session agreement',signed()?'Signed':onFile()?(isPdf()?'Signed':'On file'):'To sign',signed()||onFile()?'ok':'due')+
    '</div>'+inclCard()+'<div style="margin-top:14px">'+calCard()+'</div>'+appCard();
  return '<div class="ptMenu">'+
    item('invoice','$','Invoice',bal()>0?'Balance due '+dfmt(due):'Paid in full · thank you',invSt[0],invSt[1])+
    item('contract','§','Contract',signed()?'Signed '+dfmt(new Date(P.signed_at)):onFile()?(isPdf()?'Signed · view or download PDF':'Your agreement on file'):'Read and sign your agreement',signed()?'Signed':onFile()?(isPdf()?'Signed':'On file'):'To sign',signed()||onFile()?'ok':'due')+
    item('questionnaire','?','Questionnaire',qDone()?'Received '+dfmt(new Date(P.questionnaire.submitted_at))+' · you can update it':'Best around '+dfmt(qd),qDone()?'Received':'Pending',qDone()?'ok':'')+
    item('timeline','◷','Timeline',P.timeline_slug?'Your photography timeline':'We build it with your questionnaire',P.timeline_slug?'Ready':'Soon',P.timeline_slug?'ok':'')+
  '</div>'+inclCard()+'<div style="margin-top:14px">'+calCard()+'</div>'+appCard();
}
const WISE_URL='https://wise.com/pay/me/jonathana1856';
function wiseOff(b){return b<500?0:b<2000?40:b<4000?75:150}
function wiseCard(){const b=bal();if(b<=0)return '';
  if(P.currency==='MXN')return P.transfer_info?'<div class="wiseCard"><div class="wiseT">Transferencia bancaria</div><div class="wiseHow" style="white-space:pre-line;margin:6px 0 8px">'+esc(P.transfer_info)+'</div><div class="wiseRow"><span>Monto <b>$'+b.toLocaleString('en-US')+' MXN</b></span><button type="button" class="wiseCopy" onclick="navigator.clipboard&&navigator.clipboard.writeText('+JSON.stringify(P.transfer_info).replace(/"/g,'&quot;')+');this.textContent=\'✓\'">Copiar</button></div><div class="wiseHow">Pongan su nombre en el concepto y, cuando transfieran, suban aquí la captura del comprobante.</div>'+(window.JRProof?JRProof.html(false):'')+'</div>':'';
  if(isS())return '<div class="alt">Prefer Wise? <a href="'+WISE_URL+'" target="_blank" rel="noopener">Pay with Wise</a> and send us the receipt.</div>';
  const off=(P.client&&P.client.no_wise_off)?0:wiseOff(b),amt=b-off,a=usd(amt);
  return '<div class="wiseCard"><div class="wiseT">'+(off?'Save '+usd(off).replace(' USD','')+' paying with <span class="wiseW">Wise</span>':'Pay with <span class="wiseW">Wise</span>')+'</div>'+
   '<div class="wiseRow"><span>Your amount <b>'+a+'</b></span><button type="button" class="wiseCopy" onclick="JRPortal.copyAmt(this,\''+amt+'\')">Copy</button></div>'+
   '<div class="wiseHow">Copy it, tap <a href="'+WISE_URL+'" target="_blank" rel="noopener" onclick="window.jrTrack&&jrTrack(\'pay_click\',{method:\'wise\',amount:'+amt+',what:\'balance\'})">Pay with Wise</a> and paste it as the amount.</div></div>'}
function invoice(){
  const pays=(P.payments||[]).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const due=dueDate();
  return back()+'<div class="sec" style="margin-top:12px"><div class="num">Invoice</div><h2>'+(isS()?'Your session':'Your collection')+'</h2>'+
  '<div class="card inv"><div class="head"><span>Jonhy &amp; Rose Photography Studio</span></div>'+
  '<div class="row"><span>Billed to</span><span>'+esc(P.couple)+'</span></div>'+
  '<div class="row" style="display:block"><div style="display:flex;justify-content:space-between;gap:12px"><span>'+(isS()?'Session':'Collection')+'</span><span>'+esc(P.package_name)+'</span></div>'+incl()+'</div>'+
  '<div class="row"><span>'+(isS()?'Session':'Wedding')+'</span><span>'+dfmt(wd())+(P.session_time?' · '+esc(P.session_time):'')+'</span></div>'+
  ((P.client&&Number(P.client.code_off)>0)?'<div class="row"><span>Collection price</span><span>'+usd(P.client.list_price)+'</span></div><div class="row"><span>'+esc(P.client.code||'Bonus')+'</span><span>−'+usd(P.client.code_off)+'</span></div>':'')+
  '<div class="row"><span>'+(isS()?'Session total':'Collection total')+'</span><span>'+usd(P.total_usd)+'</span></div>'+
  pays.map(p=>'<div class="row"><span>Paid '+dfmt(pdate(p.date))+(p.method?' · '+esc(p.method):'')+'</span><span>−'+usd(p.amount_usd)+'</span></div>').join('')+
  '<div class="big"><span>'+(bal()>0?(isS()?'Balance due on your session day':'Balance due '+dfmt(due)):'Paid in full')+'</span><b>'+usd(bal()).replace(' USD','')+'</b></div></div>'+
  (bal()>0?'<div class="payBox">'+(P.currency==='MXN'?wiseCard():'')+(P.pay_url?'<a class="btn payNow" href="'+esc(P.pay_url)+'" target="_blank" rel="noopener" onclick="window.jrTrack&&jrTrack(\'pay_click\',{method:\'stripe\',amount:'+bal()+',what:\'balance\'})">Pay now · '+usd(bal())+'</a><div class="lock">🔒 Secure checkout by Stripe · card, Apple Pay, Google Pay</div>':'')+(P.currency==='MXN'?'':wiseCard())+'</div>':'')+
  (bal()>0&&!isS()?'<p style="color:var(--muted);font-size:14px;margin-top:16px">We\'ll send you a friendly reminder before the due date. You can pay any time before then.</p>'+calCard(['pay']):'')+
  '</div>';
}
function contract(){
  if(onFile()&&isPdf())return back()+'<div class="sec" style="margin-top:12px"><div class="num">Contract</div><h2>Your signed agreement</h2><div class="card"><p style="margin:0 0 14px">This is the agreement you signed when you booked your date with us. You can read it right here or download a copy for your records.</p><div class="pdfView"><iframe src="'+esc(P.contract_url)+'#view=FitH" title="Your signed agreement" loading="lazy"></iframe></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="'+esc(pdfDl())+'">Download PDF</a><a class="btn light" href="'+esc(P.contract_url)+'" target="_blank" rel="noopener">Open full screen</a></div></div></div>';
  if(onFile()&&P.contract_url==='on_file')return back()+'<div class="sec" style="margin-top:12px"><div class="num">Contract</div><h2>Your agreement</h2><div class="card"><p style="margin:0 0 14px">Your agreement was completed when you booked your date, and it\'s safely on file with us. Need a copy? Just ask and we\'ll send it right over.</p><a class="btn light" href="mailto:jonhyandrose@gmail.com?subject='+encodeURIComponent('Copy of our agreement · '+P.couple)+'">Request a copy</a></div></div>';
  if(onFile())return back()+'<div class="sec" style="margin-top:12px"><div class="num">Contract</div><h2>Your agreement</h2><div class="card"><p style="margin:0 0 14px">Your agreement was completed when you booked your date, and it lives in your client account with us. You can read or download it there anytime.</p><a class="btn" href="'+esc(P.contract_url)+'" target="_blank" rel="noopener">Open your agreement</a></div></div>';
  return back()+'<div class="sec" style="margin-top:12px"><div class="num">Contract</div><h2>Your agreement</h2>'+
  (signed()?'<div class="signed">✓ Signed by <b>'+esc(P.signed_name)+'</b> on '+dfmt(new Date(P.signed_at))+'.</div>':'<div class="pvNote" style="margin-top:0">Please read your agreement and sign it at the end of this page. A signed copy will always be here for you.</div>')+
  '<div class="card agree-body" style="max-height:none;margin-top:12px" id="ptAg">Loading…</div>'+
  (signed()?'<button class="btn light" type="button" style="margin-top:12px" onclick="JRPortal.print()">Download your signed agreement</button>':
   '<div class="sigbox" style="margin-top:14px"><div class="who">Signed by</div><input id="ptSg" autocomplete="name" placeholder="Your full name"><div class="sigline" id="ptSv"></div><div class="sigmeta"><span>Client</span><span id="ptSd"></span></div></div>'+
   '<label class="chk"><input type="checkbox" id="ptTc"><span>I\'ve read the full agreement, agree to it, and accept that typing my name above is my electronic signature.</span></label>'+
   '<button class="btn" id="ptSignB" disabled type="button" onclick="JRPortal.sign()">Sign agreement</button>')+
  '</div>';
}

const qN=x=>String(x||'').toLowerCase().replace(/tradicional/g,'traditional').replace(/symbolical/g,'symbolic').replace(/rehearshal/g,'rehearsal').replace(/[^a-z0-9]+/g,'');
function qSplit(q,v){const opts=q[4]||[],sel=[],other=[];const parts=String(v||'').split(' · ');const tail=parts.slice(1).join(' · ').trim();parts[0].split(/\s*,\s*/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const y=x.replace(/^other:\s*/i,'');const o=opts.find(o=>qN(o)===qN(y));if(o){if(!sel.includes(o))sel.push(o)}else if(!/^other$/i.test(y))other.push(y)});if(tail)other.push(tail);return{sel,other:other.join(', ')}}
function qShow(q,v){if(!v)return '<div class="qAns empty">Not answered yet</div>';
  if(q[1]==='cb'){const r=qSplit(q,v);const chips=r.sel.map(x=>'<span class="qChip">✓ '+esc(x)+'</span>').join('')+(r.other?'<span class="qChip">'+esc(r.other)+'</span>':'');return '<div class="qChips">'+chips+'</div>'}
  return '<div class="qAns">'+esc(v)+'</div>'}
function qGrow(el){el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'}
function questionnaire(){
  if(qImported()&&!editQ){const ch=((P.questionnaire.answers||{}).changes)||'';return back()+'<div class="sec" style="margin-top:12px"><div class="num">Questionnaire</div><h2>Your wedding day, in your words</h2><div class="signed">✓ We received your questionnaire on '+dfmt(new Date(P.questionnaire.submitted_at))+'. Thank you!</div><div class="card" style="margin-top:12px"><p style="margin:0 0 10px"><b>Anything new or changed since then?</b> Times, places, people, special moments… tell us here and we\'ll update your timeline.</p><div class="qQ"><textarea id="qChanges" rows="5" placeholder="E.g. Our ceremony moved to 4:30 pm, we\'d love more detail shots">'+esc(ch)+'</textarea></div><button class="btn" type="button" onclick="JRPortal.sendChanges()">Send to Jonhy &amp; Rose</button><div class="ptSaved" id="ptSaved">'+(ch?'Last sent '+new Date(P.questionnaire.saved_at).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}):'')+'</div></div><button class="btn light" type="button" style="margin-top:10px" onclick="JRPortal.editQ()">Fill out the full questionnaire again</button></div>'}
  const a=(P.questionnaire&&P.questionnaire.answers)||{},qd=addDays(wd(),-90);
  const pre={name1:[P.client&&P.client.name1,P.client&&P.client.last1].filter(Boolean).join(' '),name2:[P.client&&P.client.name2,P.client&&P.client.last2].filter(Boolean).join(' '),
    package:P.package_name,phone:P.client&&P.client.phone,planner:P.client&&P.client.planner,date:dfmt(wd()),venue:P.venue,guests:P.client&&P.client.guests,ceremony:P.client&&P.client.ceremony_time};
  let i=0;
  const lock=qDone()&&!editQ;
  const field=(q)=>{const k=q.k,v=a[k]!=null?a[k]:(q[2]&&pre[q[2]]||'');
    if(lock)return '<div class="qQ"><label>'+esc(q[0])+'</label>'+qShow(q,v)+'</div>';
    let inp;
    if(q[1]==='a')inp='<textarea rows="3" id="'+k+'" oninput="JRPortal.grow(this)">'+esc(v)+'</textarea>';
    else if(q[1]==='yn'||q[1]==='sel'){const opts=q[1]==='yn'?['Yes','No','Not sure yet']:q[4];const list=v&&!opts.includes(v)?[v].concat(opts):opts;inp='<select id="'+k+'"><option value=""></option>'+list.map(o=>'<option'+(o===v?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select>'}
    else if(q[1]==='cb'){const r=qSplit(q,v);inp='<div class="qCbs" id="'+k+'">'+q[4].map(o=>'<label class="qCb"><input type="checkbox" value="'+esc(o)+'"'+(r.sel.includes(o)?' checked':'')+'><span>'+esc(o)+'</span></label>').join('')+'</div>'+((q[6]||r.other)?'<input class="qOther" id="'+k+'_o" placeholder="Other (tell us)" value="'+esc(r.other)+'">':'')}
    else inp='<input id="'+k+'" value="'+esc(v)+'">';
    return '<div class="qQ"><label'+(q[1]==='cb'?'':' for="'+k+'"')+'>'+esc(q[0])+'</label>'+(q[3]?'<div class="hint">'+esc(q[3])+'</div>':'')+inp+'</div>'};
  return back()+'<div class="sec" style="margin-top:12px"><div class="num">Questionnaire</div><h2>Your wedding day, in your words</h2><div class="qPrintHead">Wedding questionnaire · '+esc(P.couple||'')+' · '+dfmt(wd())+(P.venue?' · '+esc(P.venue):'')+'</div>'+
  (qDone()?'<div class="signed">✓ Received on '+dfmt(new Date(P.questionnaire.submitted_at))+'. Thank you!'+(lock?' If anything has changed (times, places, people), you can update your answers here.':' Make your changes below and tap <b>Send updated answers</b>.')+'</div>'+(lock?'<div class="qActs"><button class="btn light" type="button" onclick="JRPortal.editQ()">Update my answers</button><button class="btn light" type="button" onclick="JRPortal.printQ()">Download PDF</button></div>':''):
  '<div class="qIntro"><b>We highly recommend filling this out about 3 months before your wedding</b> (around '+dfmt(qd)+').<br><br>By then your plans are solid: ceremony time, venue spaces, your planner and your vendors are confirmed. That way we build your photography timeline on what will really happen on your day, around the best light, and not on plans that may still change.<br><br>You can start now and save as you go. Nothing is sent until you tap <b>Send questionnaire</b>.</div>'+calCard(['q']))+
  Q.map(g=>'<div class="qGroup"><h3>'+esc(g[0])+'</h3>'+g[1].filter(q=>!q[7]||a[q.k]).map(field).join('')+'</div>').join('')+
  (lock?'':'<div class="qBar"><button class="btn" type="button" onclick="JRPortal.saveQ(true)">'+(qDone()?'Send updated answers':'Send questionnaire')+'</button><button class="btn light" type="button" onclick="JRPortal.saveQ(false)">Save and finish later</button><div class="ptSaved" id="ptSaved">'+(P.questionnaire&&P.questionnaire.saved_at?'Saved '+new Date(P.questionnaire.saved_at).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}):'')+'</div></div>')+
  '</div>';
}
function timeline(){
  return back()+'<div class="sec" style="margin-top:12px"><div class="num">Timeline</div><h2>Your photography timeline</h2>'+
  (P.timeline_slug?'<div class="card"><p style="margin:0 0 14px">Your timeline is ready. Take a look, and tell us if it looks perfect or if you\'d like any changes.</p><a class="btn" href="'+SITE+'/?timeline='+encodeURIComponent(P.timeline_slug)+'" onclick="window.jrTrack&&jrTrack(\'open_timeline\')">Open your timeline</a></div>':
   '<div class="card"><p style="margin:0">We build your timeline from your questionnaire, around your ceremony time and the best light of the day. You\'ll find it right here about <b>2 months before your wedding</b>.</p>'+(qDone()?'':'<button class="btn light" type="button" style="margin-top:14px" onclick="JRPortal.go(\'questionnaire\')">Go to your questionnaire</button>')+'</div>')+
  '</div>';
}
function render(){
  const v=view,box=$('ptBody');
  box.innerHTML=({home,invoice,contract,questionnaire,timeline}[v]||home)();
  if(window.JRProof&&P.currency==='MXN'&&box.querySelector('.jrp')){JRProof.bind(box,P.slug,'balance');(typeof rpc==='function'?rpc('proof_status',{p_slug:P.slug}):Promise.resolve(null)).then(r=>{if(r&&r.balance){const bx=box.querySelector('.jrpBox');if(bx){bx.style.display='none';bx.insertAdjacentHTML('beforebegin','<div class="jrpOk" style="margin-top:12px;padding:12px 14px;border-radius:12px;background:#eef5ea;color:#2f5d27;font-size:14px">✓ <b>Comprobante recibido.</b> Lo estamos confirmando con el banco.</div>')}}}).catch(()=>{})}
  if(window.jrTrack&&['invoice','contract','questionnaire','timeline'].includes(v))jrTrack('view_'+v);
  if(v==='contract')fillContract();
  window.scrollTo(0,v==='home'?0:$('ptBody').offsetTop-10);
}
async function fillContract(){
  const el=$('ptAg');if(!el)return;
  if(signed()&&P.signed_agreement){el.innerHTML='<div style="white-space:pre-line">'+esc(P.signed_agreement)+'</div>'}else{el.innerHTML=await API.agreementHTML(P)}
  el.insertAdjacentHTML('beforeend',API.sigHTML(P));
  if(!signed()){const s=$('ptSg'),c=$('ptTc'),b=$('ptSignB');const u=()=>{$('ptSv').textContent=s.value.trim();$('ptSd').textContent=s.value.trim()?dfmt(new Date()):'';b.disabled=!(c.checked&&s.value.trim().split(/\s+/).length>=2)};s.oninput=u;c.onchange=u}
}
function answers(){const a={};ALLQ.forEach(q=>{const k=q.k;let v='';
  if(q[1]==='cb'){const box=$(k);if(!box)return;const sel=[...box.querySelectorAll('input:checked')].map(x=>x.value);const o=$(k+'_o');if(o&&o.value.trim())sel.push('Other: '+o.value.trim());v=sel.join(', ')}
  else{const e=$(k);if(!e)return;v=e.value.trim()}
  if(v)a[k]=v});return a}
function asText(a){return 'Answered Questions\n'+ALLQ.filter(q=>!q[7]||a[q.k]).map((q,i)=>'Q'+(i+1)+': '+q[0]+(a[q.k]?' '+a[q.k]:'')).join('\n')}
function signSheet(){
  if(signed()||onFile()||new URLSearchParams(location.search).get('studio'))return;
  let k='jrLater_'+P.slug,t=0;try{t=Number(localStorage.getItem(k)||0)}catch(e){}
  if(t&&Date.now()-t<48*36e5)return;
  if((location.hash||'').slice(1)==='contract')return;
  const d=document.createElement('div');d.id='signSheet';d.innerHTML='<div class="ssBack"></div><div class="ssCard" role="dialog" aria-label="Sign your agreement">'+
   '<b class="t">Sign your agreement</b><p>'+(isS()?'Your session is reserved!':'Your date is reserved!')+' One last step: sign your agreement. It takes a minute.</p>'+
   '<button class="btn" type="button" id="ssNow">Read &amp; sign now</button>'+
   '<button class="ssLink" type="button" id="ssLaterB">Read and sign later</button>'+
   '<div id="ssLater" style="display:none"><label class="ssChk"><input type="checkbox" id="ssOk"><span>I understand I\'ll get an email reminder every 48 hours until it\'s signed.</span></label>'+
   '<button class="btn light" type="button" id="ssLaterGo" disabled>OK, later</button></div></div>';
  document.body.appendChild(d);
  const close=()=>d.remove();
  $('ssNow').onclick=()=>{close();JRPortal.go('contract')};
  $('ssLaterB').onclick=()=>{$('ssLaterB').style.display='none';$('ssLater').style.display='block'};
  $('ssOk').onchange=()=>{$('ssLaterGo').disabled=!$('ssOk').checked};
  $('ssLaterGo').onclick=()=>{try{localStorage.setItem(k,String(Date.now()))}catch(e){}if(API.signLater)API.signLater(P);close()};
}
const JRPortal={
  start(p,api){P=p;API=api;css();try{document.title=P.brand==='vv'?(P.lang==='es'?'Nuestra boda':'Our wedding')+' · Velvet Vows':P.brand==='pic'?(P.lang==='es'?(isS()?'Su sesión':'Nuestra boda'):(isS()?'Your session':'Our wedding'))+' · PIC':(isS()?'Your session':'Our wedding')+' · Jonhy & Rose';if(isS()){const m=document.querySelector('meta[name=apple-mobile-web-app-title]');if(m)m.content='J&R Portal'}}catch(e){}
    $('cTitle').textContent=P.couple;
    const days=Math.ceil((wd()-new Date())/864e5);
    $('cMeta').innerHTML=dfmt(wd())+(P.session_time?' · '+esc(P.session_time):'')+(P.venue?'<br>'+esc(P.venue):'')+(days>0?'<div class="count">'+days+'</div><div class="cu">days to go</div>':'');
    $('loading').classList.add('hide');$('main').classList.add('hide');$('done').classList.add('hide');document.querySelector('main.wrap').style.display='none';
    let w=$('portal');if(!w){w=document.createElement('main');w.id='portal';w.className='pt';w.innerHTML='<div id="ptBody"></div><div class="sign"><div class="name">Looking forward to your day,</div><small>JONHY &amp; ROSE</small></div>';document.querySelector('main.wrap').after(w)}
    view=(location.hash||'#home').slice(1);render();setTimeout(signSheet,600);
    window.onhashchange=()=>{view=(location.hash||'#home').slice(1);render()};
  },
  go(v){if(('#'+v)===location.hash||(v==='home'&&!location.hash)){view=v;render()}else location.hash=v==='home'?'':v;if(v==='home'&&!location.hash){view='home';render()}},
  async sign(){const b=$('ptSignB');b.disabled=true;b.textContent='Signing…';
    try{const r=await API.sign(P,$('ptSg').value.trim(),$('ptAg').innerText);r&&(r.signed_agreement=$('ptAg').innerText);Object.assign(P,r||{});render()}catch(e){b.disabled=false;b.textContent='Sign agreement';alert('Something went wrong. Please try again.')}},
  async saveQ(send){const a=answers();
    if(send&&!confirm('Send your questionnaire to Jonhy & Rose? You can still message us if anything changes.'))return;
    try{const r=await API.saveQuestionnaire(P,a,send,send?asText(a):null);P.questionnaire=Object.assign({},P.questionnaire,r||{answers:a,saved_at:new Date().toISOString()},send?{submitted_at:(r&&r.submitted_at)||new Date().toISOString()}:{});
      if(send){editQ=false;render()}else{$('ptSaved').textContent='Saved '+new Date().toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'})}}
    catch(e){alert('We could not save it. Please try again.')}},
  print(){API.print(P)},
  editQ(){editQ=true;render();setTimeout(()=>document.querySelectorAll('.qQ textarea').forEach(qGrow),30)},
  grow(el){qGrow(el)},
  copyAmt(btn,v){const t=String(v);const done=()=>{btn.textContent='✓ Copied';setTimeout(()=>btn.textContent='Copy',1500)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(done,()=>{});else{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();done()}},
  printQ(){editQ=false;view='questionnaire';render();document.body.classList.add('printQ');setTimeout(()=>{window.print();setTimeout(()=>document.body.classList.remove('printQ'),500)},150)},
  async sendChanges(){const t=$('qChanges').value.trim();if(!t){$('qChanges').focus();return}
    const a=Object.assign({},P.questionnaire.answers||{},{changes:t});
    try{const r=await API.saveQuestionnaire(P,a,true,'Answered Questions\nUpdate from the couple since their questionnaire: '+t);P.questionnaire=Object.assign({},P.questionnaire,r||{answers:a,saved_at:new Date().toISOString()});$('ptSaved').textContent='✓ Sent. Thank you, we\'ll take it from here.'}catch(e){alert('We could not send it. Please try again.')}},
  _questions:ALLQ,_asText:asText,_ics:()=>ics(events())
};
window.JRPortal=JRPortal;
})();
