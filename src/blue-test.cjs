const assert=require('node:assert/strict'),c=require('./survival-core.js'),cabins=require('./cabins.js'),{sites}=cabins;
// Ground-level scenario fixture; real cabin spawn is exercised by rescue-test.cjs.
const groundGame=(...args)=>{const w=c.game(...args);Object.assign(w.players.host,{x:0,z:0,level:0,yaw:0});return w};
const make=(seed=5)=>{const w=groundGame(sites,seed),p=w.players.host,act=(k,a)=>c.action(w,'host',k,a,sites),run=(sec,each)=>{for(let i=0;i<sec*10;i++){p.cold=0;c.tick(w,.1,sites);each?.()}};return {w,p,act,run}};
const give=(w,p,...types)=>{p.bag=types.map((type,i)=>type==='key860'?(k=>(w.items=w.items.filter(i=>i!==k),k))(w.items.find(i=>i.type===type)||{id:'key860',type}):{id:'t'+i,type,...(type==='lighter'?{fuel:300}:{})});p.selected=0};
// Open a portal ahead (facing -z), walk in, and step off it.
const cross=s=>{const {w,p,act}=s;p.selected=p.bag.findIndex(i=>i.type==='key860');assert(act('use'),p.notice);const g=w.portals.at(-1);p.x=g.x;p.z=g.z;c.tick(w,.1,sites);assert.equal(p.blue,p.id);p.z=g.z+4;c.tick(w,.1,sites);assert.equal(p.atPortal,false);return g};
const field=(seed)=>{const s=make(seed);Object.assign(s.p,{x:600,z:-100});s.w.enemies=[];give(s.w,s.p,'key860');return s};

// One key in one cabin, reachable, same place for the same seed; an older save gets one too.
{const seen=new Set();for(let seed=1;seed<=200;seed++){const {w,p,act}=make(seed),keys=w.items.filter(i=>i.type==='key860');assert.equal(keys.length,1);const k=keys[0],room=cabins.roomAt(k.x,k.z,k.level);
  assert(w.keySite>0);seen.add(w.keySite);if(sites[w.keySite].type!=='ruined')assert.equal(room.site.id,w.keySite);assert(w.items.every(i=>i===k||Math.hypot(i.x-k.x,i.z-k.z,i.level-k.level)>.3),'free spot');
  Object.assign(p,{x:k.x,z:k.z,level:k.level});assert(act('interact'));assert(p.bag.includes(k));}
 assert.equal(seen.size,9);
 const {w,run}=make();const k=w.items.find(i=>i.type==='key860');w.items=w.items.filter(i=>i!==k);delete w.keySite;delete w.portals;run(1);assert.deepEqual(w.items.filter(i=>i.type==='key860'),[k]);
 console.log('PASS key: one per round, every cabin possible, added to older saves');}

// The portal: in front, needs space, stays open 30 s, does not swallow the key, both directions, no instant bounce.
{const s=field(),{w,p,act,run}=s;p.yaw=0;assert(act('use'));assert.equal(p.bag.length,1);assert(Math.abs(w.portals[0].z-(p.z-3))<.01);assert(act('use'));assert.equal(w.portals.length,1);run(31);assert.equal(w.portals.length,0);
 const g=cross(s);assert(!act('use'));p.x=g.x;p.z=g.z;c.tick(w,.1,sites);assert.equal(p.blue,null);assert.equal(w.blue.host,undefined);for(let i=0;i<20;i++)c.tick(w,.1,sites);assert.equal(p.blue,null,'no bounce');
 Object.assign(p,{x:sites[1][0],z:sites[1][1],level:.5});let ok=0;for(p.yaw=0;p.yaw<6.2;p.yaw+=.2)if(act('use')){ok++;const q=w.portals.at(-1);assert(!cabins.separated(p.x,p.z,q.x,q.z,w.doors,p.level))}assert(ok>5,'opens indoors '+ok);
 p.level=6.2;assert(!act('use'));console.log('PASS portal: placement, expiry, reuse, both directions');}

// Same map, other world: nothing of the normal world can be seen, reached or finished from there.
{const s=field(),{w,p,act}=s,q=c.addPlayer(w,'friend');cross(s);Object.assign(q,{x:p.x+1,z:p.z,status:'down'});assert(!c.sameWorld(p,q));assert(!act('interact'));assert.equal(q.status,'down');q.status='alive';
 const i=w.items.find(i=>i.type==='fuse');Object.assign(p,{x:i.x,z:i.z,level:i.level});assert.equal(c.reach(w,p)?.item,undefined);
 Object.assign(p,{x:0,z:0,level:0});assert(!act('sleep'));assert(!c.nearTower(p));p.bag.push({id:'f',type:'fuse'});assert(!act('install'));w.phase='evac';Object.assign(p,{x:w.evac.x,z:w.evac.z});act('interact');assert.equal(p.status,'alive');w.phase='search';
 const d=cabins.doors.find(d=>d.site.id===1);Object.assign(p,{x:d.x,z:d.z+1,yaw:0,level:.5});assert(act('interact'),p.notice);assert(c.doorsFor(w,p)[d.id]);assert(!w.doors[d.id],'doors are separate');
 // A friend using the same portal gets a world of their own.
 Object.assign(q,{x:900,z:0,level:0,yaw:0,bag:[{id:'k2',type:'key860'}],selected:0});assert(c.action(w,'friend','use',null,sites));q.z-=3;c.tick(w,.1,sites);assert.equal(q.blue,'friend');assert(!c.sameWorld(p,q));
 c.admin(w,'host','eventStart',{type:'heat',duration:60,intensity:3});const cool=p.heat;c.tick(w,1,sites);assert(p.heat<=cool,'events stay in the normal world');console.log('PASS separation: friends, items, doors, tower, evacuation, events');}

