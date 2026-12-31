const assert=require('node:assert/strict'),c=require('./survival-core.js'),b=require('./scp-beasts.js'),{sites,blocked}=require('./cabins.js');
// Ground-level scenario fixture; real cabin spawn is exercised by rescue-test.cjs.
const groundGame=(...args)=>{const w=c.game(...args);Object.assign(w.players.host,{x:0,z:0,level:0,yaw:0});return w};
const rescue=require('./rescue');const quiet=(seed=5)=>{const w=groundGame(sites,seed),p=w.players.host;w.enemies=[];w.beasts=[];Object.assign(p,{x:900,z:900,yaw:0});return {w,p}};
const run=(w,sec,each)=>{for(let i=0;i<sec*10;i++){for(const p of Object.values(w.players))p.cold=0;c.tick(w,.1,sites);if(each&&each()===false)break}};
const call=(w,type)=>{assert(c.admin(w,'host','summon',{type}));const e=w.beasts.findLast(e=>e.type===type);e.free=type==='sleeper';return e};
// Setup: one of each, clear of walls and the tower, and loot stays where the seed puts it.
let gap=Infinity;for(let s=1;s<=60;s++){const w=groundGame(sites,s);assert.deepEqual(w.beasts.map(e=>e.type),['sheriff','sheriff','sheriff','sheriff','bigfoot','mimic']);assert.equal(new Set(w.beasts.map(e=>e.id)).size,6);
 const all=w.beasts.slice(0,4);assert.equal(new Set(all.map(e=>e.site)).size,4,'four different cabins');for(const e of all){assert(!blocked(e.x,e.z,.6,{},0,true));assert(Math.hypot(e.x,e.z)>120);for(const o of all)if(o!==e)gap=Math.min(gap,c.dist(e,o))}}
assert(gap>250,'spread out: '+gap);console.log('PASS four sheriffs per round, closest pair',Math.round(gap),'m')
{const w=JSON.parse(JSON.stringify(groundGame(sites,3)));delete w.beasts;c.tick(w,.1,sites);assert.equal(w.beasts.length,6,'old saves get them')}
// A 16.6 save (one sheriff, no ids) is topped up once; a sheriff who was killed stays dead.
{const old=()=>{const w=JSON.parse(JSON.stringify(groundGame(sites,3)));delete w.beastCount;w.beasts=w.beasts.slice(3);for(const e of w.beasts)delete e.id;return w},count=w=>w.beasts.filter(e=>e.type==='sheriff').length;
 let w=old();for(let i=0;i<5;i++)c.tick(w,.1,sites);assert.equal(count(w),4);assert.equal(new Set(w.beasts.map(e=>e.id)).size,6);assert.equal(new Set(w.beasts.filter(e=>e.site).map(e=>e.site)).size,4);
 w=old();w.beasts.shift();c.tick(w,.1,sites);assert.equal(count(w),0)}
// Summoning adds one to the four, dynamite kills only those nearby, a solo death moves only the near one to a free cabin.
{const w=groundGame(sites,5),p=w.players.host,n=()=>w.beasts.filter(e=>e.type==='sheriff').length;w.enemies=[];Object.assign(p,{x:900,z:900,yaw:0});
 assert(c.admin(w,'host','summon',{type:'sheriff'}));assert.equal(n(),5);assert(c.admin(w,'host','summon',{type:'sheriff'}));assert.equal(n(),5);
 const s=w.beasts.find(e=>e.type==='sheriff');b.blast(w,{x:s.x,z:s.z},10,60);assert.equal(n(),4);
 const t=w.beasts.find(e=>e.type==='sheriff'&&!e.free);b.retreat(w,{x:t.x,z:t.z});const homes=w.beasts.filter(e=>e.type==='sheriff'&&!e.free).map(e=>e.site);assert.equal(new Set(homes).size,homes.length);assert(c.dist(t,w.beasts.find(e=>e===t))===0);
 assert(c.admin(w,'host','slay',{type:'sheriff'}));assert.equal(n(),0)}
