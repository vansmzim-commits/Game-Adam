const assert=require('node:assert/strict'),cabins=require('./cabins.js'),river=require('./river.js'),core=require('./survival-core.js');
// Ground-level scenario fixture; real cabin spawn is exercised by rescue-test.cjs.
const groundGame=(...args)=>{const w=core.game(...args);Object.assign(w.players.host,{x:0,z:0,level:0,yaw:0});return w};
const {sites,doors}=cabins,count=t=>sites.filter(s=>s.type.replace(/2$/,'')===t).length;
assert.deepEqual(['main','basic','ruined','supply','armory','false','lake'].map(count),[1,2,1,2,1,1,3]);
// River: reaches opposite map edges, has branches joined to other reaches, and never floods a building or the clearing.
const ends=river.rivers.map(r=>[r.line[0],r.line.at(-1)]),edge=p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))>=1499;
assert(edge(ends[0][0])&&edge(ends[0][1])&&ends[0][1][0]-ends[0][0][0]>2990);assert(river.rivers.length>=4);
for(let i=1;i<ends.length;i++){assert(edge(ends[i][1]));const p=ends[i][0];assert(river.rivers.some((r,j)=>j!==i&&r.points.some(q=>q[0]===p[0]&&q[1]===p[1]&&Math.abs(q[2]-p[2])<.02)),'branch joined '+i)}
for(const s of sites){const e=river.sample(s[0],s[1])?.edge??1e4;if(s.type==='lake')assert(e>8&&e<12,'lake cabin on the bank '+e);else assert(e>s.flat+10,'dry '+s.type+e)}
const ground=(x,z)=>{const s=sites.find(s=>Math.hypot(x-s[0],z-s[1])<s.flat+16),r=river.sample(x,z);return s?(r&&r.edge<6?Math.min(s.y,river.channel(r)):s.y):0};
for(const s of sites)if(s.type==='lake')s.y=river.sample(s[0],s[1]).y+1;
// Walk like the client: small steps with the same collision and floor rules.
function walk(p,x,z,state){for(let i=0;i<400;i++){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.06)return true;const k=Math.min(1,.12/d),nx=p.x+dx*k,nz=p.z+dz*k,l=cabins.resolve(nx,nz,p.level,ground);if(l===null||cabins.blocked(nx,nz,.3,state,p.level))return false;p.x=nx;p.z=nz;p.level=l}return false}
for(const s of sites){assert(s.doors.length>0,'door '+s.type);if(s.type==='main')continue;
 const open={},p={level:0},out=s.doors[0],[ox,oz]=cabins.toWorld(s,out.lx,out.lz+(s.type==='lake'?1.6:4)),floor=cabins.floorAt(ox,oz,ground);Object.assign(p,{x:ox,z:oz,level:floor});
 for(const d of s.doors){const [ax,az]=cabins.toWorld(s,d.lx,d.lz+1),[bx,bz]=cabins.toWorld(s,d.lx,d.lz-1.2);assert(walk(p,ax,az,open),s.type+' approach');assert(!walk({...p},bx,bz,open),s.type+' closed door stops the player');open[d.id]=1;assert(walk(p,bx,bz,open),s.type+' open door lets the player in')}
 assert(p.level>.1);assert.equal(cabins.sheltered(p.x,p.z,p.level),s.type!=='ruined');
}
for(const s of sites.filter(s=>s.type==='lake')){const p={level:0},go=(x,z)=>walk(p,...cabins.toWorld(s,x,z),{});Object.assign(p,{x:cabins.toWorld(s,-6,3.75)[0],z:cabins.toWorld(s,-6,3.75)[1]});assert(go(-3,3.8),'porch from land');assert(go(2.35,4.4));assert(go(2.35,14),'dock');const w=river.sample(p.x,p.z);assert(w.edge<0,'dock over water');assert(ground(p.x,p.z)+p.level>w.y+.2)}
// Armory: a gated perimeter, stable old door IDs and a compact walkable elevated lookout.
{const s=sites.find(s=>s.type==='armory'),[gate,main]=s.doors;assert.equal(gate.kind,'gate');assert.equal(main.id,8);assert.equal(cabins.site(7).doors[0].id,9);
 const at=(x,z)=>cabins.toWorld(s,x,z),ground=()=>s.y,closed={},open={[gate.id]:1};
 assert(cabins.blocked(...at(14,0),.3,open,0));assert(cabins.blocked(...at(0,11),.3,closed,0));assert(!cabins.blocked(...at(0,11),.3,open,0));
 assert(!cabins.sheltered(...at(0,8),0));assert(cabins.roomAt(...at(0,8)).yard);
 let level=0;const point=i=>{const a=Math.PI/2+Math.PI*3.5*i/440;return at(9+1.45*Math.cos(a),-3+1.45*Math.sin(a))};
 for(let i=0;i<=440;i++){const [x,z]=point(i),next=cabins.resolve(x,z,level,ground);assert(next!==null&&!cabins.blocked(x,z,.3,{},level),'tower stairs '+i);level=next}
 assert(Math.abs(level-11)<.01);assert.equal(cabins.resolve(...at(9,-3),level,ground),11);
 assert.equal(cabins.floorAt(...at(9,-3),ground),0,'ground monsters do not float onto platform');
 for(let i=440;i>=0;i--){const [x,z]=point(i),next=cabins.resolve(x,z,level,ground);assert(next!==null&&!cabins.blocked(x,z,.3,{},level),'tower descent '+i);level=next}
 assert(level<.05);
}
// Every item starts inside a cabin, on a reachable spot with a free place to stand nearby.
for(const seed of [1,2,77,123,9001]){const w=groundGame(sites,seed);assert(w.items.length>=90);assert.deepEqual(w.doors,{});
 for(const i of w.items){if(i.type==='chip4'){const mine=require('./mine');assert.equal(i.x,mine.skull.x);assert.equal(i.z,mine.skull.z);continue}const s=cabins.near(i.x,i.z)[0];assert(s,'item near a cabin');const [a,b]=cabins.toLocal(s,i.x,i.z),m=s.def.rooms.at(-1)||{x0:-4,x1:4,z0:-3.2,z1:3.2};assert(a>m.x0&&a<m.x1&&b>m.z0&&b<m.z1,i.type+' inside '+s.type);if(s.def.cover)assert(cabins.sheltered(i.x,i.z,i.level),i.type+' sheltered')
  if(s.type==='main')continue;let ok=false;for(let k=0;k<64&&!ok;k++){const r=.3+Math.floor(k/16)*.6,x=i.x+Math.cos(k*Math.PI/8)*r,z=i.z+Math.sin(k*Math.PI/8)*r;ok=!cabins.blocked(x,z,.3,{},.5)&&!cabins.separated(x,z,i.x,i.z,{},.5)}assert(ok,'reachable '+s.type+' '+a.toFixed(1)+','+b.toFixed(1))}
 assert.equal(new Set(w.items.map(i=>i.x.toFixed(2)+i.z.toFixed(2)+i.level)).size,w.items.length,'no stacked items')}
