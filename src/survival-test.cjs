const assert=require('node:assert/strict'), c=require('./survival-core.js');
// Ground-level scenario fixture; real cabin spawn is exercised by rescue-test.cjs.
const groundGame=(...args)=>{const w=c.game(...args);Object.assign(w.players.host,{x:0,z:0,level:0,yaw:0});return w};
const {sites}=require('./cabins.js');const rescue=require('./rescue');
let w=groundGame(sites,123),p=w.players.host;const act=(key,arg)=>c.action(w,'host',key,arg,sites);
const at=(i)=>{p.x=i.x;p.z=i.z;p.level=i.level||0};const tower=()=>{p.x=p.z=p.level=0};const supply=(type)=>{const i=w.items.find(i=>i.type===type);at(i);assert(act('interact'));return i};
assert.equal(w.enemies.length,1);assert.equal(w.enemies[0].name,'Wendigo');
assert.equal(w.items.filter(i=>i.type==='fuse').length,3);
for(let t of ['fuse','fuse','fuse','cable','cable'])supply(t);
assert.equal(c.slots(p),4);assert.equal(p.hand.type,'cable');
act('select',p.bag.length);assert.equal(c.getItem(p).type,'cable');
tower();assert(act('install'));assert.equal(w.installed.fuse,3);assert.equal(w.installed.cable,2);
supply('cable');supply('large');tower();w.beasts=[];assert(act('install'));assert.equal(w.phase,'signal');for(let i=0;i<70;i++)c.tick(w,.1,sites);
supply('decoy');tower();p.yaw=0;act('select',0);assert(act('use'));assert.equal(w.decoys.length,1);
w.enemies[0].x=0;w.enemies[0].z=-45;tower();for(let i=0;i<400&&w.phase==='signal';i++)c.tick(w,.1,sites);
assert.equal(w.phase,'evac');Object.assign(p,rescue.world(-.25,.5));p.level=0;assert(!act('interact'));p.god=true;for(let i=0;i<250;i++)c.tick(w,.1,sites);assert(act('interact'));c.tick(w,.1,sites);assert.equal(w.phase,'won');
w=groundGame(sites,32);p=w.players.host;supply('bandage');p.bleed=25;assert(act('use'));assert.equal(p.bleed,0);
supply('lighter');supply('wood');act('select',1);assert(act('use'));assert.equal(w.fire.length,1);
p.cold=80;at(w.fire[0]);c.tick(w,1,sites);assert(p.cold<80);
w=groundGame(sites,32);p=w.players.host;let q=c.addPlayer(w,'friend');supply('defib');q.x=p.x;q.z=p.z;q.status='dead';assert(act('interact'));assert.equal(q.status,'alive');assert.equal(w.defibCharge,2);
q.status='down';q.shock=8;assert(act('interact'));assert.equal(q.status,'alive');
console.log('PASS: deterministic loot, inventory/hand, repair, signal + decoy, evacuation, bleeding, fire/warmth, co-op rescue');

w=groundGame(sites,41);p=w.players.host;p.x=-60;p.z=-110;p.radio=true;c.tick(w,.1,sites);assert.equal(w.enemies[0].mode,'stalk');p.radio=false;p.moving=false;c.tick(w,.1,sites);assert.equal(w.enemies[0].mode,'investigate');console.log('PASS: one audio hunter and sound memory');

w=groundGame(sites,123);p=w.players.host;const light=supply('lighter');assert.equal(light.fuel,300);assert(act('use'));assert.equal(c.litLighter(p).id,light.id);
p.x=500;p.z=500;c.tick(w,10,sites);assert.equal(c.litLighter(p).fuel,290);assert(act('use'));c.tick(w,10,sites);assert.equal(light.fuel,290);
assert(act('use'));light.fuel=.5;c.tick(w,1,sites);assert.equal(c.litLighter(p),null);assert.equal(light.fuel,0);assert(!act('use'));assert(act('drop'));assert.equal(w.items.find(i=>i.id===light.id).fuel,0);
w=groundGame(sites,123);p=w.players.host;const monster=w.enemies[0];p.x=monster.x+200;p.z=monster.z;assert.equal(c.interference(w,p),.08);p.x=monster.x;assert.equal(c.interference(w,p),.08);assert.equal(c.screenStatic(w,p),0);
supply('dynamite');p.x=0;p.z=0;p.yaw=0;monster.x=0;monster.z=-50;assert(act('use'));assert.equal(w.blasts.length,1);assert.equal(monster.fear,18);const d0=c.dist(monster,w.blasts[0]);c.tick(w,.5,sites);assert.equal(monster.mode,'flee');assert(c.dist(monster,w.blasts[0])>d0);p.x=monster.x;p.z=monster.z;const hp=p.health;c.tick(w,.2,sites);assert.equal(p.health,hp);for(let i=0;i<200;i++)c.tick(w,.1,sites);assert.equal(monster.fear,0);assert.notEqual(monster.mode,'flee');
console.log('PASS: baseline radio static, portable lighter toggle/depletion, blast fear priority and recovery');