// Sheriff: aims first, then shoots; walls, UV and a hidden player stop him; heat widens his sight.
{let {w,p}=quiet(),e=call(w,'sheriff');run(w,2.1);assert.equal(p.health,100);assert.equal(e.mode,'aim');let shots=0;run(w,40,()=>{if(w.shots.length)shots=1;return p.health>78});assert(shots&&p.health<100);
 ({w,p}=quiet());e=call(w,'sheriff');p.uv=true;run(w,20);assert.equal(p.health,100,'UV spoils the shot');
 ({w,p}=quiet());e=call(w,'sheriff');p.hidden=true;run(w,20);assert.equal(p.health,100);
 const seen=heat=>{let far=0;for(let d=20;d<150;d+=5){const {w,p}=quiet(),e=call(w,'sheriff');e.x=900;e.z=900-d;e.cooldown=0;p.heat=heat;c.tick(w,.01,sites);if(e.mode==='aim')far=d}return far};
 const table=[0,50,100].map(seen);assert(table[0]<table[1]&&table[1]<table[2]);console.log('PASS SCP-352; sight at heat 0/50/100:',table)}
// Nothing hunts beside the tower or the rescue vehicle.
for(const type of ['sheriff','bigfoot','mimic']){const {w,p}=quiet();p.x=34;p.z=-18;call(w,type);run(w,60);assert.equal(p.health,100,type+' stays away from the tower')}
// Bigfoot: warns, lets go of a player who leaves, charges one who stays, respects fire.
{let {w,p}=quiet(),e=call(w,'bigfoot');run(w,2.5);assert.equal(e.mode,'warn');run(w,12);assert(p.health<=65&&p.injury);
 ({w,p}=quiet());e=call(w,'bigfoot');run(w,12,()=>{p.z+=.5;p.moving=true});assert.equal(p.health,100,'walking away is enough');
 ({w,p}=quiet());e=call(w,'bigfoot');w.fire.push({x:p.x,z:p.z-1,life:90});run(w,20);assert.equal(p.health,100);console.log('PASS SCP-1000')}
// Mimic: borrows a teammate's name, waits, attacks up close, and UV exposes it.
{let {w,p}=quiet(),q=c.addPlayer(w,'f');q.name='Budi';q.x=q.z=-900;let e=call(w,'mimic');assert.equal(e.guise,'f');run(w,20);assert.equal(p.health,100);assert.match(p.notice,/Budi/);assert.equal(e.mode,'disguise');p.x=e.x+3;p.z=e.z;run(w,3);assert(p.health<100);assert.equal(e.mode,'flee');run(w,5);assert.equal(e.mode,'hidden');
 ({w,p}=quiet());e=call(w,'mimic');p.uv=true;run(w,1);assert.equal(e.mode,'flee');assert.equal(p.health,100);console.log('PASS SCP-953')}
// Sleeper: item is locked, fog drains, V banishes, leaving cancels, gives up by itself, dynamite helps.
{const make=()=>{const s=quiet();s.w.items=[{id:'q',type:'fuse',x:912,z:900,level:0}];const e=call(s.w,'sleeper');Object.assign(s.p,{x:911,yaw:-Math.PI/2});return {...s,e}};
 let {w,p,e}=make();assert(!c.action(w,'host','interact',null,sites));run(w,5);assert(p.health<95);assert(c.action(w,'host','vanish'));run(w,1);p.x=900;run(w,.2);assert.equal(e.hold,0);assert.equal(e.mode,'possess');p.x=911;assert(c.action(w,'host','vanish'));run(w,3.2);assert.equal(e.mode,'hidden');assert(!c.action(w,'host','vanish'));assert(c.action(w,'host','interact',null,sites));assert.equal(p.bag[0].type,'fuse');
 ({w,p,e}=make());p.x=850;run(w,92);assert.equal(e.mode,'hidden');console.log('PASS SCP-966')}
// Dynamite, DayBreak and the blue world.
{let {w,p}=quiet();for(const t of ['sheriff','bigfoot','mimic'])call(w,t);p.bag=[{id:'d',type:'dynamite'}];assert(c.action(w,'host','use',null,sites));assert.equal(w.beasts.length,0);assert.match(p.notice,/SCP-352.*mati/);
 ({w,p}=quiet());for(const t of ['sheriff','bigfoot'])call(w,t);w.enemies=groundGame(sites,1).enemies;Object.assign(w.enemies[0],{x:905,z:900});c.admin(w,'host','eventStart',{type:'daybreak',duration:20,intensity:1});run(w,15);assert.equal(p.health,100);
 ({w,p}=quiet());for(const t of ['sheriff','bigfoot','mimic'])call(w,t);p.blue='host';w.blue={host:{doors:{},time:0,portal:{x:0,z:0,level:0,yaw:0},beast:null}};run(w,15);assert.equal(p.blue,'host');assert(!w.beasts.some(b.hostile));assert.equal(p.health,100)}
