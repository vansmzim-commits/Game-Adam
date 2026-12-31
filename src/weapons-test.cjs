const assert=require('node:assert/strict'),c=require('./survival-core'),C=require('./cabins'),sites=C.sites;
const W=c.WEAPON;let w,p,e,gun;
function setup(){w=c.game(sites,42);p=w.players.host;w.beasts=[];e=w.enemies[0];Object.assign(p,{x:300,z:300,level:0,yaw:0,pitch:0});Object.assign(e,{x:300,z:290,angle:0});gun={id:'testgun',type:'revolver',rounds:6};p.bag=[gun];p.selected=0;return w}
const act=k=>c.action(w,'host',k,null,sites);
function aim(zone){const v=c.volumes('wendigo',e).find(a=>a[0]===zone),dx=e.x+v[1]-p.x,dz=e.z+v[3]-p.z;p.yaw=Math.atan2(-dx,-dz);p.pitch=Math.atan2(v[2]-(p.level+1.7),Math.hypot(dx,dz));}
for(const z of ['head','body','leg','arm']){setup();aim(z);assert(act('fire'));assert.equal(w.weaponShots.at(-1).hit,z,z+' precise hit');assert.equal(e.hp,W.maxHP.wendigo-W.damage[z]);assert.equal(gun.rounds,5);assert(!act('fire'),'cooldown blocks repeat');if(z==='leg')assert.equal(c.speedFactor(e),.8);if(z==='arm')assert.equal(c.attackFactor(e),.8);}
setup();e.hp=18;aim('body');assert(act('fire'));assert.equal(w.enemies.length,0);assert(w.weaponShots.at(-1).dead);
setup();p.yaw=Math.PI;assert(act('fire'));assert.equal(e.hp,undefined);assert.equal(gun.rounds,5);
setup();gun.rounds=0;assert(!act('fire'));p.bag.push({id:'rounds',type:'ammo',rounds:3});assert(act('reload'));assert(!act('fire'),'fire cancels reload safely');assert.equal(gun.rounds,0);assert(act('reload'));for(let n=0;n<30;n++)c.tick(w,.1,sites);assert.equal(gun.rounds,3);assert.equal(c.ammoCount(p),0);assert.equal(p.reloadId,null);
setup();const site=sites.find(s=>s.type==='armory');const loot=w.items.filter(i=>['revolver','ammo'].includes(i.type));assert.equal(loot.length,6);for(const i of loot){const r=C.roomAt(i.x,i.z,i.level);assert.equal(r.site,site);assert(!r.yard)}assert.equal(new Set(loot.map(i=>i.id)).size,6);c.ensureWeapons(w);assert.equal(w.items.filter(i=>['revolver','ammo'].includes(i.type)).length,6);
setup();const s=sites.find(s=>s.type==='basic');const [px,pz]=C.toWorld(s,0,7),[ex,ez]=C.toWorld(s,0,0);Object.assign(p,{x:px,z:pz,yaw:Math.atan2(px-ex,pz-ez),pitch:0});Object.assign(e,{x:ex,z:ez});assert(act('fire'));assert.equal(e.hp,undefined,'closed cabin blocks shot');
setup();c.admin(w,'host','eventStart',{type:'daybreak',duration:120});aim('body');assert(act('fire'));assert.equal(e.hp,undefined,'DayBreak protector immune');
setup();c.admin(w,'host','eventStart',{type:'blackout',duration:120});w.eventCreatures=[{id:'malo-'+w.event.id,kind:'malo',x:e.x,z:e.z,angle:0,hp:1,mode:'hunt'}];w.enemies=[];p.pitch=0;assert(act('fire'));assert(w.event.defeated['malo-'+w.event.id]);c.tick(w,.1,sites);assert(!w.eventCreatures.some(a=>a.kind==='malo'),'defeated MalO does not respawn');
setup();p.blue='host';w.blue={host:{beast:null,doors:{}}};aim('body');assert(act('fire'));assert.equal(e.hp,undefined,'cannot shoot across dimensions');
console.log('PASS: weapon loot, four hit zones, HP, limb debuffs, cooldown, reload, wall cover, DayBreak protection, event death and dimensional isolation');
setup();Object.assign(e,{x:p.x,z:p.z-10,callTimer:999,prowl:999,interest:10});p.heat=100;let copy=JSON.parse(JSON.stringify(w));copy.enemies[0].legHits=2;c.tick(w,.05,sites);c.tick(copy,.05,sites);assert(Math.abs(copy.enemies[0].speed-w.enemies[0].speed*.6)<1e-6,'wounded legs slow motion');
setup();Object.assign(e,{x:p.x,z:p.z-1,callTimer:999,prowl:999,interest:10,armHits:2});p.heat=100;c.tick(w,.05,sites);assert.equal(p.health,82,'wounded arms reduce damage in AI attack');
console.log('PASS: actual monster movement and attack incorporate injury modifiers');