assert.equal(c.warningStrength(180),0);assert(c.warningStrength(179)>0);assert(c.warningStrength(40)>c.warningStrength(150));
const scenario=()=>{let w=groundGame(sites,123),p=w.players.host,e=w.enemies[0];e.x=50;e.z=-50;p.x=50;p.z=-11;p.yaw=0;return {w,p,e}};
{const {w,p,e}=scenario();p.uv=true;c.tick(w,.1,sites);assert.equal(e.mode,'flee');assert(e.z< -50);assert(e.fear>3);}
{const {w,p,e}=scenario();p.uv=true;p.yaw=Math.PI;c.tick(w,.1,sites);assert.notEqual(e.mode,'flee');}
{const {w,p,e}=scenario();p.uv=true;p.pitch=1.2;c.tick(w,.1,sites);assert.notEqual(e.mode,'flee');}
{const {w,p,e}=scenario();p.z=-40;p.flashlight=true;c.tick(w,.1,sites);assert.equal(e.mode,'flee');}
{const {w,p,e}=scenario();w.fire.push({x:e.x+1,z:e.z,life:20});c.tick(w,.1,sites);assert.equal(e.mode,'flee');}
{const {w,p,e}=scenario();p.x=e.x+3;p.z=e.z;p.bag=[{id:'lit',type:'lighter',fuel:300}];p.lighterId='lit';c.tick(w,.1,sites);assert.equal(e.mode,'flee');}
{const {w,p,e}=scenario();p.heat=90;e.callTimer=20;c.tick(w,.1,sites);assert.equal(e.mode,'stalk');}
{const {w,p,e}=scenario();e.callTimer=0;let x=e.x,z=e.z;c.tick(w,.1,sites);assert.equal(e.mode,'call');assert.equal(e.callId,1);assert(e.callLeft>0);assert.equal(e.x,x);assert.equal(e.z,z);for(let i=0;i<35;i++)c.tick(w,.1,sites);assert.equal(e.mode,'ambush');p.x=e.x;p.z=e.z+9;c.tick(w,.1,sites);assert.equal(e.mode,'hunt');assert.equal(e.callLeft,0);}
{const {w,p,e}=scenario();p.x=e.x;p.z=e.z+1;c.tick(w,.1,sites);assert(p.health<100);assert(e.attack>0);}
{const {w,p,e}=scenario();p.x=e.x;p.z=e.z+1;p.level=5;c.tick(w,.1,sites);assert.equal(p.health,100);}
{const {w,p,e}=scenario();p.bag=[{id:'uv0',type:'uv'}];p.uv=true;assert(c.action(w,'host','drop',null,sites));assert(!p.uv);}
console.log('PASS Wendigo: directional UV/facing/pitch, flashlight, campfire, lighter, heat, mimic/ambush, attack, elevated safety, equipment drop and radio independence');

