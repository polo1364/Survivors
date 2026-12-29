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
  // Lines written for this version come first, so they win over looser originals.
  const own=Object.entries(extra).filter(([k])=>k.includes('{0}')).map(([k,pair])=>[k,pair[i]]);
  for(const [k,v] of [...own,...Object.entries(source)]){
    if(typeof v!=='string'||!k.includes('{0}')||/[<>]/.test(k+v)) continue;
    const pattern=k.split(/(\{\d+\})/).map(part=>/^\{\d+\}$/.test(part)
      ? '([+-]?[0-9]+(?:\\.[0-9]+)?%?)' : part.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('');
    const args=Array.from(k.matchAll(/\{(\d+)\}/g),m=>m[1]);
    (tips[k[0]==='{'?'*':k[0]]??=[]).push(['^'+pattern+'$',v,args]);
  }
  // Card lines that name other cards or stats: the runtime translates the captured words too.
  for(const k of ['之後可以抽到：{0}','搭配已有的「{0}」','合計：{0}','{0}的終極技'])
    (tips[k[0]==='{'?'*':k[0]]??=[]).push(['^'+k.replace('{0}','(.+)')+'$',source[k],['0']]);
  // Evolved cards are named "skill・evolution"; both halves are looked up.
  (tips['*']??=[]).push(['^(.+)・(連發|巨大化|引爆|獵王|增員|極致|以守為攻|先制|終結|弱點|致命|連打|餘韻|嗜血|影步|疾行|投資)$',i?'{0}・{1}':'{0}: {1}',['0','1']]);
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
// Rank-two and rank-three talents name several cards in one sentence. Compose them from the card names.
const talents=JSON.parse(fs.readFileSync(path.join(out,'advancement.json'),'utf8')).trees;
for(const {per} of Object.values(talents).flatMap(t=>t.nodes)){
  const names=d=>[...per.matchAll(/「([^」]+)」/g)].map(m=>d[m[1]]||m[1]);
  const number=per.match(/([+−]?[\d.]+%)$/)?.[1];
  let pair;
  if(/^輔助技「.*」的冷卻/.test(per)) pair=[`Support skills ${names(en).map(n=>`"${n}"`).join(', ')}: cooldown ${number}`,`補助スキル${names(ja).map(n=>`「${n}」`).join('')}のクールダウン ${number}`];
  else if(/^被動卡「.*」的效果/.test(per)) pair=[`Passive cards ${names(en).map(n=>`"${n}"`).join(', ')}: effect ${number}`,`パッシブカード${names(ja).map(n=>`「${n}」`).join('')}の効果 ${number}`];
  else if(per.startsWith('這一系的終極技觸發加快')) pair=[`This branch's Ultimates trigger ${number} faster`,`この系統の究極技の発動が${number}速くなる`];
  else if(per.startsWith('有這一系的終極技時')) pair=[`With any of this branch's Ultimates, this branch's damage ${number}`,`この系統の究極技があると、この系統のダメージ ${number}`];
  if(pair) pair.forEach((v,i)=>dicts[i][per]=v);
}
// Support cards strengthen every skill of their school: "旋風流傷害 +5%".
for(const k of Object.keys(en).filter(k=>/^[一-龥]{2}流$/.test(k)&&ja[k]))
  for(const [zh,e,j] of [['傷害',' damage','のダメージ'],['爆擊率',' Crit Rate','のクリティカル率'],['爆擊傷害',' Crit Damage','のクリティカルダメージ'],['對頭目傷害',' damage to bosses','のボスへのダメージ']]){
    dicts[0][k+zh]??=en[k].replace(/ Style$/,'')+e; dicts[1][k+zh]??=ja[k]+j;
  }
// 進化天賦的名字與說明：三種語言就寫在招式資料旁邊。
const growth=JSON.parse(fs.readFileSync(path.join(out,'advancement.json'),'utf8')).growth;
for(const s of Object.values(growth.jobs).flat().flatMap(b=>b.skills).flatMap(s=>[s,...s.steps]))
  for(const [zh,...pair] of [s.name,s.text])pair.forEach((v,i)=>dicts[i][zh]=v);
for(const [,,,[zh,...pair]] of Object.values(growth.stats))pair.forEach((v,i)=>dicts[i][zh]??=v);
for(const [k,pair] of Object.entries(extra))if(!k.includes('{0}'))pair.forEach((v,i)=>dicts[i][k]=v);
['en','ja'].forEach((lang,i)=>fs.writeFileSync(path.join(out,lang+'.json'),JSON.stringify(dicts[i],null,2)+'\n'));
console.log('UI phrases',Object.keys(dicts[0]).length,'missing',missing.size);
if(missing.size) console.log([...missing].join(' '));
