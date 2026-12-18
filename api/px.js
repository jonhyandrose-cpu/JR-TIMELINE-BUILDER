// Píxel de apertura de correos: /api/px?s=<slug>&e=<welcome|proposal|payment|contract|questionnaire>
// Registra la apertura en el portal de la pareja y avisa a Jonhy (sin repetir en 12 h). Devuelve un GIF transparente de 1x1.
const RPC='https://eiivhnfalyhoyujwpzzq.supabase.co/rest/v1/rpc/jr_track';
const KEY='sb_publishable_Wr4xUrtN3XRhozHW-pwGPA_y3XlNECV';
const GIF=Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64');
const NAMES={welcome:'Welcome',proposal:'Propuesta',payment:'Pago final',contract:'Contrato',questionnaire:'Cuestionario',timeline:'Timeline'};
module.exports=async(req,res)=>{
  const q=req.query||{};const s=String(q.s||'').slice(0,80),e=String(q.e||'').slice(0,30);
  if(s){try{await fetch(RPC,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},
    body:JSON.stringify({p_slug:s,p_event:'email_open',p_meta:{email:NAMES[e]||e||'correo',ip:String(req.headers['x-forwarded-for']||req.headers['x-real-ip']||'').split(',')[0].trim()}})})}catch(err){}}
  res.setHeader('Content-Type','image/gif');
  res.setHeader('Cache-Control','no-store, no-cache, must-revalidate, max-age=0');
  res.end(GIF);
};