// Threat and risk: the Wendigo follows across the map, hiding breaks the trail, and solo death or R costs the carried items.
{const far=()=>{const w=groundGame(sites,7),p=w.players.host;p.x=1000;p.z=1000;return {w,p,e:w.enemies[0]}},run=(s,sec,each=()=>{})=>{for(let i=0;i<sec*10;i++){s.p.cold=0;c.tick(s.w,.1,sites);each()}};
 let s=far(),start=c.dist(s.e,s.p);run(s,55);assert(c.dist(s.e,s.p)>start-120,'quiet start');let min=1e9;run(s,260,()=>min=Math.min(min,c.dist(s.e,s.p)));assert(min<155,'finds a player anywhere '+min);
 s=far();s.p.hidden=true;run(s,300);assert(c.dist(s.e,s.p)>1000,'hidden players leave no trail');
 s=far();s.e.x=1003;s.e.z=1000;s.p.bag=[{id:'f',type:'fuse'},{id:'l',type:'lighter',fuel:9}];s.p.hand={id:'c',type:'cable'};s.w.installed.fuse=2;s.p.health=1;c.tick(s.w,.1,sites);
 assert.equal(s.p.status,'alive');assert.equal(c.dist(s.p,{x:0,z:9}),0);assert.equal(s.p.level,6.2);assert.equal(s.p.health,60);assert.equal(s.p.bag.length,0);assert.equal(s.p.hand,null);assert.equal(s.w.installed.fuse,2);
 for(const id of ['f','l','c'])assert(c.dist(s.w.items.find(i=>i.id===id),{x:1000,z:1000})<1);assert.deepEqual(s.w.grave,{x:1000,z:1000});
 run(s,60);assert(c.dist(s.e,s.w.grave)>120,'does not camp the lost items');s.p.x=s.p.z=1000;s.p.level=0;c.tick(s.w,.1,sites);assert.equal(s.w.grave,null);assert(c.action(s.w,'host','interact'));
 s=far();s.w.phase='signal';s.w.signal=20;s.p.x=s.p.z=1;s.p.health=0;c.tick(s.w,.1,sites);assert(s.w.signal<1);
 s=far();s.p.bag=[{id:'f',type:'fuse'}];assert(!c.action(s.w,'host','return'));assert.equal(s.p.x,1000);assert(c.action(s.w,'host','return'));assert.equal(s.p.x,0);assert.equal(s.p.bag.length,0);assert(s.w.items.some(i=>i.id==='f'));
 s=far();c.action(s.w,'host','return');run(s,6);assert(!c.action(s.w,'host','return'),'confirmation expires');
 s=far();s.e.x=1030;s.e.z=1000;c.action(s.w,'host','return');assert(!c.action(s.w,'host','return'));assert.equal(s.p.x,1000);
 s=far();c.addPlayer(s.w,'friend');s.p.bag=[{id:'f',type:'fuse'}];assert(!c.action(s.w,'host','return'));s.p.health=0;c.tick(s.w,.1,sites);assert.equal(s.p.status,'down');assert.equal(s.p.bag.length,1);}
console.log('PASS: map-wide Wendigo patrol, hiding breaks the trail, items lost on solo death, signal restart, guarded return');

// Dynamite kills within 10 m of the blast; the mission still finishes and a new round has a new Wendigo.
for(const [z,dies] of [[-13,true],[-31,true],[-33,false],[-8,false]]){const w=groundGame(sites,3),p=w.players.host,e=w.enemies[0];p.x=p.z=p.yaw=0;e.x=0;e.z=z;p.bag=[{id:'d',type:'dynamite'}];assert(c.action(w,'host','use',null,sites));assert.equal(w.enemies.length,dies?0:1,'blast at '+z);if(!dies){assert.equal(e.fear,18);continue}
 for(let i=0;i<3000;i++){p.cold=0;c.tick(w,.1,sites)}assert.equal(w.enemies.length,0,'stays dead');assert.equal(p.health,100);assert.equal(c.warningStrength(c.proximity(w,p)),0);assert(c.action(w,'host','sleep'));
 p.bag=[{id:'k',type:'large'}];w.beasts=[];w.installed={fuse:3,cable:3,large:0};assert(c.action(w,'host','install',null,sites));for(let i=0;i<380;i++)c.tick(w,.1,sites);assert.equal(w.phase,'evac');Object.assign(p,rescue.world(-.25,.5));p.level=0;assert(!c.action(w,'host','interact',null,sites));for(let i=0;i<250;i++)c.tick(w,.1,sites);assert(c.action(w,'host','interact',null,sites));c.tick(w,.1,sites);assert.equal(w.phase,'won');assert.equal(groundGame(sites,4).enemies.length,1);}