// The Wendigo loses the player; items used there stay there.
{const s=field(),{w,p,act,run}=s;w.enemies=groundGame(sites,5).enemies;cross(s);const e=w.enemies[0];Object.assign(e,{x:p.x+1.5,z:p.z});const hp=p.health;c.tick(w,.1,sites);assert.equal(p.health,hp);assert.notEqual(e.mode,'hunt');
 p.bag.push({id:'d',type:'dynamite'},{id:'y',type:'decoy'},{id:'wd',type:'wood'});p.selected=3;p.hand={id:'l',type:'lighter',fuel:300};Object.assign(e,{x:p.x,z:p.z-22});p.selected=1;p.yaw=0;assert(act('use'));assert.equal(w.enemies.length,1);assert(!e.fear);console.log('PASS the Wendigo and dynamite do not cross worlds');}

// The Guardian: quiet at first, closes in, charges, retreats from light, and never reaches the normal world.
{const s=field(8),{w,p,run}=s;cross(s);run(15);assert.equal(c.threats(w,p).length,0);let min=1e9,first=0;run(150,()=>{const b=c.threats(w,p)[0];if(b){const d=c.dist(b,p);min=Math.min(min,d);if(!first&&p.health<100)first=w.elapsed}p.health=Math.max(p.health,60)});assert(first>50&&first<130,'first attack '+first);
 const b=c.threats(w,p)[0];Object.assign(b,{x:p.x,z:p.z-12,fear:0,bold:90});p.yaw=0;p.flashlight=true;run(1);assert.equal(b.mode,'flee');p.flashlight=false;Object.assign(b,{x:p.x,z:p.z-22,fear:0});p.bag.push({id:'d',type:'dynamite'});p.selected=p.bag.length-1;assert(s.act('use'));assert.equal(c.threats(w,p).length,0);run(60);assert.equal(c.threats(w,p).length,0);
 console.log('PASS Guardian: first attack after',Math.round(first),'s standing still; light and dynamite work');}

// Nothing can be lost: whatever is left there comes back when the player leaves, however they leave.
{let s=field(),{w,p,act}=s;let g=cross(s);p.bag.push({id:'f',type:'fuse'});p.selected=1;act('drop');p.selected=0;act('drop');assert.equal(w.items.filter(i=>i.blue==='host').length,2);assert(act('interact'));act('drop');Object.assign(p,{x:g.x,z:g.z});c.tick(w,.1,sites);assert.equal(p.blue,null);assert(w.items.every(i=>!i.blue));assert(w.items.some(i=>i.id==='f'));
 s=field();({w,p,act}=s);cross(s);p.bag.push({id:'f',type:'fuse'});const at={x:p.x,z:p.z};p.health=0;c.tick(w,.1,sites);assert.equal(p.status,'alive');assert.equal(p.blue,null);assert.equal(p.x,0);assert(c.dist(w.items.find(i=>i.id==='f'),at)<1.5&&!w.items.find(i=>i.id==='f').blue);assert.deepEqual(w.grave,at);
 s=field();({w,p,act}=s);cross(s);act('return');assert(act('return'));assert.equal(p.blue,null);assert(w.items.some(i=>i.type==='key860'&&!i.blue));
 s=field();({w,p,act}=s);c.addPlayer(w,'friend').x=900;cross(s);p.health=0;c.tick(w,.1,sites);assert.equal(p.blue,null);assert.equal(p.status,'down');assert.equal(p.bag.length,1);
 s=field();({w,p,act}=s);const op=c.addPlayer(w,'op');op.x=900;cross(s);c.admin(w,'op','leave');assert(!w.players.op);c.admin(w,'host','warp',{id:'host',to:{x:5,z:5}});assert.equal(p.blue,null);
 s=field();({w,p,act}=s);c.addPlayer(w,'friend').x=900;cross(s);w.players.friend.god=true;c.admin(w,'host','leave');assert(w.items.some(i=>i.type==='key860'&&!i.blue));assert(!w.blue.host);
 // A round saved in the other world continues there.
 s=field();cross(s);const copy=JSON.parse(JSON.stringify(s.w));c.tick(copy,.1,sites);assert.equal(copy.players.host.blue,'host');assert(c.doorsFor(copy,copy.players.host)!==copy.doors);
 console.log('PASS ways back: portal, falling alone or with friends, R, operator, save and load; no item is lost');}
