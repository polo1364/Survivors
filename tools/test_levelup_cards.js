// node tools/test_levelup_cards.js：15 職業真的升級、選卡（含重抽、排除、選卡中存檔重開），卡面寫的要跟選完的結果一樣。
const assert=require('assert/strict'),fs=require('fs');
const source=require('./battle_rules')().replace('module.exports={dispatch,','module.exports={E:s=>eval(s),dispatch,');
let seed=1,picks=0;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const texts=new Set(),first=s=>(s.match(/[\d.]+%?/)||[''])[0],last=s=>(s.match(/[\d.]+%?(?!.*\d)/)||[''])[0];
// 最後一位差 1 是四捨五入的尾差
const same=(a,b)=>a===b||Math.abs(parseFloat(a)-parseFloat(b))<=1.01*10**-((a.split('.')[1]||'').replace('%','').length)&&a.includes('.');
const start=(cls,job)=>{
  const m={exports:{}};new Function('module','require',source)(m,require);const E=m.exports.E;
  const go=o=>{const r=JSON.parse(m.exports.dispatch(JSON.stringify(o)));assert(!r.error,cls+' '+r.error+' '+r.where);return r;};
  const s=go({profile:{cls,job2:job>0,job3:job>1,jobLv:[30,50,75][job],baseLv:30,perm:{reroll:2,banish:2}},stage:1});
  E('G.god=true;for(const br of Object.values(SKILL_BRANCH))G.tal[br]={ultimate:1,support:1,enhance:1};recalc()');
  return {E,go,s};
};
for(const cls of start('swordsman',0).E('Object.keys(CLS_ORDER)'))for(let job=0;job<3;job++){
  seed=job*991+7;let {E,go,s}=start(cls,job);const J=x=>JSON.parse(E(`JSON.stringify(${x})`));
  for(let lv=0;lv<60;lv++){
    for(let k=0;k<4&&s.mode==='play';k++)s=go({dt:.1,x:Math.sin(k+lv),y:Math.cos(lv),compact:true});
    if(s.mode!=='cards'){
      const from=E('G.P.level');E("G.P.exp=0;gainExp((expToNext(G.P.level)+.01)/(starExpMult()*(1+afx('learned')+fzExp())))");s=go({dt:0});
      assert.equal(E('G.P.level'),from+1,'升一級');assert.equal(s.mode,'cards',cls+' 升級要跳出選卡');
    }
    while(s.mode==='cards'){
      if(E('cardCtx')!=='level'){s=go({action:'pick',index:0});continue;}
      const names=s.choices.map(c=>c[0]+c[1]+c[9]);assert.equal(new Set(names).size,names.length,'重複的卡 '+names);
      if(E('ownedAll()<SHARED_SLOTS'))assert(s.choices.length>=3,'至少三張');
      for(const c of s.choices){
        assert(!/undefined|NaN|null|Infinity/.test(JSON.stringify(c))&&c[2],'卡面文字 '+c);
        for(const t of [c[1],c[2],c[3]])for(const line of t.split('\n'))if(line)texts.add(line);
        const q=c[3].match(/([+\d.]+%?) → ([+\d.]+%?)/);if(q)assert.notEqual(q[1],q[2],'選了數字沒變：'+c.slice(0,4));
      }
      if(lv===5&&s.rerolls){const n=s.rerolls;s=go({action:'reroll'});assert.equal(s.rerolls,n-1);}
      if(lv===6&&s.banishes){const i=s.choices.findIndex(c=>c[4]);if(i>=0){const key=E(`cardKey(cards[${i}])`);s=go({action:'banish',index:i});assert(!J('cards.map(cardKey)').includes(key),'排除後不能再出現');}}
      if(lv===20){const before=s.choices.map(c=>c.slice(0,3)+'');s=go({profile:J('SAVE'),stage:s.stage,run:s.run});assert.deepEqual(s.choices.map(c=>c.slice(0,3)+''),before,'重開後要是同一組卡');E('G.god=true');}
      const cs=J('cards');let i=cs.findIndex(c=>c.type==='ult');if(i<0)i=Math.floor(Math.random()*cs.length);
      const c=cs[i],snap=()=>J('({s:Object.fromEntries(Object.entries(G.skills).map(([k,v])=>[k,[v.level,v.ult,v.b]])),p:G.passives,a:G.P.attrs,st:G.st,n:G.pending})');
      const plan=c.type==='up'?c.gains.map((g,j)=>E(`upPreview('${c.id}',cards[${i}].gains[${j}],cards[${i}].gains)`)):[];
      const a=snap();s=go({action:'pick',index:i});picks++;const b=snap(),tag=`${cls} ${c.type} ${c.id} `;
      assert.equal(b.n,a.n-1,tag+'用掉一次升級');
      for(const k in b.s)if(k!==c.id)assert.deepEqual(b.s[k],a.s[k],tag+'不能動到 '+k);
      if(c.type==='new')assert(b.s[c.id],tag+'拿到新卡');
      if(c.type==='ult')assert(b.s[c.id][1],tag+'終極技開啟');
      if(c.type==='scroll')assert.equal(b.a[c.id],a.a[c.id]+3,tag);
      if(c.type==='pnew'||c.type==='pup')assert(Object.keys(b.st).some(k=>b.st[k]!==a.st[k]),tag+'要改變數值');
      if(c.type==='up'){
        assert.equal(b.s[c.id][0],a.s[c.id][0]+1,tag+'等級 +1');
        c.gains.forEach((g,j)=>{const x=first(plan[j].split(' → ')[1]),y=last(E(`upPreview('${c.id}',{key:'${g.key}',amount:1})`).split(' → ')[0]);assert(same(x,y),tag+plan[j]+' 選完是 '+y);});
      }
    }
  }
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify([...texts]));
console.log('升級選卡與結果一致：',picks,'次');
