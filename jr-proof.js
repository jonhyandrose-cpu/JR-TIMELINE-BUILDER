/* Comprobante de transferencia: la pareja sube la captura del banco y le llega a Jonhy para confirmar.
   Uso: el.innerHTML = JRProof.html(slug, 'retainer'|'balance'); JRProof.bind(el, slug, kind, onDone) */
(function(){
  const MAX=1400;
  function toB64(file){
    return new Promise((ok,bad)=>{
      if(file.type==='application/pdf'){
        if(file.size>2100000)return bad(new Error('El PDF es muy pesado (máx. 2 MB). Manden una captura de pantalla.'));
        const r=new FileReader();r.onload=()=>ok({b64:String(r.result).split(',')[1],mime:'application/pdf'});r.onerror=()=>bad(new Error('No se pudo leer el archivo'));r.readAsDataURL(file);return;
      }
      if(!/^image\//.test(file.type))return bad(new Error('Suban una imagen (captura) o un PDF.'));
      const img=new Image(),u=URL.createObjectURL(file);
      img.onload=()=>{let w=img.naturalWidth,h=img.naturalHeight;const s=Math.min(1,MAX/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
        const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);URL.revokeObjectURL(u);
        ok({b64:c.toDataURL('image/jpeg',0.82).split(',')[1],mime:'image/jpeg'})};
      img.onerror=()=>{URL.revokeObjectURL(u);bad(new Error('No se pudo abrir la imagen. Intenten con una captura de pantalla.'))};
      img.src=u;
    });
  }
  const done='<div class="jrpOk" style="margin-top:12px;padding:12px 14px;border-radius:12px;background:#eef5ea;color:#2f5d27;font-size:14px;line-height:1.45">✓ <b>Comprobante recibido.</b> Lo estamos confirmando con el banco; en cuanto quede, les avisamos.<br><a href="#" class="jrpAgain" style="color:inherit;font-size:13px">Subir otro comprobante</a></div>';
  window.JRProof={
    html(sent){
      return '<div class="jrp">'+(sent?done:'')+
        '<div class="jrpBox"'+(sent?' style="display:none"':'')+'><label class="btn" style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer">📎 Subir comprobante<input type="file" accept="image/*,application/pdf" class="jrpIn" style="display:none"></label>'+
        '<div class="jrpMsg" style="font-size:13px;color:var(--muted,#6f6a63);margin-top:8px;text-align:center">Una captura de pantalla de su app del banco es perfecta.</div></div></div>';
    },
    bind(el,slug,kind,onDone){
      const box=el.querySelector('.jrp');if(!box)return;
      const again=()=>{const a=box.querySelector('.jrpAgain');if(a)a.onclick=e=>{e.preventDefault();box.querySelector('.jrpBox').style.display='';const o=box.querySelector('.jrpOk');if(o)o.remove()}};again();
      const inp=box.querySelector('.jrpIn'),msg=box.querySelector('.jrpMsg');
      inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;msg.textContent='Subiendo…';
        try{const r=await toB64(f);await rpc('submit_payment_proof',{p_slug:slug,p_kind:kind,p_image:r.b64,p_mime:r.mime});
          box.querySelector('.jrpBox').style.display='none';box.insertAdjacentHTML('afterbegin',done);again();msg.textContent='Una captura de pantalla de su app del banco es perfecta.';
          if(window.jrTrack)jrTrack('proof_upload',{kind});if(onDone)onDone();
        }catch(e){msg.textContent=(e&&e.message)||'No se pudo subir. Intenten de nuevo o mándenlo por WhatsApp.'}
        inp.value=''};
    }
  };
})();