// Whole missions by a simple simulated player, with and without the new SCPs. It walks through walls, keeps itself warm and turns its UV light on whatever hunts it.
function mission(seed,on){
 const w=groundGame(sites,seed),p=w.players.host;if(!on)w.beasts=[];let stamina=100,t=0;const met=new Set(),act=(k,a)=>c.action(w,'host',k,a,sites);
 const parts=()=>[...p.bag,p.hand].filter(i=>i&&c.NEED[i.type]).length;
 for(;t<3600&&!['won','lost'].includes(w.phase);t+=.1){
  for(const e of w.beasts)if(b.hostile(e)||e.mode==='warn'||e.mode==='possess'&&c.dist(e,p)<6)met.add(e.type);
  const beast=w.enemies[0],hunted=beast&&c.dist(beast,p)<40||w.beasts.some(e=>b.hostile(e)&&c.dist(e,p)<70),want=w.items.filter(i=>c.NEED[i.type]).sort((a,b)=>c.dist(a,p)-c.dist(b,p))[0];
  let goal=w.phase==='evac'?rescue.world(-.25,.5):w.phase==='signal'?c.CRATE:parts()>=4||!want?{x:0,z:0}:want;
  const d=c.dist(goal,p);p.flashlight=true;p.level=goal===want&&d<1?want.level||0:0;
  if(d>.15){const fast=(hunted||d>60)&&stamina>5,l=Math.min(d,(fast?11:5)*(p.injury?.68:1)*.1);stamina=Math.max(0,Math.min(100,stamina+(fast?-1.2:1)));p.run=fast;p.moving=true;p.yaw=Math.atan2(p.x-goal.x,p.z-goal.z);p.x+=(goal.x-p.x)/d*l;p.z+=(goal.z-p.z)/d*l}
  else{p.moving=p.run=false;if(goal===want){if(b.cursed(w,want))act('vanish');else act('interact')}else if(w.phase==='evac')act('interact');else if(w.phase==='signal'){const e=[...w.enemies,...w.beasts.filter(e=>e.defend)].sort((a,b)=>c.dist(a,p)-c.dist(b,p))[0];const i=p.bag.findIndex(i=>i.type==='dynamite');if(e&&c.dist(e,p)<30&&c.dist(e,p)>11&&i>=0){p.selected=i;p.yaw=Math.atan2(p.x-e.x,p.z-e.z);act('use')}else if(i<0)act('interact')}else if(parts())act('install');else if(p.health<70)act('sleep')}
  p.cold=Math.min(p.cold,60);if(d<2&&!goal.x)p.uvPower=100;
  const threat=[...(beast?[beast]:[]),...w.beasts.filter(e=>b.hostile(e)||e.mode==='warn')].map(e=>({e,d:c.dist(e,p)})).filter(q=>q.d<38).sort((a,b)=>a.d-b.d)[0];p.uv=!!threat&&p.uvPower>0;if(threat)p.yaw=Math.atan2(p.x-threat.e.x,p.z-threat.e.z);
  c.tick(w,.1,sites);
 }
 return {won:w.phase==='won',t,deaths:w.deaths||0,met:[...met]};
}
{const n=Number(process.argv[2]||12),sum=on=>{const r=Array.from({length:n},(_,i)=>mission(i+1,on)),met={};for(const m of r.flatMap(r=>r.met))met[m]=(met[m]||0)+1;return {won:r.filter(r=>r.won).length+'/'+n,minutes:+(r.reduce((a,r)=>a+r.t,0)/n/60).toFixed(1),deaths:+(r.reduce((a,r)=>a+r.deaths,0)/n).toFixed(2),met}};
 const before=sum(false),after=sum(true);console.log('without',JSON.stringify(before),'\nwith   ',JSON.stringify(after));assert.equal(after.won,n+'/'+n,'every round can still be finished')}
console.log('PASS: rounds with every SCP can be finished');