// Door and item interaction through the core.
let w=groundGame(sites,5),p=w.players.host,s=sites[1],d=s.doors[0];const inside=w.items.find(i=>cabins.near(i.x,i.z)[0]===s);
[p.x,p.z]=cabins.toWorld(s,0,4.6);p.yaw=s.yaw;assert.equal(core.reach(w,p).door,d);assert(!core.action(w,'host','hide'));assert(core.action(w,'host','interact'));assert(w.doors[d.id]);
[p.x,p.z]=cabins.toWorld(s,0,3.2);p.yaw=s.yaw+Math.PI;assert.equal(cabins.doorDistance(d,p)<.45,true);
[p.x,p.z]=cabins.toWorld(s,0,1.6);p.level=.45;assert.equal(core.reach(w,p).door,d);assert(core.action(w,'host','interact'));assert(!w.doors[d.id]);assert(core.action(w,'host','hide'));assert(p.hidden);
[p.x,p.z]=cabins.toWorld(s,cabins.toLocal(s,inside.x,inside.z)[0],-5);p.level=0;assert(!core.reach(w,p)?.item,'no looting through walls');
// The Wendigo waits outside a closed cabin, enters through an open door and can walk around buildings.
for(const site of sites.slice(1).filter(s=>s.def.cover))for(const opened of [false,true]){w=groundGame(sites,5);p=w.players.host;const e=w.enemies[0],m=site.def.rooms.at(-1);[p.x,p.z]=cabins.toWorld(site,(m.x0+m.x1)/2,(m.z0+m.z1)/2+.6);p.level=.45;p.radio=true;p.heat=90;[e.x,e.z]=cabins.toWorld(site,3,site.def.rooms[0].z0-9);e.callTimer=1e3;if(opened)for(const q of site.doors)w.doors[q.id]=1;
 if(site.type==='false')w.falseCabins=[{id:site.id,kind:'taco'}]; // One without a slamming door (event-test.cjs covers those), so the door stays as set here.
 let hit=false;
 for(let i=0;i<900&&!hit;i++){p.heat=60;p.cold=0;core.tick(w,.05,sites);hit=p.health<100;if(!opened)assert(cabins.roomAt(e.x,e.z).depth<0,site.type+' stays out')}assert.equal(hit,opened,site.type+' open='+opened+' at '+cabins.toLocal(site,e.x,e.z).map(v=>v.toFixed(1)))}
{const site=sites[1],e={},t={};[e.x,e.z]=cabins.toWorld(site,.3,-12);[t.x,t.z]=cabins.toWorld(site,0,12);for(let i=0;i<400&&Math.hypot(e.x-t.x,e.z-t.z)>.5;i++){const q=cabins.route(e,t,{}),l=Math.hypot(q.x-e.x,q.z-e.z)||1;cabins.step(e,(q.x-e.x)/l*Math.min(l,.4),(q.z-e.z)/l*Math.min(l,.4),{})}assert(Math.hypot(e.x-t.x,e.z-t.z)<.6,'walks around a cabin')}
// Watchtower: the stairs stay clear, and the balcony door opens and closes the way out.
{const tw=require('./watchtower.js'),L=tw.layout,open={[sites[0].doors[0].id]:1};let level=0;for(let i=0;i<=180;i++){const a=L.stairStart+L.stairSweep*i/180,x=L.stairRadius*Math.cos(a),z=L.z+L.stairRadius*Math.sin(a);level=tw.resolve(x,z,level);assert(!cabins.blocked(x,z,.3,{},level),'stairs clear '+i)}
 const cross=state=>{let l=level;for(let x=1.9;x<3.2;x+=.1){l=tw.resolve(x,L.z+.2,l);if(l===null||cabins.blocked(x,L.z+.2,.3,state,l))return false}return true};assert(!cross({}));assert(cross(open));assert(cabins.sheltered(-1,L.z,6.2));assert(!cabins.sheltered(-1,L.z,0));
 for(const i of groundGame(sites,3).items.filter(i=>Math.hypot(i.x,i.z)<20))assert(i.level>=6.2)}