console.log('PASS: dynamite kills the Wendigo for the round and the rescue can still be finished');
// Operator powers: called by the host only after it has checked the account.
{const w=groundGame(sites,5),p=w.players.host,q=c.addPlayer(w,'q');q.name='Q';const ad=(k,a)=>c.admin(w,'host',k,a),run=n=>{for(let i=0;i<n;i++)c.tick(w,.1,sites)};
 q.x=q.z=300;ad('god',{on:true});p.x=-12;p.z=15;w.enemies[0].x=p.x+1;w.enemies[0].z=p.z;run(100);assert.equal(p.health,100);assert.equal(p.status,'alive');assert.equal(p.shock,0);
 ad('slay');assert.equal(w.enemies.length,0);ad('summon');assert.equal(w.enemies.length,1);assert(Math.abs(c.dist(w.enemies[0],p)-25)<.01);ad('slay');
 ad('damage',{id:'q'});assert(q.health<=75);ad('heal',{id:'q'});assert.equal(q.health,100);ad('kill',{id:'q'});assert.equal(q.status,'dead');ad('heal',{id:'q'});assert.equal(q.status,'alive');
 ad('speed',{id:'q',speed:5000});assert.equal(q.speed,1000);ad('speed',{id:'q',speed:-3});assert.equal(q.speed,undefined);ad('warp',{id:'q',to:{x:9999,z:5}});assert.equal(q.x,1490);assert.equal(q.warp,1);
 assert.equal(ad('item',{type:'constructor'}),false);p.bag=[];ad('item',{type:'defib'});ad('item',{type:'medkit'});assert.equal(p.bag.length,1);assert(w.items.some(i=>i.type==='medkit'&&c.dist(i,p)<2));
 ad('fly',{on:true});p.level=50;c.action(w,'host','drop',null,sites);assert.equal(w.items.at(-1).level,0);ad('fly',{on:false,to:{x:1,z:2}});assert.equal(p.level,0);
 q.bag=[{id:'z',type:'fuse'}];c.admin(w,'q','leave');assert(!w.players.q);assert(w.items.some(i=>i.id==='z'),'kicked players leave their items');
 ad('kill',{id:'host'});run(1);assert.equal(p.status,'alive');assert.equal(p.health,60);assert.equal(w.phase,'search');}
console.log('PASS: operator powers');


{
 const w=groundGame(sites,321),p=w.players.host,q=c.addPlayer(w,'friend'),a=(str)=>c.action(w,'host','dialog','cyborg:'+str,sites);
 assert.equal(c.cyborgMood(p),'neutral');assert(!a('kind'));Object.assign(p,{...w.cyborg,level:0});assert(c.cyborgNear(w,p));assert(a('kind'));assert.equal(p.cyborgTrust,1);assert(a('kind'));assert.equal(p.cyborgTrust,1);assert(!a('battery'));
 const i=w.items.find(i=>i.type==='small');w.items=w.items.filter(v=>v!==i);p.bag.push(i);assert(a('battery'));assert(!p.bag.includes(i));assert.equal(c.cyborgMood(p),'friendly');assert(a('hint'));assert.match(p.notice,/X -?\d+ Z -?\d+/);assert.equal(c.cyborgMood(q),'neutral');
 assert(a('threat'));assert(a('threat'));p.radio=true;assert(a('rude'));assert.equal(c.cyborgMood(p),'hostile');assert.equal(p.radio,false);assert.equal(p.radioJam,10);assert(!c.action(w,'host','radio',null,sites));c.tick(w,11,sites);assert.equal(p.radioJam,0);assert(c.action(w,'host','radio',null,sites));
 assert(!a('invalid'));delete w.cyborg;assert(c.ensureCyborg(w));delete p.cyborgTrust;assert.equal(c.cyborgMood(p),'neutral');assert(!('npc' in w));w.npc={x:14,z:13,trust:2};c.arrange(w);assert(!('npc' in w));Object.assign(p,{x:14,z:13,level:0});assert(!c.action(w,'host','dialog','help',sites));
 console.log('PASS SCP-191 range, migration, independent trust, inventory trade, genuine clue and timed radio disruption');
}

{
 const cabin=require('./cabins.js'),visited=new Set();
 for(let seed=1;seed<=100;seed++){
  const w=groundGame(sites,seed),npc=w.cyborg,p=w.players.host,s=cabin.sites[npc.siteId];visited.add(s.id);
  assert.equal(s.type,'lake');assert.equal(s.id,cabin.sites.filter(q=>q.type==='lake').sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]))[0].id);assert.equal(cabin.roomAt(npc.x,npc.z,npc.level).site.id,s.id);assert(!cabin.blocked(npc.x,npc.z,.45,{},npc.level,true));
  assert(cabin.spots(s).every(i=>Math.hypot(i.x-npc.x,i.z-npc.z)>1));
  assert.deepEqual(groundGame(sites,seed).cyborg,npc);
  Object.assign(p,{x:npc.x,z:npc.z,level:npc.level});assert(c.cyborgNear(w,p));
  let [x,z]=cabin.toWorld(s,0,s.def.rooms[0].z0-.2);Object.assign(p,{x,z});assert(c.dist(p,npc)<5);assert(!c.cyborgNear(w,p));assert(!c.action(w,'host','dialog','cyborg:kind',sites));
  w.cyborg={x:0,z:-110,siteId:1,locationVersion:2};assert.deepEqual(c.ensureCyborg(w),npc);
 }
 assert.equal(visited.size,1);console.log('PASS SCP-191 nearest River Cabin, fixed across seeds, clear interior, no dialogue through wall, legacy save migration');
}

