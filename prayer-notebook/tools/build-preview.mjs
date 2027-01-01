// Makes the one-file preview with example pages: node tools/build-preview.mjs <output.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { rules } from '../api/_prompt.js';

const out = process.argv[2] || 'preview.html';
let html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error('not found in index.html: ' + from);
  html = html.replace(from, () => to);
};
html = html.replace(/<!-- app-only -->[\s\S]*?<!-- \/app-only -->\n/, '');
swap('const PREVIEW=false', 'const PREVIEW=true');
if (process.argv[3]) swap("const TONE='wine'", `const TONE='${process.argv[3]}'`); // open in another colour: ... <output.html> sky
swap('const RULES=null', 'const RULES=' + rules.toString().replaceAll('</', '<\\/'));
// A pretend account that lives only inside the preview, on the same device: nothing is sent anywhere.
swap(html.match(/const CLOUD=\{[^}]*\}/)?.[0] || 'const CLOUD=null', `const CLOUD=(()=>{
  const real=window.fetch?.bind(window),url='https://preview.invalid',K='prayer-notebook-pretend';
  const get=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch{return{}}},set=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch{}};
  const reply=(o,status=200)=>new Response(JSON.stringify(o),{status});
  window.fetch=async(u,o)=>{
    if(!String(u).startsWith(url))return real(u,o);
    await new Promise(f=>setTimeout(f,350));
    const b=JSON.parse(o.body),p=String(u).slice(url.length).split('?')[0],all=get(),mail=(o.headers.authorization||'').slice(7),mine=all[mail]||={rev:0,rows:{}};
    if(p==='/auth/v1/otp')return reply({});
    if(p==='/auth/v1/verify')return b.token==='123456'?reply({access_token:b.email,refresh_token:b.email,expires_in:1e6,user:{id:b.email,email:b.email}}):reply({},403);
    if(p.endsWith('/delete_account')){delete all[mail];set(all);return reply(null)}
    if(!p.endsWith('/sync'))return reply(null);
    for(const c of b.changes){const k=c.k+c.id,old=mine.rows[k];if((old?old.rev:0)===c.rev)mine.rows[k]={k:c.k,id:c.id,rev:++mine.rev,data:c.data}}
    set(all);return reply({rows:Object.values(mine.rows).filter(x=>x.rev>b.since).sort((x,y)=>x.rev-y.rev),rev:mine.rev,more:false});
  };
  return{url,key:'preview'};
})()`);
// Prayer groups are only an idea so far: they are added here, to the preview, and index.html does not have them.
swap("\nconst first=STR[pref().lang]", '\n' + readFileSync(new URL('./groups-preview.js', import.meta.url), 'utf8').replaceAll('</script', '<\\/script') + "\nconst first=STR[pref().lang]");
swap("past:'journal'}[name]||name;", "past:'journal',group:'people',newgroup:'people',join:'people'}[name]||name;");
writeFileSync(out, html);
