const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const roads=require('./roads'),river=require('./river'),cabins=require('./cabins'),high=roads.roads[0];
assert.equal(high.length,3000);assert(high.line.every(p=>p[1]===-1110));
let gaps=0,open=0;for(const [x,z] of high.line){if(roads.open(high,x,z,river))open++;else gaps++}
assert(gaps>10&&open>1000);console.log('PASS 3 km Highroad, river gap rows:',gaps);
for(const r of roads.roads.slice(1))for(const [x,z] of r.line){assert(roads.open(r,x,z,river));assert((river.sample(x,z)?.edge??999)>r.width+15)}
for(const [x,z] of roads.ravine.line){assert(roads.edge(x,z)>35);assert((river.sample(x,z)?.edge??999)>35);assert(cabins.sites.every(c=>Math.hypot(x-c[0],z-c[1])>c.clear+35))}
const old={falseCabins:[{id:13}],players:{host:{x:858,z:-1100}},items:[{x:857,z:-1101}],doors:{},terrainRevision:31};cabins.migrateTerrainSave(old);assert.deepEqual(old.players.host,{x:858,z:-1190});assert.equal(old.items[0].z,-1191);cabins.migrateTerrainSave(old);assert.equal(old.items[0].z,-1191);assert.equal(cabins.slots.length,72);
const z=800,c=roads.ravine.center(z),q=roads.ravineSample(c,z),height=(x,z)=>roads.ravineHeight(x,z,0,()=>0);
assert(height(c,z)<-15);assert.equal(height(c-5,z),height(c+5,z));assert.equal(height(c+q.outer+1,z),0);
assert(!roads.ravineStep(c+q.inner+1,z,c+q.inner+1.3,z,height),'steep walls not climbable');assert(roads.ravineStep(c,z,c+.3,z,height));
assert.equal(height(roads.ravine.center(345),345),0);assert.equal(height(roads.ravine.center(1365),1365),0);
let p={x:c+q.outer+1,z,status:'alive'},state,dmg=0;
for(let i=0;i<65;i++){p.x-=.2;const r=roads.impact(state,p,height(p.x,z),.05);state=r.state;dmg+=r.damage}
assert(dmg>20&&dmg<=80,'falls cause bounded damage');
p={x:c,z,status:'alive',god:true};assert.equal(roads.impact(state,p,height(c,z),1).damage,0);
console.log('PASS flat trench floor, stable wall, ramp exits, damage',dmg);
const html=fs.readFileSync('dist/index.html','utf8');assert(html.includes('PRE-RELEASE 16.21'));assert(html.indexOf('src=roads-v32.js')<html.indexOf('src=world-v35-square-stairs.js'));assert(html.includes('ravineTick(dt)'));for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
const three=require('../three.js'),T={...three,WebGLRenderer:class{constructor(){this.shadowMap={}}setPixelRatio(){}setSize(){}}};
const draw=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
const ctx={THREE:T,TaigaRoads:roads,TaigaRiver:river,TaigaCabins:cabins,TaigaTrees:require('./tree-assets'),TaigaWatchtower:require('./watchtower'),can:{},devicePixelRatio:1,innerWidth:1280,innerHeight:720,document:{createElement:()=>({width:0,height:0,getContext:()=>draw})},console};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync('dist/world-v32-ravine.js','utf8')+`
window.checks={count:terrainChunks.length,walls:walls.length,roadSlope:0,treeOverlap:trees.some(t=>TaigaRoads.edge(t[0],t[1])<0||TaigaRoads.ravineSample(t[0],t[1])?.edge<0),riverTriangles:0,depths:[],endpoint:[]};
for(let x=-1499;x<1495;x+=5){if(TaigaRoads.open(TaigaRoads.roads[0],x,-1110,TaigaRiver)&&TaigaRoads.open(TaigaRoads.roads[0],x+5,-1110,TaigaRiver))checks.roadSlope=Math.max(checks.roadSlope,Math.abs(roadGround(x+5,-1110)-roadGround(x,-1110))/5)}
for(const m of terrainChunks.slice(1024)){const g=m.geometry,p=g.attributes.position;for(let i=0;i<g.index.count;i+=3){const j=g.index.getX(i),k=g.index.getX(i+1),l=g.index.getX(i+2),x=m.position.x+(p.getX(j)+p.getX(k)+p.getX(l))/3,z=m.position.z+(p.getZ(j)+p.getZ(k)+p.getZ(l))/3;if((TaigaRiver.sample(x,z)?.edge??999)<4)checks.riverTriangles++}}
for(let z=450;z<=1250;z+=100){const x=TaigaRoads.ravine.center(z);checks.depths.push((roadGround(x-18,z)+roadGround(x+18,z))/2-roadGround(x,z))}
checks.endpoint=[roadGround(-1498,-1110),roadGround(-1468,-1110),roadGround(1498,-1110)];
`,ctx,{timeout:120000});
console.log(ctx.checks);
assert(ctx.taigaWorldReady);assert(ctx.checks.count>1040);assert(ctx.checks.walls>60);assert(!ctx.checks.treeOverlap);assert.equal(ctx.checks.riverTriangles,0);assert(ctx.checks.roadSlope<.10,'road grade stable including river endpoints');assert(Math.min(...ctx.checks.depths)>11);assert(Math.abs(ctx.checks.endpoint[0]-ctx.checks.endpoint[1])<.1);
console.log('PASS actual Three.js terrain, river cuts, flat highway endpoints, ravine depths and clear vegetation.');