// No floating pieces: every part must touch, directly or through other parts, something standing on the ground.
const T=require('../three.js');
for(const [name,def] of Object.entries(cabins.designs)){if(name==='main')continue;const parts=[];
 for(const [kind,...p] of def.parts){if(kind==='light')continue;const m=new T.Matrix4(),q=new T.Quaternion();let c,s;
  if(kind==='rod'){const a=new T.Vector3(...p[1]),v=new T.Vector3(...p[2]).sub(a);c=a.addScaledVector(v,.5);s=[p[3],v.length()/2,p[3]];q.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())}
  else{c=new T.Vector3(p[1],p[2],p[3]);s=[p[4]/2,p[5]/2,p[6]/2].map(v=>kind==='stone'?v*2:v);q.setFromEuler(new T.Euler(p[7],p[8],p[9]))}
  const e=m.makeRotationFromQuaternion(q).elements,ax=[0,1,2].map(i=>[e[i*4],e[i*4+1],e[i*4+2]]),low=c.y-ax.reduce((n,a,i)=>n+Math.abs(a[1])*s[i],0);parts.push({c:c.toArray(),ax,s,low,r:Math.hypot(...s),kind,p})}
 // Separating-axis test for two oriented boxes with 4 cm of tolerance.
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const touch=(a,b)=>{const d=[0,1,2].map(i=>a.c[i]-b.c[i]);if(Math.hypot(...d)>a.r+b.r+.04)return false;for(const L of [...a.ax,...b.ax,...a.ax.flatMap(u=>b.ax.map(v=>cross(u,v)))]){const l=Math.hypot(...L);if(l<1e-6)continue;const R=o=>o.ax.reduce((n,u,i)=>n+Math.abs(dot(u,L))*o.s[i],0);if(Math.abs(dot(d,L))>R(a)+R(b)+.04*l)return false}return true};
 const queue=parts.filter(p=>p.low<.12),seen=new Set(queue);while(queue.length){const a=queue.pop();for(const b of parts)if(!seen.has(b)&&touch(a,b)){seen.add(b);queue.push(b)}}
 const loose=parts.filter(p=>!seen.has(p));if(loose.length)console.log(name,'FLOATING',loose.length,JSON.stringify(loose.slice(0,12).map(p=>[p.kind,...p.p])));assert.equal(loose.length,0,name+' has floating parts')}
