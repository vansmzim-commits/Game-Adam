const assert=require('node:assert/strict'),c=require('./survival-core'),{sites}=require('./cabins'),T=require('../three.js'),props=require('./props').create(T);
const w=c.game(sites,234),p=w.players.host,q=c.addPlayer(w,'friend'),near=who=>Object.assign(who,{x:w.cyborg.x,z:w.cyborg.z,level:w.cyborg.level}),gift=(who)=>c.action(w,who.id,'dialog','cyborg:battery',sites);
near(p);near(q);assert(!gift(p));assert(!p.cyborgBatteries);
for(let n=0;n<2;n++){p.bag.push({id:'a'+n,type:'small'});assert(gift(p));assert.equal(p.cyborgBatteries,n+1);assert(!p.bag.some(i=>i.type==='chip5'))}
q.bag.push({id:'b',type:'small'});assert(gift(q));assert.equal(q.cyborgBatteries,1);
const saved=JSON.parse(JSON.stringify(w)),s=saved.players.host;s.bag=[{id:'defib',type:'defib'},{id:'fuse',type:'fuse'}];s.hand={id:'third',type:'small'};assert(c.action(saved,'host','dialog','cyborg:battery',sites));assert.equal(s.cyborgBatteries,3);assert.equal(s.hand.type,'chip5');assert.equal(c.slots(s),4);assert(s.cyborgReward);
assert.equal(saved.players.friend.cyborgBatteries,1);assert(!saved.players.friend.cyborgReward);
s.selected=s.bag.length;assert(!c.action(saved,'host','use',null,sites));assert.equal(s.hand.type,'chip5');
assert(c.action(saved,'host','drop',null,sites));assert(saved.items.some(i=>i.type==='chip5'));s.hand={id:'fourth',type:'small'};assert(c.action(saved,'host','dialog','cyborg:battery',sites));assert.equal(s.cyborgBatteries,3);assert.equal(saved.items.filter(i=>i.type==='chip5').length,1);assert(!s.hand);
const g=props.model('chip5');assert(g.children.length>10);assert.equal(c.SLOT.chip5,1);assert.equal(c.LABEL.chip5,'TR-U#5');
console.log('PASS three batteries, co-op independent trust, save/load, full inventory, non-consumable reward, no repeat and visible 3D prop');
