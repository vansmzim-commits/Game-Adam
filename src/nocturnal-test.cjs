const assert=require('node:assert/strict'),c=require('./survival-core'),m=require('./mine'),cabins=require('./cabins'),T=require('../three');
const sites=cabins.sites,w=c.game(sites,234),p=w.players.host,q=c.addPlayer(w,'q');
let get=n=>w.items.filter(i=>i.type===m.type(n));
for(const n of [1,2,4])assert.equal(get(n).length,1);
assert.equal(cabins.roomAt(get(1)[0].x,get(1)[0].z,get(1)[0].level).site.type,'armory');
assert.equal(cabins.roomAt(get(2)[0].x,get(2)[0].z,get(2)[0].level).site.type,'supply');
assert.equal(get(4)[0].x,m.skull.x);
assert(!m.blocked(m.X,m.Z+2));assert(!m.blocked(m.X,m.Z-15));assert(!m.blocked(m.X+5,m.Z-18));assert(m.blocked(m.X-4.8,m.Z-10));assert(m.blocked(m.machine.x,m.machine.z));assert(!m.blocked(m.skull.x,m.skull.z));
const a=(key,arg,id='host')=>c.action(w,id,key,arg,sites);
const killWithBlast=()=>{Object.assign(p,{x:500,z:500,yaw:0,level:0,bag:[{id:'dyn',type:'dynamite'}],hand:null,selected:0});w.beasts=[{id:'testSheriff',type:'sheriff',x:500,z:478,mode:'patrol'}];assert(a('use'));assert(!w.beasts.length)};
killWithBlast();assert.equal(get(3).length,1);killWithBlast();assert.equal(get(3).length,1);
for(let who of [p,q]){Object.assign(who,{x:w.cyborg.x,z:w.cyborg.z,level:w.cyborg.level,bag:[],hand:null});for(let j=0;j<3;j++){who.bag.push({id:who.id+j,type:'small'});assert(a('dialog','cyborg:battery',who.id))}}
assert.equal(p.bag.filter(i=>i.type==='chip5').length,1);assert(!q.bag.some(i=>i.type==='chip5'));
Object.assign(p,{x:m.machine.x,z:m.machine.z+2.2,level:0,bag:[{id:'c1',type:'chip1'},{id:'c2',type:'chip2'},{id:'c3',type:'chip3'},{id:'c4',type:'chip4'}],hand:{id:'c5',type:'chip5'}});
assert(a('install'));assert.equal(Object.keys(w.nocturnal.installed).length,5);assert.equal(p.bag.length,0);assert.equal(p.hand,null);assert.equal(w.phase,'search');assert(!a('install'));
const saved=JSON.parse(JSON.stringify(w));c.ensureNocturnal(saved);assert.equal(Object.keys(saved.nocturnal.installed).length,5);assert(!c.sheriffChip(saved,{x:1,z:2}));
const fresh=c.game(sites,99);assert(!fresh.nocturnal.sheriffDropped);assert(!fresh.nocturnal.reward5);
const legacy=c.game(sites,55);delete legacy.nocturnal;legacy.items=legacy.items.filter(i=>!i.type.startsWith('chip'));legacy.players.host.bag=[{id:'old',type:'trv26'}];c.ensureNocturnal(legacy);assert.equal(legacy.players.host.bag[0].type,'chip5');assert(legacy.nocturnal.reward5);
for(let n=1;n<=5;n++){const g=require('./props').create(T).model('chip'+n);assert(g.children.length>40)}
console.log('PASS Nocturnal: cabin locations, skull, traversable tunnel, barriers, unique sheriff kill loot, co-op reward, installation, round reset, migration, 3D chips');
