// node tools/test_web_pack.js：下載不完整、斷線、錯誤代碼時要重抓，且內容完全正確。
const assert=require('assert'),load=require('./web_pack');
const data=Uint8Array.from({length:1000},(_,i)=>i*7&255),parts=[0,400,800].map((at,i)=>({name:'p'+i,at,size:Math.min(400,1000-at)}));
global.setTimeout=(real=>(f,ms)=>real(f,ms/1000))(setTimeout);console.warn=()=>{};
async function run(fault){
  const hits={},caches=[];
  global.fetch=async(name,o)=>{
    const p=parts.find(x=>x.name===name),n=hits[name]=(hits[name]||0)+1;if(n>1)caches.push(o.cache);
    const f=fault(name,n);if(f==='offline')throw new TypeError('Failed to fetch');
    if(f==='503')return new Response(null,{status:503});
    const body=data.slice(p.at,p.at+(f==='short'||f==='drop'?150:p.size));
    return new Response(new ReadableStream({start(c){for(let i=0;i<body.length;i+=100)c.enqueue(body.slice(i,i+100));if(f==='long')c.enqueue(new Uint8Array(9));if(f==='hang'){o.signal.addEventListener('abort',()=>c.error(new Error('stalled')));return}f==='drop'?setTimeout(()=>c.error(new Error('reset')),0):c.close()}}));
  };
  const state={},status={loaded:0};
  try{const out=await load(parts,1000,state,status);return{out,hits,caches,status,state}}catch(error){return{error,hits,status,state}}
}
(async()=>{
  for(const f of[null,'short','drop','503','offline','long','hang']){
    const r=await run((name,n)=>name==='p1'&&n===1?f:null);
    assert(!r.error,f+' '+r.error);assert(r.out instanceof ArrayBuffer);assert.deepStrictEqual(new Uint8Array(r.out),data);
    assert.strictEqual(r.status.loaded,1000);assert(r.status.done);assert.strictEqual(r.hits.p1,f?2:1);assert.strictEqual(r.hits.p0,1);
    assert(r.caches.every(c=>c==='reload'));
  }
  const dead=await run(name=>name==='p2'?'short':null);
  assert(/reload/.test(dead.error.message));assert.strictEqual(dead.hits.p2,4);assert(!dead.status.done);
  await assert.rejects(load(parts,1000,dead.state,{loaded:0}),dead.state.error);
  console.log('web pack 8 種情況全部通過');
})().catch(e=>{console.error(e);process.exit(1)});
