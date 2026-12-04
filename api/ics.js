// Devuelve un evento de calendario (.ics) para el botón "Apple · Outlook" del portal.
// En iPhone, Safari no abre los .ics que se arman dentro de la página (data:/blob),
// así que el portal manda el evento aquí y se abre como link normal → "Agregar a Calendario".
module.exports=(req,res)=>{
  let txt='';
  try{txt=Buffer.from(String((req.query&&req.query.d)||''),'base64url').toString('utf8')}catch(e){}
  if(!/^BEGIN:VCALENDAR\r?\n/.test(txt)||!/END:VCALENDAR\s*$/.test(txt)||txt.length>12000){res.statusCode=400;res.end('Bad request');return}
  const name=String((req.query&&req.query.n)||'event').replace(/[^a-z0-9-]/gi,'').slice(0,60)||'event';
  res.setHeader('Content-Type','text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition','inline; filename="'+name+'.ics"');
  res.setHeader('Cache-Control','no-store');
  res.end(txt);
};