// Heat thaws the cold bar faster the higher it is, and lets the Wendigo notice a player from further away.
{
 const chill=heat=>{const w=groundGame(sites,9),p=w.players.host;w.enemies=[];p.x=p.z=500;p.cold=50;p.heat=heat;c.tick(w,.1,sites);return p.cold-50};
 assert(chill(0)>0);assert(chill(50)<0);assert(chill(100)<chill(75)&&chill(75)<chill(50)&&chill(50)<chill(25)&&chill(25)<chill(0));
 const reach=(heat,how={})=>{let far=0;for(let d=5;d<320;d+=5){const w=groundGame(sites,9),p=w.players.host,e=w.enemies[0];Object.assign(p,{x:900,z:900,heat,...how});Object.assign(e,{x:900+d,z:900,callTimer:99});c.tick(w,.01,sites);if(e.mode!=='patrol')far=d}return far};
 const table={};for(const [name,how] of Object.entries({diam:{},jalan:{moving:true},lari:{moving:true,run:true},sembunyi:{hidden:true}})){table[name]=[0,25,50,75,100].map(h=>reach(h,how));assert(table[name].every((v,i,a)=>!i||v>=a[i-1])&&table[name][4]>table[name][0],name)}
 console.log('PASS heat lowers cold and widens detection; metres at heat 0/25/50/75/100:',JSON.stringify(table));
}


{
 const w=groundGame(sites,777),p=w.players.host,q=c.addPlayer(w,'friend');w.enemies=[];
 const start=(type,duration=90,intensity=2)=>c.admin(w,'host','eventStart',{type,duration,intensity});
 assert.equal(Object.keys(c.EVENTS).length,8);assert(!start('invalid'));assert(start('heat'));p.heat=q.heat=0;p.run=q.run=false;c.tick(w,3,sites);assert(p.heat>20&&q.heat>20);assert.equal(w.event.left,87);
 assert(start('cold',90,3));p.cold=10;p.heat=0;c.tick(w,1,sites);assert(p.cold>14);assert(start('radio'));p.radio=true;assert(c.interference(w,p)>.7);assert(c.screenStatic(w,p)>0);
 assert(start('blackout'));assert.equal(c.eventActive(w).type,'blackout');assert(start('blizzard'));assert(start('storm'));assert(start('bloodmoon'));assert(start('daybreak',90,3));assert.equal(w.enemies.length,1);assert(w.enemies[0].eventOnly);let guard=w.enemies[0];Object.assign(p,{x:guard.x+5,z:guard.z,level:0});Object.assign(q,{x:guard.x+55,z:guard.z,level:0});assert(c.daySafe(w,p));assert(!c.daySafe(w,q));
 w.anomalies=[{id:'test',x:p.x+.5,z:p.z,attack:0}];const hp=p.health;c.tick(w,.3,sites);assert.equal(p.health,hp);assert.equal(w.enemies[0].mode,'friendly');assert(!c.admin(w,'host','slay'));
 w.anomalies=[{id:'test2',x:q.x+.5,z:q.z,attack:0}];let hq=q.health;c.tick(w,.2,sites);assert(q.health<hq);
 assert(c.admin(w,'host','eventStop'));assert.equal(w.event,null);assert.equal(w.anomalies.length,0);assert.equal(w.enemies.length,0);
 assert(start('heat',1,20));assert.equal(w.event.left,15);assert.equal(w.event.intensity,3);c.tick(w,15,sites);assert.equal(w.event,null);
 const other=groundGame(sites,777);assert.equal(c.eventActive(other),null);
 console.log('PASS room events: 8 types, shared effects, bounded duration, replacement, DayBreak protector/invulnerability to anomalies, hostile anomalies, temporary Wendigo cleanup, isolation');
}
