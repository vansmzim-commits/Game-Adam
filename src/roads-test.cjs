const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const roads=require('./roads'),river=require('./river'),cabins=require('./cabins');
assert.equal(roads.roads.length,3);
for(const r of roads.roads){
 assert(r.length>600);assert(r.line.every(p=>p.slice(0,2).every(v=>Math.abs(v)<=1500)));
 for(let s=0;s<r.length;s+=5){
  const p=roads.at(r,s),sample=roads.sample(p.x,p.z);
  assert.equal(sample.r.id,r.id);assert(sample.edge<-.95*r.width);
  assert(roads.edge(p.x+p.nx*(r.width+6),p.z+p.nz*(r.width+6))>4);
  assert((river.sample(p.x,p.z)?.edge??999)>r.width+15);
  assert(cabins.sites.every(c=>Math.hypot(p.x-c[0],p.z-c[1])>c.clear+r.width+12));
 }
 console.log('PASS route',r.id,Math.round(r.length),'m, no river/cabin conflicts');
}
assert(roads.roads[0].line.every(p=>p[1]===-1110));assert(roads.roads[0].width>2*roads.roads[1].width);
const html=fs.readFileSync('dist/index.html','utf8');
assert(html.includes('<title>Seven Devils Taiga</title>'));assert(html.includes('scaleX(-1)'));assert(html.includes('@keyframes logoBreath'));assert(html.includes('prefers-reduced-motion'));
assert(html.indexOf('src=roads-v31.js')<html.indexOf('src=world-v31-roads.js'));assert(html.includes('TaigaRoads.roads'));
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
console.log('PASS branding, map legend routing and inline-script syntax');
// Boot real world geometry using Three.js with only renderer and canvas mocked.
const three=require('../three.js'),T={...three,WebGLRenderer:class{constructor(){this.shadowMap={}}setPixelRatio(){}setSize(){}}};
const draw=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const ctx={THREE:T,TaigaRoads:roads,TaigaRiver:river,TaigaCabins:cabins,TaigaTrees:require('./tree-assets'),TaigaWatchtower:require('./watchtower'),can:{},devicePixelRatio:1,innerWidth:1280,innerHeight:720,document:{createElement:()=>({width:0,height:0,getContext:()=>draw})},console};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync('dist/world-v31-roads.js','utf8')+'\nwindow.roadChecks={meshes:terrainChunks.length,trees:trees.length,walls:walls.length,center:roadGround(-800,-1110),height:h(-800,-1110),roadTreeConflict:trees.some(t=>TaigaRoads.edge(t[0],t[1])<0)};',ctx,{timeout:120000});
assert(ctx.taigaWorldReady);assert(ctx.roadChecks.meshes>1024);assert(ctx.roadChecks.walls>25);assert(!ctx.roadChecks.roadTreeConflict);assert(Math.abs(ctx.roadChecks.center-ctx.roadChecks.height)<1);
console.log('PASS actual Three.js road mesh, power-line collisions, no trees on asphalt',ctx.roadChecks);