// False cabins: many per round, different every round, the same for one seed, never on the map's own cabins, trails or river.
{const {slots,site}=cabins,layouts=new Set(),used=new Set(),P=q=>({x:q[0],z:q[1]});let far=0;assert.equal(slots.length,72);
 for(const s of slots.slice(1)){assert(Math.hypot(...s)>=140);assert((river.sample(s[0],s[1])?.edge??1e4)>=26);for(const o of cabins.all)if(o!==s)assert(core.dist(P(s),P(o))>=150)}
 for(let seed=1;seed<=100;seed++){const w=groundGame(sites,seed),list=w.falseCabins;assert.deepEqual(groundGame(sites,seed).falseCabins,list);assert.equal(new Set(list.map(f=>f.id)).size,28);layouts.add(list.map(f=>f.id).sort().join());
  for(const [kind,n] of Object.entries(core.FALSE_KINDS))assert.equal(list.filter(f=>f.kind===kind).length,n,kind);
  assert.deepEqual(slots.filter(s=>s.live).map(s=>s.id).sort(),list.map(f=>f.id).sort());assert(list.filter(f=>Math.hypot(...site(f.id))<500).length>=2,'some near the start');
  for(const f of list){used.add(f.id);const s=site(f.id),loot=w.items.filter(i=>cabins.roomAt(i.x,i.z,i.level).site===s);assert.equal(loot.length,3);assert(!loot.some(i=>core.NEED[i.type]||i.type==='key860'),'no mission parts');
   if(f.kind==='taco')assert(loot.some(i=>i.type==='taco3943'));if(f.kind==='chocolate')assert(loot.some(i=>i.type==='chocolate643'));if(f.kind==='sheriff')assert(w.beasts.some(e=>e.site===f.id),'guarded');
   if(f.kind==='living')far=Math.max(far,Math.min(...list.filter(g=>g.kind==='doorway').map(g=>core.dist(P(site(g.id)),P(s)))))}}
 assert.equal(layouts.size,100);assert(used.size>=70);assert(far<=core.EXIT_RANGE);
 // Each place can be entered through its door.
 cabins.arrange(slots.map(s=>s.id));for(const s of slots){const p={level:0},[x,z]=cabins.toWorld(s,-.75,7);Object.assign(p,{x,z});assert(!walk({...p},...cabins.toWorld(s,-.75,1.5),{}));assert(walk(p,...cabins.toWorld(s,-.75,1.5),{[s.doors[0].id]:1}),'enter '+s.id)}
 // A save from before keeps its cabin, items and SCP, and gets the others without touching what lies around.
 const w=JSON.parse(JSON.stringify(groundGame(sites,8)));delete w.falseCabins;w.falseKind='doorway';w.elapsed=50;const n=w.items.length;Object.assign(w.players.host,P(slots[5]));core.tick(w,.1,sites);
 assert.equal(w.falseCabins.length,28);assert.deepEqual(w.falseCabins[0],{id:7,kind:'doorway'});assert(!w.falseCabins.some(f=>f.id===slots[5].id));assert.equal(w.items.length,n+27*3);
 console.log('PASS: 28 of 72 false cabins per round, exit within',Math.round(far),'m, old saves')}
console.log('PASS: 11 cabins, doors, reachable indoor items, hiding, dock, branching river, Wendigo routing');
