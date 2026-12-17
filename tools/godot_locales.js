// Reuse the classic dictionaries for matching UI labels. Additional terms are display-only.
const fs = require('fs'),path=require('path');
const root=path.join(__dirname,'../game'), out=path.join(root,'locales');
const en=require('./i18n/en.json'), ja=require('./i18n/ja.json');
const extra=JSON.parse(fs.readFileSync(path.join(__dirname,'i18n/godot.json'),'utf8'));
const dicts=[{},{}], missing=new Set();
// Include skill and talent names that arrive from the shared combat tables at runtime.
[en,ja].forEach((source,i)=>{
  for(const [k,v] of Object.entries(source)) if(typeof v==='string' && /[一-龥]/.test(k) && !/[{}<>]/.test(k+v)) dicts[i][k]=v;
});
// Numeric placeholders in the original skill descriptions are filled by the battle engine.
[en,ja].forEach((source,i)=>{
  const tips={};
  for(const [k,v] of Object.entries(source)){
    if(typeof v!=='string'||!k.includes('{0}')||/[<>]/.test(k+v)) continue;
    const pattern=k.split(/(\{\d+\})/).map(part=>/^\{\d+\}$/.test(part)
      ? '([+-]?[0-9]+(?:\\.[0-9]+)?%?)' : part.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('');
    const args=Array.from(k.matchAll(/\{(\d+)\}/g),m=>m[1]);
    (tips[k[0]]??=[]).push(['^'+pattern+'$',v,args]);
  }
  dicts[i].__tips=tips;
});
for (const file of fs.readdirSync(path.join(root,'scripts')).filter(f=>f.endsWith('.gd') && f!=='locale_text.gd')) {
  const s=fs.readFileSync(path.join(root,'scripts',file),'utf8').replace(/^\s*#.*$/gm,'');
  for(const [,str] of s.matchAll(/"([^"\n]*[一-龥][^"\n]*)"/g)){
    for (const t of [str,...str.match(/[一-龥]+/g)]){
      const pair=extra[t] || [en[t],ja[t]];
      if(pair.every(v=>typeof v==='string'&&!v.includes('{0}'))) pair.forEach((v,i)=>dicts[i][t]=v);
      else if(/^[一-龥]+$/.test(t)) missing.add(t);
    }
  }
}
for(const [k,pair] of Object.entries(extra))pair.forEach((v,i)=>dicts[i][k]=v);
['en','ja'].forEach((lang,i)=>fs.writeFileSync(path.join(out,lang+'.json'),JSON.stringify(dicts[i],null,2)+'\n'));
console.log('UI phrases',Object.keys(dicts[0]).length,'missing',missing.size);
if(missing.size) console.log([...missing].join(' '));
