// Calendario de bodas y sesiones (Finanzas) para suscribirse desde Google Calendar o Apple.
// URL: https://timeline.jonhyandrosephotography.com/api/calendar?k=<clave>
const RPC='https://eiivhnfalyhoyujwpzzq.supabase.co/rest/v1/rpc/jr_calendar_ics';
const KEY='sb_publishable_Wr4xUrtN3XRhozHW-pwGPA_y3XlNECV';
module.exports=async(req,res)=>{
  const k=(req.query&&req.query.k)||'';
  try{
    const r=await fetch(RPC,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_key:String(k)})});
    const t=await r.json();
    if(!r.ok||typeof t!=='string'){res.statusCode=404;res.end('Not found');return}
    res.setHeader('Content-Type','text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition','inline; filename="jonhy-rose.ics"');
    res.setHeader('Cache-Control','public, max-age=900');
    res.end(t);
  }catch(e){res.statusCode=500;res.end('Error')}
};
