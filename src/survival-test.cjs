const assert=require('node:assert/strict'), c=require('./survival-core.js');
const sites=[[0,0],[0,-110],[94,-86],[-135,-104],[173,126],[-128,155],[19,-221],[-440,280],[520,-390]];
let w=c.game(sites,123),p=w.players.host;const act=(key,arg)=>c.action(w,'host',key,arg,sites);
const at=(i)=>{p.x=i.x;p.z=i.z};const tower=()=>{p.x=p.z=0};const supply=(type)=>{const i=w.items.find(i=>i.type===type);at(i);assert(act('interact'));return i};
assert.equal(w.enemies.length,1);assert.equal(w.enemies[0].name,'Wendigo');
assert.equal(w.items.filter(i=>i.type==='fuse').length,3);
for(let t of ['fuse','fuse','fuse','cable','cable'])supply(t);
assert.equal(c.slots(p),4);assert.equal(p.hand.type,'cable');
act('select',p.bag.length);assert.equal(c.getItem(p).type,'cable');
tower();assert(act('install'));assert.equal(w.installed.fuse,3);assert.equal(w.installed.cable,2);
supply('cable');supply('large');tower();assert(act('install'));assert.equal(w.phase,'signal');
supply('decoy');tower();p.yaw=0;act('select',0);assert(act('use'));assert.equal(w.decoys.length,1);
w.enemies[0].x=0;w.enemies[0].z=-45;tower();for(let i=0;i<400&&w.phase==='signal';i++)c.tick(w,.1,sites);
assert.equal(w.phase,'evac');at(w.evac);assert(act('interact'));c.tick(w,.1,sites);assert.equal(w.phase,'won');
w=c.game(sites,32);p=w.players.host;supply('bandage');p.bleed=25;assert(act('use'));assert.equal(p.bleed,0);
supply('lighter');supply('wood');act('select',1);assert(act('use'));assert.equal(w.fire.length,1);
p.cold=80;at(w.fire[0]);c.tick(w,1,sites);assert(p.cold<80);
w=c.game(sites,32);p=w.players.host;let q=c.addPlayer(w,'friend');supply('defib');q.x=p.x;q.z=p.z;q.status='dead';assert(act('interact'));assert.equal(q.status,'alive');assert.equal(w.defibCharge,2);
q.status='down';q.shock=8;assert(act('interact'));assert.equal(q.status,'alive');
console.log('PASS: deterministic loot, inventory/hand, repair, signal + decoy, evacuation, bleeding, fire/warmth, co-op rescue');

w=c.game(sites,41);p=w.players.host;p.x=-60;p.z=-110;p.radio=true;c.tick(w,.1,sites);assert.equal(w.enemies[0].mode,'stalk');p.radio=false;p.moving=false;c.tick(w,.1,sites);assert.equal(w.enemies[0].mode,'investigate');console.log('PASS: one audio hunter and sound memory');

w=c.game(sites,123);p=w.players.host;const light=supply('lighter');assert.equal(light.fuel,300);assert(act('use'));assert.equal(c.litLighter(p).id,light.id);
p.x=500;p.z=500;c.tick(w,10,sites);assert.equal(c.litLighter(p).fuel,290);assert(act('use'));c.tick(w,10,sites);assert.equal(light.fuel,290);
assert(act('use'));light.fuel=.5;c.tick(w,1,sites);assert.equal(c.litLighter(p),null);assert.equal(light.fuel,0);assert(!act('use'));assert(act('drop'));assert.equal(w.items.find(i=>i.id===light.id).fuel,0);
w=c.game(sites,123);p=w.players.host;const monster=w.enemies[0];p.x=monster.x+200;p.z=monster.z;assert.equal(c.interference(w,p),.08);p.x=monster.x;assert.equal(c.interference(w,p),.08);assert.equal(c.screenStatic(w,p),0);
supply('dynamite');p.x=0;p.z=0;p.yaw=0;monster.x=0;monster.z=-30;assert(act('use'));assert.equal(w.blasts.length,1);assert.equal(monster.fear,18);const d0=c.dist(monster,w.blasts[0]);c.tick(w,.5,sites);assert.equal(monster.mode,'flee');assert(c.dist(monster,w.blasts[0])>d0);p.x=monster.x;p.z=monster.z;const hp=p.health;c.tick(w,.2,sites);assert.equal(p.health,hp);for(let i=0;i<200;i++)c.tick(w,.1,sites);assert.equal(monster.fear,0);assert.notEqual(monster.mode,'flee');
console.log('PASS: baseline radio static, portable lighter toggle/depletion, blast fear priority and recovery');

assert.equal(c.warningStrength(180),0);assert(c.warningStrength(179)>0);assert(c.warningStrength(40)>c.warningStrength(150));
const scenario=()=>{let w=c.game(sites,123),p=w.players.host,e=w.enemies[0];e.x=50;e.z=-50;p.x=50;p.z=-11;p.yaw=0;return {w,p,e}};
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
