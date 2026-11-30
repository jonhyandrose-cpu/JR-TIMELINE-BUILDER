// Studio Ninja "questionnaire completed" email text -> Timeline Builder draft (same parser as the PDF import).
// Usage: node tools/questionnaire-draft.js email.txt  > draft.json
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','smart-parser.js'),'utf8').replace(/\}\)\(\);\s*$/,'window.__parse=parse;})();');
const noop=()=>{};const el={addEventListener:noop,textContent:'',value:''};
const ctx={window:{},console,setTimeout,MutationObserver:function(){return{observe:noop}},
  document:{addEventListener:noop,getElementById:()=>null,querySelector:()=>null,createElement:()=>({getContext:()=>null}),body:el}};
ctx.window.document=ctx.document;vm.createContext(ctx);vm.runInContext(src,ctx);
const parse=ctx.window.__parse;
function emailToLines(raw){
  let t=String(raw).replace(/\r/g,'').replace(/\|/g,' ').replace(/[ \t]+/g,' ');
  const a=t.indexOf('Answered Questions');if(a>=0)t=t.slice(a+18);
  const z=t.search(/Click here to review the answers/i);if(z>=0)t=t.slice(0,z);
  const parts=t.split(/\s*Q\d+:\s*/).map(s=>s.trim()).filter(Boolean);
  const lines=[],checks={};
  const INSTR=/^(E\.g\.[^?]*\?|The more details the better[^!]*!|This is important for me[^.]*\.[^.]*?necessary\.|Enter the name of the company|If you want a family member to let us know about this, share our email)\s*/i;
  const norm=x=>x.trim().replace(/^Symbolical$/i,'Symbolic').replace(/^Tradicional$/i,'Traditional').replace(/!$/,'');
  for(const p of parts){
    const q=p.indexOf('?');
    if(q>=0&&q<260){const qq=p.slice(0,q+1).trim();lines.push(qq);let ans=p.slice(q+1).trim();
      for(let k=0;k<3&&INSTR.test(ans);k++)ans=ans.replace(INSTR,'').trim();
      const g=/^What photo styles/i.test(qq)?'photo_styles':/^Ceremony type/i.test(qq)?'ceremony_type':/^Do you have any additional services/i.test(qq)?'additional_services':null;
      if(g&&ans)checks[g]=ans.split(/\s*[;,]\s*/).map(norm).filter(Boolean);
      if(ans)ans.split(/(?<=[.!])\s+(?=\d+\.\s)/).forEach(x=>lines.push(x.trim()))}
    else{const m=p.match(/^(Bride's full name|Groom's full name|Wedding date|Location of event|Confirm the wedding package that you hired|For the family portraits, is important for you to have photos with:)\s*(.*)$/i);
      if(m){lines.push(m[1]);if(m[2])lines.push(m[2])}else lines.push(p)}
  }
  return lines.join('\n')+Object.keys(checks).map(g=>'\nJR_CHECKED '+g+': '+checks[g].join(' | ')).join('');
}
if(require.main===module){
  const raw=fs.readFileSync(process.argv[2],'utf8');
  const text=emailToLines(raw);
  const d=parse(text);
  process.stdout.write(JSON.stringify(d,null,1));
}
module.exports={emailToLines,parse};
