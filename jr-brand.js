/* Marca (Jonhy & Rose / Velvet Vows), idioma (EN/ES) y moneda (USD/MXN) del portal y la página de reserva.
   Se activa con JRBrand.set(booking) en cuanto carga la reserva; traduce el texto que ya está en la página
   y todo lo que se pinte después (portal, invoice, cuestionario). */
(function(){
const VV=[
  ['Jonhy & Rose Photography Studio','Velvet Vows Studio'],['Jonhy and Rose Photography Studio','Velvet Vows Studio'],
  ['Jonhy & Rose Photography','Velvet Vows Studio'],['JONHY & ROSE PHOTOGRAPHY STUDIO','VELVET VOWS STUDIO'],
  ['JONHY & ROSE','VELVET VOWS'],['Jonhy & Rose','Velvet Vows'],['Jonhy and Rose','Velvet Vows'],['J&R Wedding','VV Wedding'],['J&R Portal','VV Portal'],
  ['Photographer · Velvet Vows Studio','Representante legal · Velvet Vows Studio'],['Fotógrafo · Velvet Vows Studio','Representante legal · Velvet Vows Studio']];
/* PIC · Photographer in Cancún (equipo by Jonhy & Rose): solo cambia lo que se ve como marca; el contrato sigue a nombre de Jonhy & Rose Photography Studio. */
const PICX=[['Send to Jonhy & Rose','Send to PIC'],['Enviar a Jonhy & Rose','Enviar a PIC'],['J&R Wedding','PIC'],['J&R Portal','PIC Portal']];
/* Español: frases completas primero (más largas antes), luego fragmentos. */
const ES=[
 ['Loading your booking…','Cargando su reserva…'],
 ['This link is not complete. Please use the link we sent you.','Este link no está completo. Usen el link que les enviamos.'],
 ['We could not find this booking.','No encontramos esta reserva.'],
 ['Please message us and we\'ll send you a fresh link.','Escríbannos y les mandamos un link nuevo.'],
 ['01 · Your collection','01 · Su paquete'],['What\'s included','Qué incluye'],
 ['Collection price','Precio del paquete'],['Collection total','Total del paquete'],['Remaining balance','Saldo restante'],['Balance due','Saldo a pagar'],['Retainer today','Anticipo hoy'],
 ['02 · Your agreement','02 · Su contrato'],['The essentials','Lo esencial'],
 ['Your date is reserved once your agreement is accepted and the','Su fecha queda apartada en cuanto aceptan el contrato y recibimos el anticipo de'],
 ['retainer is received.',''],
 ['The retainer is non-refundable and is applied to your collection total.','El anticipo no es reembolsable y se descuenta del total de su paquete.'],
 ['The remaining balance is due no later than','El saldo restante se liquida a más tardar'],['30 days before your wedding','30 días antes de su boda'],
 ['Final photos and films are delivered within about 9 weeks.','Las fotos y videos finales se entregan en aproximadamente 9 semanas.'],
 ['Please take a moment to read your full agreement. You\'ll sign it right here at the end of this page, and a signed copy will be yours to keep.','Tómense un momento para leer su contrato completo. Lo firman aquí mismo al final de la página y se quedan con una copia firmada.'],
 ['Read the full agreement','Leer el contrato completo'],['Save or print a copy','Guardar o imprimir una copia'],
 ['This agreement is valid exclusively for the wedding of','Este contrato es válido exclusivamente para la boda de'],
 ['03 · About you','03 · Sobre ustedes'],['Your details','Sus datos'],['This is the only form you\'ll fill out.','Es el único formulario que van a llenar.'],
 ['Your first name','Tu nombre'],['Last name','Apellido'],['Partner\'s first name','Nombre de tu pareja'],['Email','Correo'],
 ['Your WhatsApp or phone','Tu WhatsApp o teléfono'],['Partner\'s WhatsApp or phone','WhatsApp o teléfono de tu pareja'],
 ['Where are you from?','¿De dónde son?'],['Estimated guests','Invitados aproximados'],['Wedding planner','Wedding planner'],['Ceremony time','Hora de la ceremonia'],
 ['Anything we should know?','¿Algo que debamos saber?'],['If you have one','Si tienen'],['If you know it','Si ya la saben'],['City, country','Ciudad, país'],['Full name','Nombre completo'],
 ['04 · Sign & book','04 · Firma y reserva'],['04 · Book','04 · Reserva'],['Your signature','Su firma'],['Secure your date','Aparten su fecha'],
 ['Type your full name. That\'s your electronic signature on this agreement.','Escribe tu nombre completo. Esa es tu firma electrónica de este contrato.'],
 ['Signed by','Firmado por'],['Client','Cliente'],['Photographer','Fotógrafo'],['Signed','Firmado'],
 ['We\'ve read the full agreement and agree to it, and I accept that typing my name above is my electronic signature. We understand the','Leímos el contrato completo y estamos de acuerdo, y acepto que escribir mi nombre arriba es mi firma electrónica. Entendemos que el anticipo de'],
 ['retainer is non-refundable and applied to our total, and the remaining balance is due no later than 30 days before our wedding.','no es reembolsable y se descuenta de nuestro total, y que el saldo se liquida a más tardar 30 días antes de nuestra boda.'],
 ['We accept the essentials above. We understand the','Aceptamos lo esencial de arriba. Entendemos que el anticipo de'],
 ['retainer is non-refundable and applied to our total, and the remaining balance is due no later than 30 days before our wedding. Our full agreement will be waiting in our portal to read and sign.','no es reembolsable y se descuenta de nuestro total, y que el saldo se liquida a más tardar 30 días antes de nuestra boda. Nuestro contrato completo estará en nuestro portal para leerlo y firmarlo.'],
 ['Other ways to pay','Otras formas de pago'],['🔒 Secure checkout by Stripe · card, Apple Pay, Google Pay','🔒 Pago seguro con Stripe · tarjeta, Apple Pay, Google Pay'],['Card · Clip','Tarjeta · Clip'],['Bank transfer','Transferencia bancaria'],
 ['🔒 Secure card payment · Visa, Mastercard, Amex','🔒 Pago seguro con tarjeta · Visa, Mastercard, Amex'],
['Thank you for trusting us with your day.','Gracias por confiarnos su día.'],
 ['Confirmed','Confirmado'],['You\'re booked!','¡Su fecha está apartada!'],['Date secured','Fecha apartada'],['Your retainer has been received.','Recibimos su anticipo.'],
 ['Agreement signed','Contrato firmado'],['Your signed copy is always here, on this same page.','Su copia firmada siempre está aquí, en esta misma página.'],['Download your signed agreement','Descargar su contrato firmado'],
 ['Your wedding questionnaire','Su cuestionario de boda'],['A few months before the wedding, so we can build your photography timeline together.','Unos meses antes de la boda, para armar juntos su timeline de fotografía.'],
 ['Almost there','Ya casi'],['Thank you!','¡Gracias!'],['Pay another way','Pagar de otra forma'],
 ['As soon as your payment comes through, we\'ll confirm your date (usually within 24 hours) and your wedding portal will open right here, on this same link.','En cuanto recibamos su pago confirmamos su fecha (normalmente en menos de 24 horas) y su portal de boda se abre aquí mismo, en este mismo link.'],
 ['Please add your name and a valid email.','Agrega tu nombre y un correo válido.'],['Please add your WhatsApp or phone number.','Agrega tu WhatsApp o teléfono.'],['Please add your partner\'s WhatsApp or phone number.','Agrega el WhatsApp o teléfono de tu pareja.'],
 ['Please type your full name to sign.','Escribe tu nombre completo para firmar.'],['Please check the box to accept the agreement.','Marca la casilla para aceptar el contrato.'],
 ['Taking you to secure checkout…','Abriendo el pago seguro…'],['One moment…','Un momento…'],
 // Portal
 ['Your wedding portal','Su portal de boda'],['Our wedding','Nuestra boda'],['Your wedding day','El día de su boda'],['Your date is reserved!','¡Su fecha está apartada!'],
 ['One last step: sign your agreement. It takes a minute.','Un último paso: firmen su contrato. Toma un minuto.'],['Sign agreement','Firmar contrato'],
 ['Invoice','Invoice'],['Agreement','Contrato'],['Questionnaire','Cuestionario'],['Timeline','Timeline'],
 ['Your collection','Su paquete'],['Paid in full · thank you','Pagado por completo · ¡gracias!'],['Paid in full','Pagado por completo'],
 ['Signed · view or download PDF','Firmado · ver o descargar PDF'],['Your agreement on file','Su contrato'],['Read and sign your agreement','Leer y firmar su contrato'],
 ['· you can update it','· pueden actualizarlo'],['Your photography timeline','Su timeline de fotografía'],['We build it with your questionnaire','Lo armamos con su cuestionario'],
 ['Open your timeline','Abrir su timeline'],['Open your agreement','Abrir su contrato'],['Open full screen','Abrir en pantalla completa'],['Copy of our agreement ·','Copia de nuestro contrato ·'],
 ['Send questionnaire','Enviar cuestionario'],['Send updated answers','Enviar respuestas actualizadas'],['Not sure yet','Aún no sabemos'],['Other (tell us)','Otro (cuéntanos)'],
 ['If anything has changed (times, places, people), you can update your answers here.','Si algo cambió (horarios, lugares, personas), pueden actualizar sus respuestas aquí.'],
 ['Something went wrong. Please try again.','Algo salió mal. Intenten de nuevo.'],['We could not save it. Please try again.','No se pudo guardar. Intenten de nuevo.'],['We could not send it. Please try again.','No se pudo enviar. Intenten de nuevo.'],
 ['✓ Sent. Thank you, we\'ll take it from here.','✓ Enviado. ¡Gracias! Nosotros nos encargamos de lo demás.'],
 ['portal on your phone','portal en tu celular'],['One tap from your home screen, like an app','A un toque desde tu pantalla de inicio, como una app'],
 ['Open this page in Safari','Abre esta página en Safari'],['Tap the Share button','Toca el botón Compartir'],['at the bottom','abajo'],['Choose','Elige'],['Add to Home Screen','Agregar a pantalla de inicio'],['then tap','y luego toca'],['Add','Agregar'],
 ['Open this page in Chrome','Abre esta página en Chrome'],['Tap the menu ⋮ at the top right','Toca el menú ⋮ arriba a la derecha'],['Add to Home screen','Agregar a pantalla de inicio'],
 ['with our monogram on your home screen.','con nuestro monograma en tu pantalla de inicio.'],['You\'ll see','Verás'],
 ['Add to your calendar','Agregar a tu calendario'],['Remaining balance:','Saldo restante:'],['Recommended by','Recomendado por'],
 ['Billed to','Cliente'],['Open this page in','Abre esta página en'],['days to go','días para su boda'],['To sign','Por firmar'],['Pending','Pendiente'],['Best around','Ideal alrededor del'],
 ['Keep your wedding','Ten tu'],['Keep your session','Ten tu'],['Sign your agreement','Firmen su contrato'],['Read & sign now','Leer y firmar ahora'],['Read and sign later','Leer y firmar después'],['Paid','Pagado'],['Due','Por pagar'],['Ready','Listo'],['Legal representative','Representante legal'],['Collection','Paquete'],['Wedding','Boda'],['Session','Sesión'],['Contract','Contrato'],
 ['We\'ll send you a friendly reminder before the due date. You can pay any time before then.','Les mandaremos un recordatorio antes de la fecha límite. Pueden pagar cuando quieran antes de esa fecha.'],
 ['Your signed agreement','Su contrato firmado'],['Download PDF','Descargar PDF'],['Request a copy','Pedir una copia'],['Your agreement','Su contrato'],
 ['This is the agreement you signed when you booked your date with us. You can read it right here or download a copy for your records.','Este es el contrato que firmaron al apartar su fecha. Pueden leerlo aquí o descargar una copia.'],
 ['Your session','Su sesión'],['Ready','Listo'],['Soon','Pronto'],['Back','Volver'],['← Back','← Volver'],
 ['Balance','Saldo']
];
const RX=[[/^Sign & pay (\$[\d,.]+) retainer$/,'Firmar y pagar anticipo de $1'],[/^Pay (\$[\d,.]+) retainer & book$/,'Pagar anticipo de $1 y reservar'],[/^Pay (\$[\d,.]+) retainer & book with Wise$/,'Pagar anticipo de $1 con Wise'],
 [/^Paid (.+)$/,'Pagado $1'],[/^Balance (\$[\d,.]+)$/,'Saldo $1'],[/^Pay now · (.+)$/,'Pagar ahora · $1']];
const exact=a=>a.length<10&&a.indexOf(' ')<0;
ES.sort((a,b)=>b[0].length-a[0].length);
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MEN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const reDate=new RegExp('\\b('+MEN.join('|')+') (\\d{1,2}), (\\d{4})','g');
let C=null,busy=false;
const amp=s=>s.replace(/&amp;/g,'&');
function tx(t){
  if(!t||!C)return t;let o=t;
  if(C.pic){if(o.trim()==='JONHY & ROSE')o=o.replace('JONHY & ROSE','PIC · BY JONHY & ROSE');PICX.forEach(([a,b])=>{if(o.indexOf(a)>-1)o=o.split(a).join(b)})}
  if(C.vv)VV.forEach(([a,b])=>{if(o.indexOf(a)>-1)o=o.split(a).join(b)});
  if(C.es){const tr=o.trim();RX.forEach(([r,b])=>{if(r.test(tr))o=o.replace(tr,tr.replace(r,b))});ES.forEach(([a,b])=>{if(exact(a)){if(o.trim()===a)o=o.replace(a,b)}else if(o.indexOf(a)>-1)o=o.split(a).join(b)});o=o.replace(reDate,(m,mo,d,y)=>d+' de '+MES[MEN.indexOf(mo)]+' de '+y)}
  if(C.pic)o=o.split('Fotógrafo in Cancún').join('Photographer in Cancún').split('Fotógrafo in Cancun').join('Photographer in Cancun');
  if(C.mxn)o=o.replace(/\bUSD\b/g,'MXN');
  return o}
function walk(root){
  if(!C||!root)return;busy=true;
  try{
    if(root.nodeType===3){const n=tx(root.nodeValue);if(n!==root.nodeValue)root.nodeValue=n;return}
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode&&n.parentNode.nodeName;return p==='SCRIPT'||p==='STYLE'||p==='TEXTAREA'?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
    let n;while((n=w.nextNode())){const v=tx(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
    if(root.querySelectorAll)root.querySelectorAll('[placeholder],[title],[alt]').forEach(e=>['placeholder','title','alt'].forEach(a=>{const v=e.getAttribute(a);if(v){const t=tx(v);if(t!==v)e.setAttribute(a,t)}}));
  }finally{busy=false}}
function theme(){
  if(C.pic){
    const st=document.createElement('style');st.textContent=
     ':root{--gold:#efe9da;--taupe:#8a7a55}.cover{background:#c4b896!important}.cover:before{border-color:rgba(255,255,255,.35)!important}'+
     '.cover .mono{filter:none!important;height:auto!important;width:230px;max-width:70%;opacity:1!important}.cover .k{color:#fff!important;letter-spacing:.18em}.cover .meta{color:rgba(255,255,255,.9)!important}'+
     '.btn:not(.light){background:#191816!important;border-color:#191816!important}.note,.pvNote{border-left-color:#c4b896!important}';
    document.head.appendChild(st);
    document.querySelectorAll('img.mono').forEach(i=>{i.src='/pic-lockup-white.png?v=1';i.alt='PIC · Photographer in Cancún'});
    document.querySelectorAll('.cover .k').forEach(k=>k.textContent='by Jonhy & Rose Photography Studio');
    document.querySelectorAll('img[src*="portal-icon"]').forEach(i=>i.src='/pic-app-180.png?v=1');
    const fav=(sel,href)=>document.querySelectorAll(sel).forEach(l=>l.href=href);
    fav('link[rel=icon]','/pic-app-180.png?v=1');fav('link[rel=apple-touch-icon]','/pic-app-180.png?v=1');
    document.querySelectorAll('meta[name=apple-mobile-web-app-title],meta[name=application-name]').forEach(m=>m.content='PIC');
    const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content='#c4b896';
  }
  if(C.vv){
    const st=document.createElement('style');st.textContent=
     ':root{--gold:#d2cfbf;--taupe:#7b2324}.cover{background:#7b2324!important}.cover:before{border-color:rgba(210,207,191,.35)!important}'+
     '.cover .mono{filter:none!important;height:auto!important;width:150px;opacity:1!important}.k{color:#d2cfbf}'+
     '.btn:not(.light){background:#7b2324!important;border-color:#7b2324!important}.note,.pvNote{border-left-color:#7b2324!important}'+
     '.sigPair .sigbox:nth-child(2){display:none!important}.sigPair{grid-template-columns:1fr!important}';
    document.head.appendChild(st);
    document.querySelectorAll('.sigPair .who').forEach(e=>e.textContent='Legal representative');
    document.querySelectorAll('img.mono,.pt img[src*="monogram"],img[src*="jr-monogram"]').forEach(i=>{i.src='/vv-wordmark-white.png?v=1';i.alt='Velvet Vows'});
    const fav=(sel,href)=>document.querySelectorAll(sel).forEach(l=>l.href=href);
    fav('link[rel=icon]','/vv-icon-180.png?v=1');fav('link[rel=apple-touch-icon]','/vv-icon-180.png?v=1');
    document.querySelectorAll('meta[name=apple-mobile-web-app-title],meta[name=application-name]').forEach(m=>m.content='VV Wedding');
    const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content='#7b2324';
  }
  if(C.es){document.documentElement.lang='es';const st=document.createElement('style');st.textContent='.sigline:empty:before{content:"Tu firma"!important}.sign .name{display:none!important}';document.head.appendChild(st)}
  document.title=tx(document.title);
}
window.JRBrand={
  set(b){if(!b)return;const c={pic:b.brand==='pic',vv:b.brand==='vv',es:b.lang==='es',mxn:b.currency==='MXN',transfer:b.transfer_info||''};
    if(!c.pic&&!c.vv&&!c.es&&!c.mxn){C=null;return}C=c;theme();walk(document.body);
    if(!this._mo){this._mo=new MutationObserver(ms=>{if(busy||!C)return;ms.forEach(m=>{if(m.type==='characterData')walk(m.target);else m.addedNodes.forEach(n=>walk(n))})});
      this._mo.observe(document.body,{childList:true,subtree:true,characterData:true});
      const _a=window.alert,_c=window.confirm;window.alert=m=>_a(tx(String(m)));window.confirm=m=>_c(tx(String(m)))}},
  tx:t=>tx(t),get on(){return C},
  studio(){return C&&C.vv?['Jonathan Adán Pérez']:['Jonathan Adán Pérez','Rosa Isela Bernal Acosta']}
};
})();
