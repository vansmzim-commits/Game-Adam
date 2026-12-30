const assert=require('node:assert/strict'), c=require('./survival-core.js');
const sites=[[0,0],[0,-110],[94,-86],[-135,-104],[173,126],[-128,155],[19,-221],[-440,280],[520,-390]];
let w=c.game(sites,123),p=w.players.host;const act=(key,arg)=>c.action(w,'host',key,arg,sites);
const at=(i)=>{p.x=i.x;p.z=i.z};const tower=()=>{p.x=p.z=0};const supply=(type)=>{const i=w.items.find(i=>i.type===type);at(i);assert(act('interact'));return i};
assert.equal(w.enemies.length,1);assert.equal(w.enemies[0].name,'Ratap');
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

w=c.game(sites,41);p=w.players.host;p.x=-60;p.z=-110;p.radio=true;c.tick(w,.1,sites);assert.equal(w.enemies[0].mode,'hunt');p.radio=false;p.moving=false;c.tick(w,.1,sites);assert.equal(w.enemies[0].mode,'investigate');console.log('PASS: one audio hunter and sound memory');

w=c.game(sites,123);p=w.players.host;const light=supply('lighter');assert.equal(light.fuel,300);assert(act('use'));assert.equal(c.litLighter(p).id,light.id);
p.x=500;p.z=500;c.tick(w,10,sites);assert.equal(c.litLighter(p).fuel,290);assert(act('use'));c.tick(w,10,sites);assert.equal(light.fuel,290);
assert(act('use'));light.fuel=.5;c.tick(w,1,sites);assert.equal(c.litLighter(p),null);assert.equal(light.fuel,0);assert(!act('use'));assert(act('drop'));assert.equal(w.items.find(i=>i.id===light.id).fuel,0);
w=c.game(sites,123);p=w.players.host;const monster=w.enemies[0];p.x=monster.x+200;p.z=monster.z;assert.equal(c.interference(w,p),0);p.x=monster.x+70;const mid=c.interference(w,p);p.x=monster.x+10;assert(c.interference(w,p)>mid);p.x=monster.x;assert.equal(c.interference(w,p),1);
supply('dynamite');p.x=0;p.z=0;p.yaw=0;monster.x=0;monster.z=-30;assert(act('use'));assert.equal(w.blasts.length,1);assert.equal(monster.fear,18);const d0=c.dist(monster,w.blasts[0]);c.tick(w,.5,sites);assert.equal(monster.mode,'flee');assert(c.dist(monster,w.blasts[0])>d0);p.x=monster.x;p.z=monster.z;const hp=p.health;c.tick(w,.2,sites);assert.equal(p.health,hp);for(let i=0;i<200;i++)c.tick(w,.1,sites);assert.equal(monster.fear,0);assert.notEqual(monster.mode,'flee');
console.log('PASS: randomized-static proximity curve, portable lighter toggle/depletion, blast fear priority and recovery');

assert.equal(c.warningStrength(400),0);assert(c.warningStrength(399)>0);assert(c.warningStrength(40)>c.warningStrength(300));w=c.game(sites,4);p=w.players.host;p.radio=false;p.x=w.enemies[0].x+95;p.z=w.enemies[0].z;assert.equal(c.screenStatic(w,p),0);p.x=w.enemies[0].x+20;assert(c.screenStatic(w,p)>.5);console.log("PASS radio-independent interference and 400 m warning range");
