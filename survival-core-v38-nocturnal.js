// Stateful survival rules, independent of the renderer/network. Original creatures.
(function(root){
const cabins=root.TaigaCabins||require('./cabins.js'),beasts=root.TaigaBeasts||require('./scp-beasts.js');
const blueWorld=root.TaigaBlue||require('./blue-world.js');
const rescue=root.TaigaRescue||require('./rescue.js');
const mine=root.TaigaMine||require('./mine.js');
const SLOT={fuse:1,cable:1,large:1,small:1,bandage:1,medkit:2,defib:3,lighter:1,wood:1,charcoal:1,uv:1,decoy:1,dynamite:1,key860:1,taco3943:1,chocolate643:1,revolver:1,ammo:1,trv26:1,chip1:1,chip2:1,chip3:1,chip4:1,chip5:1};
const LABEL={fuse:'Sekring',cable:'Kabel',large:'Baterai besar',small:'Baterai kecil',bandage:'Perban',medkit:'Medkit',defib:'Defibrillator',lighter:'Korek',wood:'Kayu kering',charcoal:'Kayu bekas',uv:'Senter UV',decoy:'Pemikat audio',dynamite:'Dynamite',key860:'Kunci biru',taco3943:'SCP-3943 · Taco',chocolate643:'SCP-643 · Coklat',revolver:'Revolver CALIBER',ammo:'Amunisi CALIBER',trv26:'TR-U#5',chip1:'TR-U#1',chip2:'TR-U#2',chip3:'TR-U#3',chip4:'TR-U#4',chip5:'TR-U#5'};
const RADIO_SITE={x:-8,z:8};
const GENERATOR={x:-10.55,z:5.85},CRATE={x:-13.25,z:5.85},CUT_DURATION=6.6,CRATE_STOCK=16;
const activating=w=>!!w.activation&&w.activation.time<CUT_DURATION;
const repaired=w=>Object.keys(NEED).every(k=>w.installed?.[k]===NEED[k]);
const powered=w=>repaired(w)&&(!w.activation||w.activation.time>=1.25);
const crateOpen=w=>powered(w); // physically present even while locked
const crateNear=p=>!p.blue&&!p.flying&&(p.level||0)<.8&&dist(p,CRATE)<2.5;
function reinforce(w){
 // Reuse the round's existing monsters, rather than create duplicate characters.
 const normal=Object.values(w.players).filter(p=>p.status==='alive'&&!p.blue);
 const group=(w.beasts||[]).filter(e=>['bigfoot','sheriff'].includes(e.type)).sort((a,b)=>dist(a,RADIO_SITE)-dist(b,RADIO_SITE));
 const chosen=[group.find(e=>e.type==='bigfoot'),group.find(e=>e.type==='sheriff')].filter(Boolean);
 const stage=(e,i)=>{if(!e||dist(e,RADIO_SITE)<110)return;for(let j=0;j<16;j++){const a=(i*2.1+j*.71),r=66+11*i+4*(j%3),q={x:RADIO_SITE.x+Math.cos(a)*r,z:RADIO_SITE.z+Math.sin(a)*r};if(normal.some(p=>dist(p,q)<35)||cabins.blocked(q.x,q.z,.85,w.doors,0))continue;Object.assign(e,q,{homeX:q.x,homeZ:q.z,mode:'patrol',victim:null,fear:0,aim:0,charge:0,warn:0});break}};
 stage(w.enemies[0],0);chosen.forEach((e,i)=>{e.defend=true;stage(e,i+1)});
}
function beginDefense(w){w.phase='signal';w.signal=0;w.activation={time:0,title:0};w.defenseStock=CRATE_STOCK;reinforce(w)}
function takeCrate(w,p){if(!crateOpen(w)){note(p,'Peti terkunci. Hidupkan generator.');return false}if(!(w.defenseStock>0)){note(p,'Peti persediaan kosong.');return false}const i={id:'reserve'+w.nextId++,type:'dynamite'};if(slots(p)<4)p.bag.push(i);else if(!p.hand)p.hand=i;else{note(p,'Inventori penuh.');return false}w.defenseStock--;note(p,'Dynamite diambil · sisa '+w.defenseStock);return true}

const NEED={fuse:3,cable:3,large:1},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Wendigo territory: after a quiet start it keeps moving its patrol to a ring around a player, never straight onto one.
const PROWL={grace:60,every:12,rest:45,near:50,far:100,speed:9};
// Dynamite: lethal close to the blast, frightening further out.
const BLAST={throw:22,kill:10,scare:150};
// Body heat: it thaws the cold bar (points per second at full heat) and carries a player's trail further.
const HEAT={thaw:2.5,sense:155,reach:100};
function senseRange(p){return HEAT.sense+HEAT.reach*clamp(p.heat/100,0,1)}
function rng(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
// Function declarations below are hoisted, so the other world can share the same rules.
const blue=blueWorld.create({cabins,dist,clamp,rng,note,inBeam,litLighter,blast:BLAST});
// Fictional combat balance; all damage is resolved by the simulation host.
const WEAPON={capacity:6,interval:.65,reload:.85,range:65,damage:{head:36,body:18,leg:14,arm:14},maxHP:{wendigo:180,malo:140,bigfoot:165,sheriff:95,mimic:100,headlights:110,shadow:85,sleeper:80,melting:85,scp939:150,twoface:120,guardian:160}};
const zoneName={head:'kepala',body:'badan',leg:'kaki',arm:'tangan'};
const speedFactor=e=>Math.max(.4,1-(e.legHits||0)*.2),attackFactor=e=>Math.max(.4,1-(e.armHits||0)*.2);
let weaponGround=()=>0,rescueGround=null,weaponObstacle=()=>false;
function setRescueTerrain(ground){rescueGround=ground;}
function setWeaponTerrain(ground,obstacle=()=>false){weaponGround=ground;weaponObstacle=obstacle;}
function chipLoot(w,n,at){const i={id:'chip'+w.nextId++,type:mine.type(n),...at};(soloTrap(w)?w.soloDay.saved.items:w.items).push(i);return i}
function ensureNocturnal(w){
 if(w.nocturnal)return w.nocturnal;
 const all=[...w.items,...Object.values(w.players).flatMap(p=>[...p.bag,p.hand].filter(Boolean)),...(w.soloDay?.saved?.items||[])];
 for(const i of all)if(i.type==='trv26')i.type='chip5';
 const state=w.nocturnal={installed:{},sheriffDropped:all.some(i=>i.type==='chip3'),reward5:all.some(i=>i.type==='chip5')||Object.values(w.players).some(p=>p.cyborgReward)};
 for(const [n,t] of [[1,'armory'],[2,'supply']]){const site=cabins.sites.find(s=>s.type===t);if(site&&!all.some(i=>i.type===mine.type(n))){const [x,z]=cabins.toWorld(site,0,-1.7);chipLoot(w,n,{x,z,level:site.def.floor||0})}}
 if(!all.some(i=>i.type==='chip4'))chipLoot(w,4,{...mine.skull,level:0});
 return state;
}
function sheriffChip(w,e){const state=ensureNocturnal(w);if(state.sheriffDropped||soloTrap(w))return false;state.sheriffDropped=true;chipLoot(w,3,{x:e.x,z:e.z,level:e.level||0});return true}
function mineInstall(w,p){const state=ensureNocturnal(w);if(!mine.near(p,mine.machine,3.6)||soloTrap(w))return false;let count=0;
 for(const i of [...p.bag,p.hand].filter(Boolean)){const n=i.type==='trv26'?5:Number(i.type.startsWith('chip')?i.type.slice(4):0);if(n>=1&&n<=5&&!state.installed[n]){state.installed[n]=true;remove(p,i);count++}}
 const total=Object.keys(state.installed).length;note(p,total===5?'GFR1132 · 5/5 HardDisk installed. Awaiting authorization.':count?'GFR1132 · '+total+'/5 HardDisk installed.':'GFR1132 · '+total+'/5 · Dekati mesin dengan chip.');
 return !!count;
}
function ensureWeapons(w){
 if(w.weaponLoot===1)return;
 const s=cabins.sites.find(s=>s.type==='armory');if(!s)return;
 // Separate shelf positions, not part of the ordinary loot allocation or key position.
 const points=[[-3.96,1.32,-1.4],[-3.96,1.32,0],[-3.96,1.32,1.4],[3.96,1.32,-1.4],[3.96,1.32,0],[3.96,1.32,1.4]];
 const loot=soloTrap(w)?w.soloDay.saved.items:w.items;
 for(let n=0;n<points.length;n++){const [a,level,b]=points[n],[x,z]=cabins.toWorld(s,a,b),type=n<3?'revolver':'ammo';loot.push({id:'i'+w.nextId++,type,x,z,level,...(type==='revolver'?{rounds:6}:{rounds:18})});}
 w.weaponLoot=1;
}
const ammoItems=p=>[...p.bag,p.hand].filter(i=>i?.type==='ammo'&&i.rounds>0);
const ammoCount=p=>ammoItems(p).reduce((n,i)=>n+i.rounds,0);
function cancelReload(p){p.reloadId=null;p.reloadLeft=0}
function beginReload(p){
 const i=getItem(p);if(i?.type!=='revolver')return false;
 if(p.reloadId===i.id){cancelReload(p);note(p,'Reload dibatalkan.');return true}
 if((i.rounds??0)>=WEAPON.capacity||!ammoCount(p)){note(p,(i.rounds??0)>=WEAPON.capacity?'Revolver sudah penuh.':'Tidak ada amunisi cadangan.');return false}
 p.reloadId=i.id;p.reloadLeft=WEAPON.reload;note(p,'Mengisi revolver satu per satu…');return true;
}
function weaponTick(p,dt){
 p.fireCooldown=Math.max(0,(p.fireCooldown||0)-dt);p.gunNoise=Math.max(0,(p.gunNoise||0)-dt);
 if(!p.reloadId)return;
 const i=getItem(p);if(p.status!=='alive'||p.hidden||i?.id!==p.reloadId||i.type!=='revolver'){cancelReload(p);return;}
 p.reloadLeft-=dt;
 while(p.reloadLeft<=0){const a=ammoItems(p)[0];if(!a||i.rounds>=WEAPON.capacity){cancelReload(p);break}
  i.rounds=(i.rounds||0)+1;a.rounds--;if(!a.rounds)remove(p,a);
  // Removing an earlier inventory slot must not switch the equipped weapon.
  p.selected=p.bag.findIndex(x=>x.id===i.id);if(p.selected<0)p.selected=p.bag.length;
  if(i.rounds>=WEAPON.capacity||!ammoCount(p)){cancelReload(p);note(p,'Reload selesai · '+i.rounds+'/6');break}
  p.reloadLeft+=WEAPON.reload;
 }
}
function weaponTargets(w,p){
 if(p.blue){const r=blue.realm(w,p);return r?.beast?[{e:r.beast,kind:'guardian',kill:()=>{r.beast=null;r.slain=true}}]:[]}
 const ev=eventActive(w),out=[];
 const add=(key,kind,allowed)=>{for(const e of w[key]||[])if(allowed(e))out.push({e,kind:kind(e),kill:()=>{w[key]=w[key].filter(a=>a!==e);if(key==='beasts'&&e.type==='sheriff')sheriffChip(w,e);if(key==='eventCreatures'&&ev){(ev.defeated??={})[e.id]=true}}})};
 add('enemies',()=> 'wendigo',()=>ev?.type!=='daybreak');
 add('beasts',e=>e.type,e=>ev?.type!=='daybreak'&&e.mode!=='hidden'&&e.type!=='sleeper');
 add('eventCreatures',e=>e.kind,e=>!(ev?.type==='daybreak'&&e.kind==='malo'));
 add('anomalies',e=>e.kind,()=>ev?.type==='daybreak');
 return out;
}
// Oriented hit volumes follow the species silhouette, not a player-supplied hit claim.
function volumes(kind,e){
 if(kind==='guardian'||kind==='scp939'){
  const k=kind==='scp939'?1.35:1,vs=[['head',0,1.42*k,-1.36*k,.33*k,.32*k,.48*k],['body',0,1.28*k,0,.48*k,.46*k,1.13*k]];
  for(const s of [-1,1])for(const z of [-.65,.65])vs.push([z<0?'arm':'leg',s*.3*k,.60*k,z*k,.19*k,.66*k,.22*k]);return vs;
 }
 const H={wendigo:2.6,malo:2.4,bigfoot:2.7,sheriff:1.9,mimic:1.8,headlights:3.04,shadow:2.5,sleeper:2.4,melting:1.95,twoface:2.55}[kind]||2;
 const k=H/2,w=kind==='bigfoot'?.38:kind==='wendigo'?.31:.25,sit=kind==='headlights'&&e.mode==='sit',lift=kind==='shadow'?.25:0;
 const vs=[['head',0,(sit?.66:.88)*H+lift,-.09*k,.19*k,.19*k,.23*k],['body',0,(sit?.46:.62)*H+lift,0,w*k,.28*H,.25*k]];
 for(const s of [-1,1]){vs.push(['arm',s*(w+.14)*k,(sit?.43:.56)*H+lift,0,.12*k,.24*H,.16*k]);vs.push(['leg',s*.16*k,(sit?.20:.25)*H+lift,sit?-.35*k:0,.13*k,.25*H,.16*k]);}
 return vs;
}
function rayVolume(o,d,v){
 const [_,x,y,z,a,b,c]=v,px=(o[0]-x)/a,py=(o[1]-y)/b,pz=(o[2]-z)/c,dx=d[0]/a,dy=d[1]/b,dz=d[2]/c;
 const A=dx*dx+dy*dy+dz*dz,B=px*dx+py*dy+pz*dz,C=px*px+py*py+pz*pz-1,D=B*B-A*C;
 if(D<0)return Infinity;const t=(-B-Math.sqrt(D))/A,u=(-B+Math.sqrt(D))/A;return t>=0?t:u>=0?u:Infinity;
}
function fireWeapon(w,p){
 const i=getItem(p);if(i?.type!=='revolver'||p.hidden||p.flying)return false;
 if(p.reloadId){cancelReload(p);note(p,'Reload dibatalkan.');return false}
 if(p.fireCooldown>0)return false;
 if(!(i.rounds>0)){note(p,'Peluru habis · J reload');return false}
 i.rounds--;p.fireCooldown=WEAPON.interval;p.gunNoise=5;p.hidden=false;
 const yaw=p.yaw||0,pitch=p.pitch||0,dir=[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],o=[p.x,weaponGround(p.x,p.z)+(p.level||0)+1.7,p.z],doors=blue.doors(w,p);
 let end=WEAPON.range,hit=null;
 for(const t of weaponTargets(w,p)){const e=t.e;if(dist(e,p)>WEAPON.range+4)continue;const a=e.angle||0,c=Math.cos(a),s=Math.sin(a),dx=o[0]-e.x,dz=o[2]-e.z;
  const floor=weaponGround(e.x,e.z)+(e.level??cabins.floorAt(e.x,e.z,weaponGround)),local=[dx*c-dz*s,o[1]-floor,dx*s+dz*c],ld=[dir[0]*c-dir[2]*s,dir[1],dir[0]*s+dir[2]*c];
  for(const v of volumes(t.kind,e)){const r=rayVolume(local,ld,v);if(r<end){end=r;hit={...t,zone:v[0]}}}
 }
 // Cover checks are host-side. Sample along the ray and check crossed wall segments.
 for(let t=.24;t<end;t+=.16){const x=o[0]+dir[0]*t,y=o[1]+dir[1]*t,z=o[2]+dir[2]*t,level=y-weaponGround(x,z);
  if(level<.03||cabins.blocked(x,z,.025,doors,level,false)||weaponObstacle(x,y,z)){end=t;hit=null;break}
 }
 const shot={id:'wp'+w.nextId++,x:o[0],y:o[1],z:o[2],tx:o[0]+dir[0]*end,ty:o[1]+dir[1]*end,tz:o[2]+dir[2]*end,life:.65,by:p.id,blue:p.blue||null};
 (w.weaponShots??=[]).push(shot);p.lastShot=shot.id;
 if(hit){const {e,kind,zone}=hit,maxHP=WEAPON.maxHP[kind]||100;e.hp=Math.max(0,(e.hp??maxHP)-WEAPON.damage[zone]);if(zone==='leg')e.legHits=(e.legHits||0)+1;if(zone==='arm')e.armHits=(e.armHits||0)+1;
  p.lastHit=shot.id;shot.hit=zone;shot.dead=e.hp===0;if(!e.hp){hit.kill();note(p,'Monster dikalahkan · '+zoneName[zone]);}else note(p,'Kena '+zoneName[zone]+' · '+WEAPON.damage[zone]+' damage'+(zone==='leg'?' · monster melambat':zone==='arm'?' · serangan melemah':''));
 }else note(p,'Tembakan meleset atau terhalang.');
 return true;
}

function person(id){return {id,...rescue.WATCH_SPAWN,pitch:0,flashlight:false,health:100,cold:0,heat:0,bleed:0,injury:false,shock:0,status:'alive',bag:[],hand:null,selected:0,radio:false,radioTime:0,lighterId:null,uv:false,uvPower:100,hidden:false,run:false,moving:false,downTime:0,notice:'Cari tujuh komponen radio.',trust:0,cyborgTrust:0,cyborgSeen:{},cyborgBatteries:0,cyborgReward:false,radioJam:0,blue:null,atPortal:false};}
function wendigo(){return {id:0,name:'Wendigo',x:-105,z:-138,homeX:-105,homeZ:-138,angle:0,mode:'patrol',cooldown:0,interest:0,fear:0,fearX:0,fearZ:0,lastX:-105,lastZ:-138,callTimer:3,callLeft:0,ambushLeft:0,callId:0,attack:0,speed:0,prowl:PROWL.grace}}
function game(sites,seed=Date.now()>>>0){
 const r=rng(seed),world={seed,players:{host:person('host')},items:[],installed:{fuse:0,cable:0,large:0},phase:'search',signal:0,activation:null,defenseStock:CRATE_STOCK,evacTime:120,elapsed:0,fire:[],decoys:[],blasts:[],enemies:[],medCharges:6,defibCharge:3,doors:{},evac:{...rescue.PAD},evacArrival:0,checkpoint:null,grave:null,events:[],nextId:0};
 const cabinSites=sites.slice(1).filter(s=>s.type!=='false'),pack=['fuse','fuse','fuse','cable','cable','cable','large'];
 for(let i=cabinSites.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[cabinSites[i],cabinSites[j]]=[cabinSites[j],cabinSites[i]];}
 arrange(world);
 const free=new Map(sites.map(s=>[s,cabins.spots(s)]));
 // Every item starts on a floor, table, bed or shelf inside a cabin.
 function spawn(type,site){const spot=free.get(site).shift(),item={id:'i'+world.nextId++,type,...spot,...(type==='lighter'?{fuel:300}:{})};world.items.push(item);return item}
 pack.forEach((type,i)=>{spawn(type,cabinSites[i%Math.min(cabinSites.length,7)])});
 for(let site of cabinSites)for(let type of ['bandage','wood','small','decoy','lighter','uv','charcoal','dynamite'])spawn(type,site);
 for(let type of ['medkit','defib','large','decoy','lighter','wood','uv','dynamite'])spawn(type,sites[0]);
 world.enemies.push(wendigo());
 beasts.spawn(world);ensureCyborg(world);blue.ensureKey(world);ensureSpecialLoot(world);ensureWeapons(world);ensureNocturnal(world);world.hazards=[{x:-12,z:15,big:false},{x:12,z:-20,big:true}];return world;
}
function slots(p){return p.bag.reduce((n,i)=>n+(SLOT[i.type]||1),0)}
function getItem(p){return p.bag[p.selected]||p.hand}
function note(p,msg){p.notice=msg;p.noticeAt=Date.now();}
function drop(w,p,all=false){const items=all?[...p.bag,...(p.hand?[p.hand]:[])]:[getItem(p)].filter(Boolean);items.forEach((i,n)=>{const a=n*2.4;w.items.push({...i,...(all?beside(w,p,Math.cos(a)*.7,Math.sin(a)*.7):beside(w,p,.5))});remove(p,i)});return items.length}
// Solo only: leave everything carried where the player stands and wake up at the tower.
function abandon(w,p){
 const spot={x:p.x,z:p.z},left=drop(w,p,true);blue.leave(w,p);if(left)w.grave=spot;
 Object.assign(p,{...rescue.WATCH_SPAWN,hidden:false,radio:false,uv:false,lighterId:null,returnAsk:0});
 return left?left+' barang tertinggal di X '+Math.round(spot.x)+' Z '+Math.round(spot.z)+' (tanda ✕ di peta).':'';
}
// Put something next to a player without pushing it through a wall.
function beside(w,p,off,offZ=off){const tag={blue:p.blue||undefined};if(p.flying)return {x:p.x,z:p.z,level:0,...tag};const level=p.level||0,q={x:p.x+off,z:p.z+offZ};return cabins.separated(p.x,p.z,q.x,q.z,blue.doors(w,p),level)||level>0?{x:p.x,z:p.z,level,...tag}:{...q,level,...tag}}
function remove(p,i){if(i.type==='uv')p.uv=false;if(p.lighterId===i.id)p.lighterId=null;if(p.hand?.id===i.id)p.hand=null;else p.bag=p.bag.filter(x=>x.id!==i.id);p.selected=clamp(p.selected,0,Math.max(0,p.bag.length-(p.hand?0:1)));}
function litLighter(p){return p.lighterId&&[...p.bag,p.hand].find(i=>i&&i.id===p.lighterId&&i.type==='lighter'&&(i.fuel??300)>0)}
// Whatever hunts this player in the world they are in.
function threats(w,p){return p.blue?[blue.realm(w,p)?.beast].filter(Boolean):w.enemies}
function proximity(w,p){return Math.min(Infinity,...threats(w,p).map(e=>dist(e,p)))}
function eventFor(w,p){return p.blue?null:eventActive(w)}
function screenStatic(w,p){return eventFor(w,p)?.type==="radio"&&p.radio?.35:0}
function warningStrength(distance){return clamp(1-distance/180,0,1)**1.15}
function interference(w,p){const e=eventFor(w,p);return e?.type==="radio"?.58+.13*e.intensity:.08}
function inBeam(p,e,range,threshold){
 const x=e.x-p.x,z=e.z-p.z,y=1.9-(1.7+(p.level||0)),d=Math.hypot(x,y,z),pitch=p.pitch||0;
 if(d>range)return false;if(d<1)return true;
 return (-Math.sin(p.yaw)*Math.cos(pitch)*x+Math.sin(pitch)*y-Math.cos(p.yaw)*Math.cos(pitch)*z)/d>=threshold;
}
function nearTower(p){return !p.blue&&dist(p,{x:0,z:0})<13}
// Hiding works inside any intact cabin; the ruined cabin and the open supply yard give no cover.
function nearCover(p){return cabins.sheltered(p.x,p.z,p.level||0)}
function apart(w,a,b,level=0){return (!a.blue&&!b.blue&&(mine.weight(a.x,a.z)>0||mine.weight(b.x,b.z)>0)&&mine.separated(a,b))||cabins.separated(a.x,a.z,b.x,b.z,blue.doors(w,a),level)}
// What E acts on: the item or door that is closest and best aligned with the view.
function reach(w,p){
 const level=p.level||0;let best=null;
 const facing=(x,z)=>{const d=Math.hypot(x-p.x,z-p.z);return d<.3?1:(-Math.sin(p.yaw)*(x-p.x)-Math.cos(p.yaw)*(z-p.z))/d};
 for(const item of w.items){const d=dist(p,item);if(!blue.same(item,p)||d>=4||Math.abs((item.level||0)-level)>=2||apart(w,p,item,level))continue;const score=d*(1.6-facing(item.x,item.z));if(!best||score<best.score)best={item,score}}
 for(const door of cabins.doors){if(Math.abs(door.x-p.x)>6||Math.abs(door.z-p.z)>6||Math.abs(door.level-level)>=2)continue;const d=cabins.doorDistance(door,p),f=facing(door.x,door.z);if(d>=2.6||f<.2)continue;const score=Math.max(.3,d)*(1.6-f);if(!best||score<best.score)best={door,open:!!blue.doors(w,p)[door.id],score}}
 return best;
}
function useDoor(w,p,door){
 const state=blue.doors(w,p);if(!state[door.id]&&portalDoor(w,p,door))return true;if(!state[door.id]){state[door.id]=1;note(p,door.kind==='gate'?'Gerbang dibuka.':'Pintu dibuka.');return true}
 const bodies=[...Object.values(w.players).filter(a=>blue.same(a,p)&&a.status!=='escaped'&&Math.abs((a.level||0)-door.level)<2),...(door.level?[]:threats(w,p))];
 if(bodies.some(a=>cabins.doorDistance(door,a)<.45)){note(p,'Pintu terhalang.');return false}
 delete state[door.id];note(p,door.kind==='gate'?'Gerbang ditutup.':'Pintu ditutup.');return true;
}
function addPlayer(w,id){w.players[id]=person(id);return w.players[id]}
// Preserve old saves and keep the new NPC relationship individual in co-op.
function ensureCyborg(w){
 const site=cabins.sites.filter(s=>s.type==='lake').sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]))[0];
 if(w.cyborg?.locationVersion===3&&w.cyborg.siteId===site.id)return w.cyborg;
 const [x,z]=cabins.toWorld(site,0,-1.3);
 return w.cyborg={x,z,siteId:site.id,level:site.def.floor,locationVersion:3};
}
function cyborgMood(p){return (p.cyborgTrust||0)>=2?'friendly':(p.cyborgTrust||0)<=-2?'hostile':'neutral'}
function cyborgNear(w,p){const c=ensureCyborg(w),room=cabins.roomAt(p.x,p.z,p.level||0);return !p.blue&&p.status==='alive'&&Math.abs((p.level||0)-c.level)<1.2&&room.site?.id===c.siteId&&!room.yard&&dist(p,c)<5&&!apart(w,p,c,p.level||0)}
function cyborgHint(w,p){const i=w.items.filter(i=>NEED[i.type]&&w.installed[i.type]<NEED[i.type]).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(!i)return 'Semua komponen yang terdeteksi sudah diambil atau dipasang.';return LABEL[i.type]+' terdeteksi · '+Math.round(dist(p,i))+' m · X '+Math.round(i.x)+' Z '+Math.round(i.z)+'.'}
function cyborgDialog(w,p,choice){
 if(!cyborgNear(w,p)||!['kind','battery','hint','rude','threat'].includes(choice))return false;
 p.cyborgSeen=p.cyborgSeen||{};let delta=0,msg='';
 if(choice==='kind'){delta=p.cyborgSeen.kind?0:1;p.cyborgSeen.kind=true;msg='[191] Terima kasih sudah bersikap sabar.'}
 if(choice==='battery'){
  const battery=p.bag.find(i=>i.type==='small')||(p.hand?.type==='small'?p.hand:null);if(!battery){note(p,'[191] Tidak ada baterai kecil di inventori.');return false}
  remove(p,battery);delta=2;
  p.cyborgBatteries=Math.min(3,Math.max(0,Number(p.cyborgBatteries)||0)+1);
  if(p.cyborgBatteries===3&&!p.cyborgReward&&!ensureNocturnal(w).reward5){
   const item={id:'trv'+w.nextId++,type:'chip5'};
   if(slots(p)<4)p.bag.push(item);else if(!p.hand)p.hand=item;else w.items.push({...item,x:p.x,z:p.z,level:p.level||0});
   p.cyborgReward=true;w.nocturnal.reward5=true;msg='[191] Tiga baterai diterima. Ini untukmu. TR-U#5 diperoleh!';
  }else msg='[191] Daya diterima. Terima kasih.'+(p.cyborgReward?'':w.nocturnal.reward5?' TR-U#5 sudah diberikan.':' ('+p.cyborgBatteries+'/3)');
 }
 if(choice==='rude'){delta=-1;msg='[191] Aku tidak menyukai perlakuan itu.'}
 if(choice==='threat'){delta=-2;msg='[191] Ancaman terdeteksi. Jangan mendekat.'}
 p.cyborgTrust=clamp((p.cyborgTrust||0)+delta,-3,3);
 const mood=cyborgMood(p);
 if(choice==='hint'){msg=mood==='friendly'?'[191] '+cyborgHint(w,p):mood==='hostile'?'[191] Akses ditolak.':'[191] Aku belum mempercayaimu.'}
 if(mood==='hostile'&&delta<0){p.radio=false;p.radioJam=10;msg+=' Radio terganggu selama 10 detik.'}
 if(mood==='friendly'&&choice!=='hint')msg+=' Aku dapat membantu mencari komponen.';
 note(p,msg);return true;
}
function action(w,id,key,arg,sites){
 arrange(w);ensureNocturnal(w);
 const p=w.players[id];if(!p||p.status!=='alive'||activating(w))return false;
 if(key==='fire')return fireWeapon(w,p);if(key==='reload')return beginReload(p);
 if(key==='select'){cancelReload(p);p.selected=clamp(Number(arg)||0,0,Math.max(0,p.bag.length-(p.hand?0:1)));return true}
 if(key==='radio'){if(p.radioJam>0){note(p,'Radio terganggu oleh SCP-191. Tunggu '+Math.ceil(p.radioJam)+' detik.');return false}p.radio=!p.radio;p.radioTime=0;note(p,p.radio?'Radio aktif. Terus bergerak.':'Radio mati.');return true}
 if(key==='uv'){const i=p.bag.find(i=>i.type==='uv')||p.hand?.type==='uv'&&p.hand;if(!i){note(p,'Cari senter UV.');return false}p.uv=!p.uv;note(p,p.uv?'UV aktif.':'UV mati.');return true}
 if(key==='return'){
  if(soloTrap(w)||w.soloDay?.stage==='armed'){note(p,'Keluar melalui pintu anomali. Tidak bisa kembali dengan R.');return false}
  if(Object.keys(w.players).length>1)return false;
  if(!p.blue&&(w.beasts||[]).some(e=>beasts.hostile(e)&&dist(e,p)<70)){p.returnAsk=0;note(p,'Kamu sedang diburu. Tidak bisa kembali ke tower.');return false}
  if(proximity(w,p)<PROWL.near){p.returnAsk=0;note(p,(p.blue?'Penjaga hutan biru':'Wendigo')+' terlalu dekat. Tidak bisa kembali ke tower.');return false}
  if(!(p.returnAsk>w.elapsed)){p.returnAsk=w.elapsed+5;note(p,'Tekan R lagi untuk kembali ke tower. Semua barang bawaan akan ditinggal di sini.');return false}
  note(p,'Kembali ke tower. '+abandon(w,p));return true}
 if(key==='hide'){if(p.hidden||nearCover(p)){p.hidden=!p.hidden;note(p,p.hidden?'Bersembunyi. Diam untuk menurunkan panas.':'Keluar dari persembunyian.');return true}note(p,'Masuk ke dalam kabin yang masih utuh untuk bersembunyi.');return false}
 if(key==='drop'){cancelReload(p);drop(w,p);return true}
 if(key==='vanish')return beasts.vanish(w,p,note);
 if(key==='dialog')return typeof arg==='string'&&arg.startsWith('cyborg:')?cyborgDialog(w,p,arg.slice(7)):false;
 if(key==='sleep'){if(!nearTower(p))return false;if(sleepAttack(w,p))return false;if(w.enemies.some(e=>dist(e,p)<45)){note(p,'Tidak bisa tidur: ancaman dekat.');return false}p.health=100;p.cold=0;p.heat=0;p.injury=false;p.bleed=0;note(p,'Pulih setelah istirahat.');w.checkpoint={installed:{...w.installed}};return true}
 if(key==='install'){if(mine.near(p,mine.machine,3.6))return mineInstall(w,p);if(soloTrap(w)){note(p,'Cari SCP-1983 untuk keluar dari DayBreak.');return false}if(!nearTower(p)){note(p,'Kembali ke tower untuk memasang komponen.');return false}let n=0;for(let i of [...p.bag,...(p.hand?[p.hand]:[])])if(NEED[i.type]&&w.installed[i.type]<NEED[i.type]){w.installed[i.type]++;remove(p,i);n++}
  if(n){note(p,n+' komponen terpasang.');if(Object.keys(NEED).every(k=>w.installed[k]===NEED[k])){beginDefense(w);note(p,'Generator sedang dinyalakan.');}}else note(p,'Tidak ada komponen yang perlu dipasang.');return !!n}
 if(key==='interact'){
  if(!soloTrap(w)&&!p.blue&&w.phase==='evac'&&dist(p,w.evac)<9){if(!rescue.ready(w)){note(p,'Helikopter masih mendarat. Tunggu hingga aman.');return false}if(!rescue.inCabin(p,rescueGround)){note(p,'Masuk melalui tangga dan pintu samping SAR-07.');return false}p.status='escaped';note(p,'Berhasil naik SAR-07!');return true}
  if(!soloTrap(w)&&crateNear(p))return takeCrate(w,p);
  const down=Object.values(w.players).find(a=>a.id!==id&&blue.same(a,p)&&['down','dead'].includes(a.status)&&dist(a,p)<3);
  if(down){if(down.shock>0){down.status='alive';down.shock=0;down.health=40;return true}let i=p.bag.find(i=>i.type===(down.status==='dead'?'defib':'bandage'))||((p.hand?.type===(down.status==='dead'?'defib':'bandage'))?p.hand:null);
   if(i&&down.status==='dead'&&w.defibCharge>0){w.defibCharge--;down.status='alive';down.health=45;down.bleed=0;down.injury=false;note(p,'Teman dihidupkan kembali.');return true}if(i&&down.status==='down'){remove(p,i);down.status='alive';down.health=35;down.bleed=0;down.injury=false;note(p,'Teman ditolong.');return true}note(p,'Butuh '+(down.status==='dead'?'defibrillator terisi.':'perban.'));return false}
  const target=reach(w,p),item=target?.item;if(target?.door)return useDoor(w,p,target.door);if(item){if(beasts.cursed(w,item)){note(p,'Barang ini dirasuki SCP-966. Tekan V untuk Vanish.');return false}if(slots(p)+SLOT[item.type]<=4)p.bag.push(item);else if(!p.hand&&SLOT[item.type]===1)p.hand=item;else{note(p,'Inventori penuh. Tekan G untuk menaruh barang.');return false}delete item.blue;w.items=w.items.filter(i=>i.id!==item.id);note(p,LABEL[item.type]+(item.type===blue.KEY?' diambil. Pilih lalu tekan Q untuk membuka portal.':' diambil.'));return true}
  if(nearTower(p))return action(w,id,'install',null,sites);note(p,'Dekati pintu, barang, tower, atau kendaraan.');return false;
 }
 if(key==='use'){
  const i=getItem(p);if(!i){note(p,'Pilih barang terlebih dahulu.');return false}
  if(i.type==='revolver')return beginReload(p);
  if(i.type==='trv26'||/^chip[1-5]$/.test(i.type)){if(mine.near(p,mine.machine,3.6))return mineInstall(w,p);note(p,LABEL[i.type]+' · Pasang di GFR1132.');return false;}
  if(i.type==='taco3943'||i.type==='chocolate643')return specialFood(w,p,i);if(i.type===blue.KEY){if(soloTrap(w)||w.soloDay?.stage==='armed'){note(p,'Kunci biru tidak dapat memotong jalur SCP-1983.');return false}return blue.open(w,p);}
  if(i.type==='bandage'){p.bleed=0;remove(p,i);note(p,'Pendarahan berhenti.');return true}
  if(i.type==='medkit'&&w.medCharges>0){w.medCharges--;p.health=100;p.injury=false;p.bleed=0;if(!w.medCharges)remove(p,i);note(p,'Darah pulih.');return true}
  if(i.type==='large'&&w.defibCharge<3&&p.bag.some(a=>a.type==='defib')){w.defibCharge=3;remove(p,i);note(p,'Defibrillator terisi.');return true}
  if(i.type==='small'){p.uvPower=100;remove(p,i);note(p,'Baterai kecil diganti.');return true}
  if(i.type==='lighter'){if(p.lighterId===i.id){p.lighterId=null;note(p,'Korek dimatikan.');return true}if((i.fuel??300)<=0){note(p,'Bensin korek habis.');return false}p.lighterId=i.id;note(p,'Korek menyala. Q pada korek untuk mematikan.');return true}
  if(i.type==='dynamite'){const blast={id:'b'+w.nextId++,x:clamp(p.x-Math.sin(p.yaw)*BLAST.throw,-1490,1490),z:clamp(p.z-Math.cos(p.yaw)*BLAST.throw,-1490,1490),life:1.1,blue:p.blue||undefined};w.blasts.push(blast);remove(p,i);if(p.blue){blue.explode(w,p,blast);return true}const before=w.enemies.length;if(!isDaybreak(w))w.enemies=w.enemies.filter(e=>dist(e,blast)>BLAST.kill);const killed=w.enemies.length<before;let scared=false;for(const e of w.enemies)if(dist(e,blast)<BLAST.scare){scared=true;e.fear=18;e.fearX=blast.x;e.fearZ=blast.z;e.interest=0;}const sheriffs=(w.beasts||[]).filter(e=>e.type==='sheriff'),others=beasts.blast(w,blast,BLAST.kill,BLAST.scare);for(const e of sheriffs)if(!(w.beasts||[]).includes(e))sheriffChip(w,e);const extra=(others.dead.length?' '+others.dead.join(' dan ')+' mati.':'')+(others.scared.length?' '+others.scared.join(' dan ')+' mundur.':'');for(const q of killed||others.dead.length?Object.values(w.players):[p])note(q,extra&&!killed&&!scared?'Ledakan!'+extra:(killed?'Wendigo mati terkena ledakan. Hutan ini aman darinya.':scared?'Ledakan! Wendigo mundur. Ledakkan lebih dekat untuk membunuhnya.':'Ledakan! Tidak ada yang terkena.')+(extra&&(killed||scared)?extra:''));return true}
  if(i.type==='decoy'){w.decoys.push({x:p.x-Math.sin(p.yaw)*48,z:p.z-Math.cos(p.yaw)*48,life:65,blue:p.blue||undefined});remove(p,i);note(p,'Pemikat audio aktif. Segera menjauh.');return true}
  if(i.type==='wood'||i.type==='charcoal'){let lighter=p.bag.find(a=>a.type==='lighter'&&(a.fuel??300)>0)||(p.hand?.type==='lighter'&&(p.hand.fuel??300)>0?p.hand:null),ember=w.fire.find(f=>blue.same(f,p)&&dist(f,p)<4&&f.life>0);if(!lighter&&!ember){note(p,'Butuh korek atau bara.');return false}if(lighter){lighter.fuel=Math.max(0,(lighter.fuel??300)-5);if(!lighter.fuel&&p.lighterId===lighter.id)p.lighterId=null}w.fire.push({...beside(w,p,1.4),life:i.type==='wood'?90:24});remove(p,i);note(p,'Api menyala. Kehangatan menolong dan cahaya mengusir '+(p.blue?'makhluk hutan.':'Wendigo.'));return true}
  if(i.type==='uv')return action(w,id,'uv',null,sites);
  note(p,'Barang ini digunakan di tower atau untuk menolong teman.');return false
 }
 return false;
}
// TAIGA original event adaptations. Separate from the regular SCP roster.
const SOLO_DAY_TIME=300;
function hashSpecial(v){v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return (v^(v>>>16))>>>0}
// False cabins: how many stand in a round and which SCP each one hides. They look alike from outside.
// Mission parts never start in one, so a round can be finished without entering any.
const FALSE_KINDS={living:6,doorway:6,taco:7,chocolate:5,sheriff:2,mimic:2},EXIT_RANGE=350,OLD_FALSE=7;
const at=s=>({x:s[0],z:s[1]});
function falseCabin(w,site){return site&&(w.falseCabins||[]).find(f=>f.id===site.id)}
// Choose the cabins of a round once, from its seed, then show them to the collision and steering code.
function arrange(w){
 rescue.ensure(w);if(!Number.isFinite(w.defenseStock))w.defenseStock=CRATE_STOCK;
 // Migrate old saves and host snapshots: the Watchtower scout is retired.
 if(Object.prototype.hasOwnProperty.call(w,'npc'))delete w.npc;
 if(!w.falseCabins)placeFalse(w);
 cabins.arrange(w.falseCabins.map(f=>f.id));
}
function placeFalse(w){
 const r=rng(hashSpecial(w.seed^0xfa15e)),old=!!w.specialLoot||w.elapsed>0,list=[],players=Object.values(w.players);
 // A round saved before 16.11 keeps its one cabin, and no new one may appear on top of a player or their things.
 const busy=s=>old&&[...players,...w.items,...w.enemies].some(a=>dist(a,at(s))<16);
 let pool=cabins.slots.filter(s=>!busy(s)&&!(old&&s.id===OLD_FALSE));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const add=(s,kind,used)=>{pool=pool.filter(q=>q!==s);const f={id:s.id,kind};if(used)f.used=1;list.push(f);return s},left={...FALSE_KINDS};
 // Every SCP-002 gets an SCP-1983 it can be escaped through nearby.
 const exitFor=s=>{const near=pool.filter(q=>dist(at(q),at(s))<EXIT_RANGE).sort((a,b)=>dist(at(a),at(s))-dist(at(b),at(s)))[0];if(near&&left.doorway){add(near,'doorway');left.doorway--}return !!near};
 if(old){const s=cabins.site(OLD_FALSE),kind=w.falseKind==='doorway'?'doorway':'living';add(s,kind,kind==='living'&&w.soloDay&&w.soloDay.stage!=='armed');left[kind]--;if(kind==='living')exitFor(s);for(const p of players)if(p.falseDoorUsed)p.falseDoors={[OLD_FALSE]:1}}
 for(const s of [...pool]){if(!left.living)break;if(pool.includes(s)&&pool.some(q=>q!==s&&dist(at(q),at(s))<EXIT_RANGE)){add(s,'living');left.living--;exitFor(s)}}
 // SCP-352 needs room: clear of the tower and of his colleague. Two food cabins stay close to the start.
 for(const s of [...pool]){if(!left.sheriff)break;if(dist(at(s),{x:0,z:0})>400&&list.every(f=>f.kind!=='sheriff'||dist(at(cabins.site(f.id)),at(s))>400)){add(s,'sheriff');left.sheriff--}}
 for(const kind of ['taco','chocolate']){const s=pool.find(s=>dist(at(s),{x:0,z:0})<450);if(s){add(s,kind);left[kind]--}}
 for(const kind of ['doorway','taco','chocolate','mimic'])while(left[kind]-->0&&pool.length)add(pool[0],kind);
 w.falseCabins=list;
 const bait=['bandage','wood','small','decoy','uv','charcoal','lighter','dynamite','medkit'];
 for(const f of list){if(old&&f.id===OLD_FALSE)continue;
  const spots=cabins.spots(cabins.site(f.id)),first=f.kind==='taco'?['taco3943','taco3943']:f.kind==='chocolate'?['chocolate643']:[];
  for(const type of [...first,...Array.from({length:3-first.length},()=>bait[Math.floor(r()*bait.length)])])w.items.push({id:'i'+w.nextId++,type,...spots.shift(),...(type==='lighter'?{fuel:300}:{})})}
}
function ensureSpecialLoot(w){
 if(w.specialLoot)return;w.specialLoot=true;
 const list=cabins.sites.filter(s=>['basic','basic2','lake','supply','armory'].includes(s.type)),r=rng(hashSpecial(w.seed^0x6433943));
 function put(type,site){const spots=cabins.spots(site),free=spots.filter(q=>!w.items.some(i=>dist(i,q)<.3&&Math.abs((i.level||0)-q.level)<.3));const q=free[0]||spots.at(-1);w.items.push({id:'i'+w.nextId++,type,...q});}
 for(let n=0;n<3;n++){const i=Math.floor(r()*list.length);put('chocolate643',list.splice(i,1)[0]);}
}
function specialFood(w,p,i){
 if(i.type==='chocolate643'){remove(p,i);Object.assign(p,{health:100,cold:0,heat:0,bleed:0,injury:false,shock:0,radioJam:0,shadowDark:0,shadowSlow:0,tacoSlow:0});note(p,'SCP-643: darah penuh dan seluruh efek negatif dihapus.');return true;}
 if(i.type!=='taco3943')return false;remove(p,i);const r=hashSpecial((w.seed^Math.imul((w.foodRoll=(w.foodRoll||0)+1),0x9e3779b9))>>>0)>>>30;
 if(r===0){p.tacoBoost=30;note(p,'SCP-3943: lari 35% lebih cepat selama 30 detik.')}
 else if(r===1){p.tacoSlow=30;note(p,'SCP-3943: diare · gerakan melambat 30 detik.')}
 else if(r===2){p.health=Math.min(100,p.health+40);note(p,'SCP-3943: +40 darah.')}
 else note(p,'SCP-3943: tidak terjadi apa-apa.');return true;
}
function soloTrap(w){return w.soloDay?.stage==='active'}
function siteInside(p,site){return cabins.roomAt(p.x,p.z,p.level||0).site?.id===site?.id}
function slam(w,p,site){for(const d of site.doors)delete blue.doors(w,p)[d.id];w.slamId=(w.slamId||0)+1;}
// The nearest SCP-1983 cabin. Rounds are arranged so that one stands within EXIT_RANGE.
function dayExitSite(w,entry){return w.falseCabins.filter(f=>f.kind==='doorway'&&f.id!==entry.id).map(f=>cabins.site(f.id)).sort((a,b)=>dist(at(a),at(entry))-dist(at(b),at(entry)))[0]}
function markDoor(p,id){(p.falseDoors??={})[id]=1}
function portalTick(w,p){
 if(p.status!=='alive'||p.blue)return;
 const state=w.soloDay,site=cabins.roomAt(p.x,p.z,p.level||0).site;
 if(state?.stage==='active'){const exit=cabins.site(state.exit);if(site===exit){
  // Things put down during DayBreak come along, so mission parts are never lost.
  slam(w,p,exit);const saved=state.saved,dropped=w.items;finishEvent(w);Object.assign(w,saved);w.items=[...w.items,...dropped];w.event=null;w.anomalies=[];w.eventCreatures=[];w.soloDay={stage:'escaped',entry:state.entry,exit:state.exit};markDoor(p,exit.id);slam(w,p,exit);note(p,'Pintu tertutup! Kamu kembali ke TAIGA asli. DayBreak berhasil dihindari.');}return;}
 // Taken out of a locked cabin some other way (operator): it is ready to close again.
 if(p.falseDoorArmed!==undefined&&site?.id!==p.falseDoorArmed)delete p.falseDoorArmed;
 if(state?.stage==='armed'){if(site?.id!==state.entry)w.soloDay=null;return}
 const f=falseCabin(w,site);if(!f||eventActive(w))return;
 if(f.kind==='living'&&!f.used&&Object.keys(w.players).length===1){const exit=dayExitSite(w,site);if(!exit)return;slam(w,p,site);w.soloDay={stage:'armed',entry:site.id,exit:exit.id};note(p,'TOK! Pintu tertutup sendiri. Buka untuk keluar.');}
 else if(f.kind==='doorway'&&!p.falseDoors?.[site.id]&&p.falseDoorArmed===undefined){slam(w,p,site);p.falseDoorArmed=site.id;note(p,'TOK! Pintu SCP-1983 terkunci. Buka pintunya.');}
}
function portalDoor(w,p,door){
 if(p.falseDoorArmed===door.site.id&&siteInside(p,door.site)){w.doors[door.id]=1;blue.enter(w,p,{x:door.x,z:door.z,level:door.level||p.level||0,yaw:p.yaw});blue.doors(w,p)[door.id]=1;markDoor(p,door.site.id);delete p.falseDoorArmed;return true;}
 const a=w.soloDay;if(!a||a.stage!=='armed'||door.site.id!==a.entry||!siteInside(p,door.site)||Object.keys(w.players).length!==1)return false;
 const saved={};for(const k of ['doors','items','fire','decoys','blasts','enemies','beasts','shots','portals'])saved[k]=JSON.parse(JSON.stringify(w[k]|| (k==='doors'?{}:[])));
 const cabin=falseCabin(w,door.site);if(cabin)cabin.used=1;w.soloDay={...a,stage:'active',saved};w.doors={...w.doors,[door.id]:1};w.items=[];w.fire=[];w.decoys=[];w.blasts=[];w.portals=[];w.shots=[];w.beasts=[];
 startEvent(w,'daybreak',SOLO_DAY_TIME,2);w.event.soloTrap=true;note(p,'DAYBREAK · T-MINUS 05:00. Temukan pintu SCP-1983 sebelum waktu habis.');return true;
}
function failSoloDay(w,p){p.transformed=true;p.health=0;p.status='dead';finishEvent(w);w.soloDay={stage:'failed'};w.phase='lost';note(p,'Waktu DayBreak habis. Kamu berubah menjadi gumpalan daging.');}
// One host-authoritative partnership per event. Shared sightings expire; no wallhack.
const DUO_MEMORY=10, MALOSAFE=12;
function partner(w){return (w.eventCreatures||[]).find(a=>a.kind==='malo')}
function duoMove(w,a,q,dt,speed,radius=.4){
 const way=cabins.route(a,q,w.doors),dx=way.x-a.x,dz=way.z-a.z,d=Math.hypot(dx,dz);
 speed*=speedFactor(a);a.speed=0;if(d<.35)return;const n=Math.min(d,dt*speed);cabins.step(a,dx/d*n,dz/d*n,w.doors,radius);a.x=clamp(a.x,-1490,1490);a.z=clamp(a.z,-1490,1490);a.angle=Math.atan2(-dx,-dz);a.speed=speed;
}
function duoReport(w,p,source){
 const d=w.duo;if(!d||!p||p.hidden||p.blue||p.status!=='alive')return false;
 // Stick to the current prey while the shared trail is fresh, unless they leave this world.
 if(d.target&&d.target!==p.id&&d.memory>0&&w.players[d.target]?.status==='alive'&&!w.players[d.target]?.blue)return false;
 const delta=w.elapsed-(d.seenAt||0);
 if(d.target===p.id&&delta>.001){const dx=(p.x-d.x)/delta,dz=(p.z-d.z)/delta,l=Math.max(1,Math.hypot(dx,dz)/11);d.vx=dx/l;d.vz=dz/l;}
 else if(d.target!==p.id){d.vx=d.vz=0;d.side=0;}
 Object.assign(d,{target:p.id,x:p.x,z:p.z,memory:DUO_MEMORY,seenAt:w.elapsed,source});return true;
}
function duoPrepare(w,dt,alive,ev){
 if(!ev||!['blackout','daybreak'].includes(ev.type)){w.duo=null;return}
 const d=w.duo??={event:ev.id,target:null,memory:0,vx:0,vz:0,side:0};d.memory=Math.max(0,d.memory-dt);
 if(d.target&&(!alive.some(p=>p.id===d.target&&p.status==='alive'&&!p.blue)||d.memory<=0)){d.target=null;d.memory=0;d.side=0;}
 let a=partner(w);const leader=w.enemies[0],valid=alive.filter(p=>p.status==='alive'&&!p.blue);
 if(!a&&valid.length&&!ev.defeated?.['malo-'+ev.id]){
  const home=leader||valid[0],r=rng(hashSpecial(w.seed^ev.id^0x1471));
  for(let i=0;i<32;i++){const angle=r()*Math.PI*2,range=14+r()*14,x=clamp(home.x+Math.cos(angle)*range,-1480,1480),z=clamp(home.z+Math.sin(angle)*range,-1480,1480);if(cabins.blocked(x,z,.6,w.doors,0,true))continue;
   a={id:'malo-'+ev.id,kind:'malo',x,z,angle:0,speed:0,attack:0,cooldown:0,mode:'patrol'};(w.eventCreatures??=[]).push(a);break;}
 }
 if(!a||ev.type!=='blackout')return;
 let seen=valid.filter(p=>!p.hidden&&(p.level||0)<3&&((dist(a,p)<58&&!apart(w,a,p))||((p.run||p.radio)&&dist(a,p)<62))).sort((p,q)=>(p.id===d.target?-1:q.id===d.target?1:dist(a,p)-dist(a,q)))[0];
 if(seen)duoReport(w,seen,'MalO');
}
function duoFlank(w,a,leader,q){
 const dx=leader.x-q.x,dz=leader.z-q.z,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl;
 const ax=a.x-q.x,az=a.z-q.z,al=Math.hypot(ax,az)||1,alignment=(ax*ux+az*uz)/al,side=w.duo.side||((ux*az-uz*ax)>=0?1:-1);w.duo.side=side;
 // Approach along a perpendicular lane first instead of cutting straight across the prey.
 if(alignment>-.38&&al<35)return {x:clamp(q.x-uz*side*13-ux*8,-1480,1480),z:clamp(q.z+ux*side*13-uz*8,-1480,1480)};
 return {x:clamp(q.x-ux*8,-1480,1480),z:clamp(q.z-uz*8,-1480,1480)};
}
function duoBlackout(w,dt,alive){
 const a=partner(w),d=w.duo;if(!a||!d)return;
 a.attack=Math.max(0,(a.attack||0)-dt);a.cooldown=Math.max(0,(a.cooldown||0)-dt);a.commit=Math.max(0,(a.commit||0)-dt);
 const leader=w.enemies[0],p=alive.find(p=>p.id===d.target&&p.status==='alive'&&!p.blue);
 if(!p||d.memory<=0){a.mode='patrol';a.commit=0;if(leader&&dist(a,leader)>13)duoMove(w,a,leader,dt,4.5);else a.speed=0;return}
 const direct=!p.hidden&&dist(a,p)<58&&!apart(w,a,p),q={x:clamp(d.x+(d.vx||0)*.8,-1480,1480),z:clamp(d.z+(d.vz||0)*.8,-1480,1480)};
 if(leader&&leader.fear<=0&&dist(leader,q)<100){const flank=duoFlank(w,a,leader,q),flanked=dist(a,flank)<4;if(a.target!==d.target){a.target=d.target;a.commit=0;}if(flanked||direct&&dist(a,p)<3)a.commit=3.5;a.mode=a.commit>0?'hunt':'flank';duoMove(w,a,a.mode==='hunt'?{x:d.x,z:d.z}:flank,dt,a.mode==='hunt'?7.6:8.2);}
 else {a.mode=direct?'hunt':'investigate';duoMove(w,a,{x:d.x,z:d.z},dt,direct?7.6:5.2);}
 if(!p.god&&!p.hidden&&p.status==='alive'&&(p.level||0)<3&&dist(a,p)<2.1&&!apart(w,a,p,p.level||0)&&a.cooldown===0){
  a.attack=.65;a.cooldown=3.5;p.health=Math.max(0,p.health-22*attackFactor(a));note(p,'MalO menyerang dari sisi lain!');if(!p.health){p.status='down';p.downTime=0}
 }
}
function guardActors(w){return [...w.enemies,...(partner(w)?[partner(w)]:[])]}
function duoGuard(w,dt,alive){
 const m=partner(w),leader=w.enemies[0],guards=guardActors(w),d=w.duo;if(!d)return;
 const valid=alive.filter(p=>p.status==='alive'&&!p.blue);
 const p=valid.find(p=>p.id===d.guardPlayer)||valid.slice().sort((a,b)=>dist(leader||m||a,a)-dist(leader||m||b,b))[0];d.guardPlayer=p?.id||null;
 if(!p)return;
 // Both read the same threat; one holds the player-side and the other intercepts from the side.
 const threats=(w.anomalies||[]).filter(a=>(a.hp??100)>0&&dist(a,p)<28&&!apart(w,a,p,p.level||0)).sort((a,b)=>dist(a,p)-dist(b,p)),threat=threats[0];
 d.guardThreat=threat?.id||null;
 for(const a of guards){a.fear=0;a.attack=Math.max(0,(a.attack||0)-dt);a.guardCooldown=Math.max(0,(a.guardCooldown||0)-dt);a.callLeft=0;a.ambushLeft=0;a.mode='friendly';a.speed=0;
  const isM=a===m,anchor=leader||m;
  let q=p,desired=10;
  if(threat){if(isM&&leader){const dx=threat.x-p.x,dz=threat.z-p.z,l=Math.hypot(dx,dz)||1,side=d.guardSide||((dx*(m.z-p.z)-dz*(m.x-p.x))>=0?1:-1);d.guardSide=side;
    q=dist(a,threat)<5?threat:{x:threat.x-dz/l*side*3,z:threat.z+dx/l*side*3};desired=1.8;
   }else{const dx=threat.x-p.x,dz=threat.z-p.z,l=Math.hypot(dx,dz)||1;q={x:p.x+dx/l*Math.min(l,12),z:p.z+dz/l*Math.min(l,12)};desired=1.6;}
   if(dist(q,p)>25){q=p;desired=10}
  }else if(isM&&leader){const dx=leader.x-p.x,dz=leader.z-p.z,l=Math.hypot(dx,dz)||1;q={x:p.x-dx/l*7,z:p.z-dz/l*7};desired=3;}
  if(dist(a,q)>desired)duoMove(w,a,q,dt,threat?(isM?8.2:6.4):(isM?5.8:4.2));else if(threat)a.angle=Math.atan2(a.x-threat.x,a.z-threat.z);
  if(threat&&dist(a,threat)<2.8&&!apart(w,a,threat)&&a.guardCooldown===0){a.attack=.7;a.guardCooldown=isM?1.8:2.1;threat.hp=(threat.hp??WEAPON.maxHP[threat.kind]??100)-(isM?32:46)*attackFactor(a);a.mode='friendly';}
 }
 w.anomalies=(w.anomalies||[]).filter(a=>(a.hp??100)>0);
}

function eventMonsters(w,dt,alive,ev){
 if(ev?.type!=='blackout'){if(ev?.type!=='daybreak')w.eventCreatures=[];return;}
 const list=w.eventCreatures??=[];const valid=alive.filter(p=>!p.blue&&p.status==='alive');
 for(const p of valid)for(const [n,kind] of ['shadow','headlights'].entries()){
  if(list.some(a=>a.kind===kind&&a.owner===p.id)||ev.defeated?.['b'+ev.id+p.id+kind])continue;const r=rng(hashSpecial(w.seed+ev.id*777+n*31+p.id.length));
  for(let i=0;i<24;i++){const angle=r()*Math.PI*2,d=kind==='headlights'?15+r()*25:22+r()*28,x=clamp(p.x+Math.cos(angle)*d,-1480,1480),z=clamp(p.z+Math.sin(angle)*d,-1480,1480);if(!cabins.blocked(x,z,.6,w.doors,0,true)){list.push({id:'b'+ev.id+p.id+kind,kind,owner:p.id,x,z,angle:0,speed:0,attack:0,mode:kind==='headlights'?'sit':'hunt'});break;}}
 }
 for(const a of list){if(a.kind==='malo')continue;a.attack=Math.max(0,(a.attack||0)-dt);if(a.kind==='sleeper'){a.life-=dt;continue}
  const p=valid.find(q=>q.id===a.owner);if(!p){a.speed=0;continue}
  const d=dist(a,p),flash=p.flashlight&&inBeam(p,a,20,.79)&&!apart(w,p,a);
  if(a.kind==='headlights'&&a.mode==='sit'){a.speed=0;if(d<12&&!apart(w,p,a))a.mode='hunt';else continue;}
  let q=p,speed=a.kind==='shadow'?3.7:a.kind==='headlights'?7.6:6.1;
  if(a.kind==='shadow'&&flash){a.mode='flee';q={x:a.x+(a.x-p.x)/(d||1)*35,z:a.z+(a.z-p.z)/(d||1)*35};speed=6;}else a.mode='hunt';
  speed*=speedFactor(a);const path=cabins.route(a,q,w.doors),dx=path.x-a.x,dz=path.z-a.z,l=Math.hypot(dx,dz);if(l>.4){const n=Math.min(l,dt*speed);cabins.step(a,dx/l*n,dz/l*n,w.doors,.32);a.x=clamp(a.x,-1490,1490);a.z=clamp(a.z,-1490,1490);a.angle=Math.atan2(-dx,-dz);a.speed=speed}else a.speed=0;
  if(!p.god&&a.mode==='hunt'&&a.attack===0&&dist(a,p)<2.1&&!apart(w,a,p,p.level||0)&&(p.level||0)<3){a.attack=5;if(a.kind==='shadow'){p.shadowDark=p.shadowSlow=5*attackFactor(a);note(p,'Following Shadow: penglihatan gelap dan gerakan lambat.');}else{p.health=Math.max(0,p.health-(a.kind==='headlights'?18:22)*attackFactor(a));note(p,a.kind==='malo'?'MalO menyerang!':'SCP-745 menyerang!');if(p.health===0){p.status='down';p.downTime=0}}}
 }
 w.eventCreatures=list.filter(a=>a.kind!=='sleeper'||a.life>0);duoBlackout(w,dt,alive);
}
function sleepAttack(w,p){const ev=eventFor(w,p);if(ev?.type!=='blackout')return false;ev.sleeperHit??={};if(ev.sleeperHit[p.id])return false;ev.sleeperHit[p.id]=true;const list=w.eventCreatures??=[];list.push({id:'sleep'+ev.id+p.id,kind:'sleeper',owner:p.id,x:p.x-Math.sin(p.yaw)*1.7,z:p.z-Math.cos(p.yaw)*1.7,angle:p.yaw+Math.PI,level:p.level||0,mode:'hunt',attack:1,life:2.8,speed:0});if(!p.god){p.health=Math.max(0,p.health-22);if(!p.health){p.status='down';p.downTime=0}}note(p,'SCP-966 menyerang sekali saat kamu mencoba tidur!');return true;}
// A single, host-authoritative event per room. The state travels with the normal session snapshot.
const EVENTS={blizzard:'Blizzard',blackout:'Blackout',bloodmoon:'Blood Moon',radio:'Radio Interference',cold:'Extreme Cold',heat:'Heat Wave',storm:'ThunderStorm',daybreak:'DayBreak'};
const DAY_SAFE=18;
function eventActive(w){return w.event&&Object.hasOwn(EVENTS,w.event.type)&&w.event.left>0?w.event:null}
function isDaybreak(w){return eventActive(w)?.type==='daybreak'}
function daySafe(w,p){return !p.blue&&isDaybreak(w)&&guardActors(w).some(e=>dist(e,p)<(e.kind==='malo'?MALOSAFE:DAY_SAFE)&&Math.abs(p.level||0)<4&&!apart(w,e,p,p.level||0))}
function finishEvent(w){const prev=w.event;if(!prev)return false;if(prev.type==='daybreak'){w.anomalies=[];if(prev.tempWendigo)w.enemies=w.enemies.filter(e=>!e.eventOnly);for(const e of w.enemies){e.mode='patrol';e.interest=0;e.fear=0;e.callLeft=0;e.ambushLeft=0;e.cooldown=3;e.prowl=PROWL.rest;}}w.event=null;w.eventCreatures=[];w.duo=null;for(const p of Object.values(w.players))note(p,(EVENTS[prev.type]||'Global Event')+' berakhir.');return true}
function startEvent(w,kind,duration,intensity){if(!Object.hasOwn(EVENTS,kind))return false;
 if(w.event)finishEvent(w);
 const n=Number(duration),m=Number(intensity);w.event={type:kind,left:clamp(Number.isFinite(n)?Math.round(n):120,15,600),intensity:clamp(Number.isFinite(m)?Math.round(m):2,1,3),id:(w.eventSerial=(w.eventSerial||0)+1),spawnIn:0,spawnCount:0,age:0};
 w.anomalies=[];w.eventCreatures=[];w.duo=null;
 if(kind==='daybreak'&&!w.enemies.length){const p=Object.values(w.players).find(p=>p.status==='alive')||{x:0,z:0};const e=wendigo();let x=clamp(p.x+45,-1450,1450),z=clamp(p.z+20,-1450,1450);for(let k=0;k<12&&cabins.blocked(x,z,.8,w.doors,0,false);k++){x=clamp(x+5,-1450,1450);z=clamp(z+5,-1450,1450)}w.enemies=[Object.assign(e,{x,z,homeX:x,homeZ:z,eventOnly:true})];w.event.tempWendigo=true;}
 for(const p of Object.values(w.players))note(p,'GLOBAL EVENT: '+EVENTS[kind]+(kind==='daybreak'?' · Dekati Wendigo atau MalO untuk perlindungan.':''));return true;
}
function stepDaybreak(w,dt,alive,e){
 alive=alive.filter(p=>!p.blue);
 w.anomalies=w.anomalies||[];
 e.spawnIn-=dt;
 if(e.spawnIn<=0){
  e.spawnIn=7;const cap=Math.min(18,Math.max(4,alive.length*(2+e.intensity)));
  if(w.anomalies.length<cap&&alive.length){
   const r=rng((w.seed+e.id*97531+(e.spawnCount++)*31337)>>>0);
   for(let i=0;i<18;i++){
    const p=alive[Math.floor(r()*alive.length)],angle=r()*Math.PI*2,range=24+r()*55,x=clamp(p.x+Math.cos(angle)*range,-1480,1480),z=clamp(p.z+Math.sin(angle)*range,-1480,1480),q={x,z};
    if(alive.some(a=>dist(a,q)<20)||guardActors(w).some(a=>dist(a,q)<(a.kind==='malo'?MALOSAFE:DAY_SAFE)+5)||cabins.blocked(x,z,.65,w.doors,0,true))continue;
    w.anomalies.push({id:'a'+e.id+'-'+e.spawnCount,kind:['melting','scp939','twoface'][(e.spawnCount-1)%3],x,z,angle:0,speed:0,attack:0});break;
   }
  }
 }
 for(const a of w.anomalies){
  a.attack=Math.max(0,a.attack-dt);
  const target=alive.filter(p=>p.status==='alive'&&!daySafe(w,p)&&!p.god).sort((p,q)=>dist(a,p)-dist(a,q))[0],guard=guardActors(w).find(b=>dist(a,b)<(b.kind==='malo'?MALOSAFE:DAY_SAFE)+5);
  let q=target;
  if(guard){const d=dist(a,guard)||1;q={x:a.x+(a.x-guard.x)/d*26,z:a.z+(a.z-guard.z)/d*26};}
  if(!q){a.speed=0;continue}
  const path=cabins.route(a,q,w.doors),dx=path.x-a.x,dz=path.z-a.z,d=Math.hypot(dx,dz),speed=((a.kind==='scp939'?5.1:a.kind==='twoface'?4.2:3.6)+.65*e.intensity)*speedFactor(a);
  if(d>.4){a.angle=Math.atan2(-dx,-dz);const step=Math.min(d,dt*speed);cabins.step(a,dx/d*step,dz/d*step,w.doors,.38);a.x=clamp(a.x,-1490,1490);a.z=clamp(a.z,-1490,1490);a.speed=speed}else a.speed=0;
  if(!guard&&target&&target.status==='alive'&&!daySafe(w,target)&&!target.god&&(target.level||0)<3&&dist(a,target)<2.2&&!apart(w,a,target,target.level||0)&&a.attack===0){target.health=Math.max(0,target.health-(8+4*e.intensity)*attackFactor(a));a.attack=2.2;note(target,'DayBreak: anomali mendekat!');if(!target.health){target.status='down';target.downTime=0}}
 }
}
// Operator powers. The caller has already checked who is asking; places arrive as free standing spots.
function admin(w,id,key,arg){
 arrange(w);ensureNocturnal(w);
 const p=w.players[id];if(!p||w.phase==='won'||w.phase==='lost')return false;
 if(['eventStart','eventStop'].includes(key)&&soloTrap(w)){note(p,'DayBreak solo hanya bisa diakhiri melalui SCP-1983.');return false}if(key==='eventStart')return startEvent(w,arg?.type,arg?.duration,arg?.intensity);if(key==='eventStop')return finishEvent(w);
 const t=w.players[arg?.id]||p,who=t===p?'Kamu':t.name||'Pemain';
 const warp=(a,to)=>{blue.leave(w,a);Object.assign(a,{x:clamp(to.x,-1490,1490),z:clamp(to.z,-1490,1490),level:to.level||0,hidden:false,warp:(a.warp||0)+1})};
 const heal=a=>{Object.assign(a,{health:100,cold:0,heat:0,bleed:0,injury:false,shock:0,downTime:0});if(a.status!=='alive'){a.status='alive';if(a.flying)a.flying=false}};
 if(key==='leave'){drop(w,p,true);blue.leave(w,p);w.portals=(w.portals||[]).filter(g=>g.owner!==id);delete w.players[id];return true}
 if(t.status==='escaped'||t.offline)return false;
 if(key==='god'){p.god=!!arg?.on;if(p.god)heal(p);note(p,p.god?'Kebal aktif.':'Kebal mati.');return true}
 if(key==='fly'){if(p.status!=='alive')return false;p.flying=!!arg?.on;p.hidden=false;if(!p.flying)warp(p,arg?.to||{x:p.x,z:p.z});note(p,p.flying?'Terbang: Spasi naik, C turun.':'Terbang mati.');return true}
 if(key==='warp'){if(t.status!=='alive'&&t===p)return false;warp(t,t.flying?{...arg.to,level:t.level}:arg.to);note(t,t===p?'Berpindah tempat.':'Operator memindahkanmu.');if(t!==p)note(p,who+' dibawa ke sini.');return true}
 if(key==='heal'){heal(t);if(t!==p)note(t,'Operator menyembuhkanmu.');note(p,who+' pulih.');return true}
 if(key==='damage'||key==='kill'){
  if(t.status!=='alive')return false;t.god=false;t.health=key==='kill'?0:Math.max(0,t.health-25);
  // Alone, "down" wakes the player at the tower; "dead" would end the round.
  if(!t.health){t.status=key==='kill'&&Object.keys(w.players).length>1?'dead':'down';t.downTime=0}
  if(t!==p)note(t,key==='kill'?'Operator membunuhmu.':'Operator melukaimu.');note(p,who+(key==='kill'?' mati.':' kehilangan 25 health.'));return true}
 if(key==='speed'){const n=Number(arg?.speed);if(n>0)t.speed=clamp(Math.round(n),1,1000);else delete t.speed;const text=t.speed?'Speed '+t.speed+' blok per detik.':'Speed normal.';if(t!==p)note(t,text);note(p,(t===p?'':who+': ')+text);return true}
 if(key==='item'){
  if(!Object.hasOwn(SLOT,arg?.type)||p.status!=='alive'||w.items.length>600)return false;const item={id:'i'+w.nextId++,type:arg.type,...(arg.type==='lighter'?{fuel:300}:{})};
  const fits=slots(p)+SLOT[item.type]<=4;if(fits)p.bag.push(item);else w.items.push({...item,...beside(w,p,.5)});note(p,LABEL[item.type]+(fits?' masuk inventori.':' muncul di dekatmu.'));return true}
 if(key==='summon'&&arg?.type){if(p.blue){note(p,'Kembali dari dunia biru dulu.');return false}const ok=!isDaybreak(w)&&beasts.summon(w,p,arg.type);note(p,ok?beasts.NAME[arg.type]+(arg.type==='sleeper'?' merasuki barang di dekatmu.':' dipanggil 25 m di depanmu.'):isDaybreak(w)?'Tidak bisa dipanggil selama DayBreak.':'Tidak ada barang di tanah dalam 40 m untuk dirasuki.');return ok}
 if(key==='slay'&&arg?.type){if(!beasts.slay(w,arg.type))return false;note(p,beasts.NAME[arg.type]+' dihapus dari ronde ini.');return true}
 if(key==='summon'){
  if(isDaybreak(w)){note(p,'Wendigo sedang melindungi pemain.');return false}
  const x=clamp(p.x-Math.sin(p.yaw)*25,-1480,1480),z=clamp(p.z-Math.cos(p.yaw)*25,-1480,1480),e=wendigo();
  w.enemies=[Object.assign(e,{x,z,homeX:x,homeZ:z,lastX:x,lastZ:z,cooldown:2,prowl:PROWL.every})];note(p,'Wendigo dipanggil 25 m di depanmu.');return true}
 if(key==='slay'){if(isDaybreak(w)){note(p,'Wendigo tidak bisa dibunuh selama DayBreak.');return false}if(!w.enemies.length)return false;w.enemies=[];for(const q of Object.values(w.players))note(q,'Wendigo mati. Hutan ini aman darinya.');return true}
 return false;
}
function tick(w,dt,sites){
 if(w.phase==='won'||w.phase==='lost')return;
 if(activating(w)){w.activation.time=Math.min(CUT_DURATION,w.activation.time+dt);if(!activating(w)){w.activation.title=3.5;for(const p of Object.values(w.players))if(p.status==='alive')note(p,'PROTECT THE TOWER · Dinamit tersedia di peti generator.')}return}
 if(w.activation)w.activation.title=Math.max(0,(w.activation.title||0)-dt);
 arrange(w);ensureCyborg(w);blue.ensureKey(w);ensureSpecialLoot(w);ensureWeapons(w);ensureNocturnal(w);w.elapsed+=dt;w.weaponShots=(w.weaponShots||[]).filter(s=>(s.life-=dt)>0);let ev=eventActive(w);if(ev){ev.age=(ev.age||0)+dt;ev.left=Math.max(0,ev.left-dt);if(ev.left===0){if(ev.soloTrap&&soloTrap(w)){failSoloDay(w,Object.values(w.players)[0]);return}finishEvent(w);ev=null}}else if(w.event)finishEvent(w);
 w.blasts=w.blasts.filter(f=>(f.life-=dt)>0);w.fire=w.fire.filter(f=>(f.life-=dt)>0);w.decoys=w.decoys.filter(f=>(f.life-=dt)>0);
 const players=Object.values(w.players),alive=players.filter(p=>p.status==='alive');
 for(const p of players){
  weaponTick(p,dt);
  for(const k of ['radioJam','tacoBoost','tacoSlow','shadowDark','shadowSlow'])p[k]=Math.max(0,(p[k]||0)-dt);
  if(p.flying&&p.status!=='alive'){p.flying=false;p.level=0;p.warp=(p.warp||0)+1}
  if(p.status==='down'){p.downTime+=dt;if(p.shock>0){p.shock-=dt;if(p.shock<=0){p.status='alive';p.health=40}}else if(p.downTime>45)p.status='dead';continue}
  if(p.status!=='alive'){p.lighterId=null;continue;}
  const lit=litLighter(p);if(lit){lit.fuel=Math.max(0,(lit.fuel??300)-dt);if(!lit.fuel){p.lighterId=null;note(p,'Bensin korek habis.')}}else p.lighterId=null;
  if(p.moving&&!p.hidden)p.hidden=false;
  let warm=w.fire.some(f=>blue.same(f,p)&&dist(f,p)<7),cover=p.hidden&&nearCover(p); p.cold=clamp(p.cold+dt*(warm?-13:lit?-.8:cover?-.8:p.run?.12:.6)-dt*HEAT.thaw*p.heat/100,0,100);p.heat=clamp(p.heat+dt*(warm?8:lit?2:p.run?3:-1.7)+(ev?.type==='heat'&&!p.blue?dt*(5+ev.intensity*3):0),0,100);if(!p.blue&&(ev?.type==='cold'||ev?.type==='blizzard')){const indoors=cabins.sheltered(p.x,p.z,p.level||0);p.cold=clamp(p.cold+dt*(ev.type==='cold'?1.8:1.1)*ev.intensity*(indoors?.22:1),0,100);}
  if(p.cold>89)p.health-=dt*1.3;if(p.bleed>0){p.bleed=Math.max(0,p.bleed-dt);p.health-=dt*.6}
  if(p.shock>0)p.shock=Math.max(0,p.shock-dt);
  if(p.uv){p.uvPower=Math.max(0,p.uvPower-dt*.65);if(!p.uvPower)p.uv=false}
  if(p.radio)p.radioTime+=dt;else p.radioTime=0;
  for(const e of w.hazards)if(dist(e,p)<1.2&&p.shock===0&&!p.god&&!p.flying){p.shock=e.big?12:3;p.health-=e.big?8:2;if(e.big){p.status='down';p.downTime=0;note(p,'Tersengat kabel utama.');}}
  if(p.god)Object.assign(p,{health:100,cold:0,bleed:0,injury:false,shock:0});
  if(p.health<=0){p.health=0;p.status='down';p.downTime=0;}
 }
 duoPrepare(w,dt,alive,ev);
 if(ev?.type==='daybreak')duoGuard(w,dt,alive);
 for(const e of w.enemies){
  if(ev?.type==='daybreak')continue;
  e.fear=Math.max(0,(e.fear||0)-dt);e.cooldown=Math.max(0,e.cooldown-dt);e.interest=Math.max(0,e.interest-dt);
  e.callTimer=Math.max(0,e.callTimer-dt);e.callLeft=Math.max(0,e.callLeft-dt);e.ambushLeft=Math.max(0,e.ambushLeft-dt);e.attack=Math.max(0,e.attack-dt);
  const candidates=alive.filter(p=>p.status==='alive'&&!p.blue&&(p.level||0)<3);
  let nearest=null,score=0;
  for(const p of candidates){
   const d=dist(e,p),audible=(p.radio?65:0)+(p.run?80:p.moving?25:0)+(p.gunNoise>0?135:0);
   // Thermal sense is strongest for exhausted, warm players, and fades with distance.
   const thermal=p.heat*.85+(p.hidden?0:15),visual=!p.hidden&&d<23&&!apart(w,e,p)?65:0;
   const v=(audible+thermal+visual)*(ev?.type==='bloodmoon'?1+.3*ev.intensity:1)-d*.71-(p.hidden?65:0);
   if(v>score&&d<senseRange(p)*(ev?.type==="bloodmoon"?1+.25*ev.intensity:1)){score=v;nearest=p;}
  }
  if(ev?.type==='blackout'&&nearest)duoReport(w,nearest,'Wendigo');
  const shared=ev?.type==='blackout'&&w.duo?.target&&w.duo.memory>0?w.duo:null;
  const close=candidates.filter(p=>!p.hidden).sort((a,b)=>dist(a,e)-dist(b,e))[0];
  const near=close?dist(close,e):Infinity;
  let target=nearest,mode=nearest?(near<23||nearest.run?'hunt':'stalk'):'patrol';
  if(nearest){e.interest=12;e.lastX=nearest.x;e.lastZ=nearest.z;}
  if(shared){target={x:shared.x,z:shared.z};mode=nearest?.id===shared.target||shared.memory>7?'hunt':'investigate';e.interest=shared.memory;e.lastX=shared.x;e.lastZ=shared.z;}
  const decoy=w.decoys.filter(f=>!f.blue&&dist(f,e)<170).sort((a,b)=>dist(a,e)-dist(b,e))[0];
  if(decoy){target=decoy;mode='lured';}
  else if(w.phase==='signal'){target=RADIO_SITE;mode='tower';}
  else if(!target&&e.interest>0){target={x:e.lastX,z:e.lastZ};mode='investigate';}
  // Stop and mimic a soft deer call; the sound has a real position, not a screen prompt.
  if(!shared&&e.fear<=0&&!decoy&&w.phase!=='signal'&&near>18&&near<155&&e.callTimer===0){
   e.callId++;e.callLeft=3.0;e.ambushLeft=12;e.callTimer=22+((e.callId*7+w.seed%9)%12);e.interest=0;
  }
  if(shared&&!decoy&&w.phase!=='signal'){e.callLeft=0;e.ambushLeft=0;}
  else if(e.callLeft>0&&near>13&&!decoy&&w.phase!=='signal'){target={x:e.x,z:e.z};mode='call';}
  else if(near<13&&e.ambushLeft>0&&!decoy&&w.phase!=='signal'){e.callLeft=0;e.ambushLeft=0;target=close;mode='hunt';}
  else if(e.ambushLeft>0&&!decoy&&w.phase!=='signal'){target={x:e.x,z:e.z};mode='ambush';}
  // Fear priorities: UV beam, bright flashlight beam, fire and portable lighter.
  // Light direction uses both yaw & pitch, so aiming away does not repel it.
  let light=null;
  function scare(source,strength){if(!light||strength>light.strength)light={source,strength};}
  for(const p of candidates){
   const d=dist(e,p);
   if(p.uv&&p.uvPower>0&&inBeam(p,e,40,.81)&&!apart(w,p,e))scare(p,4);
   if(p.flashlight&&inBeam(p,e,15,.87)&&!apart(w,p,e))scare(p,2);
   if(litLighter(p)&&d<4&&!apart(w,p,e))scare(p,1);
  }
  for(const f of w.fire)if(!f.blue&&dist(f,e)<12)scare(f,3);
  if(light){e.fear=Math.max(e.fear,light.strength===4?4:2.2);e.fearX=light.source.x;e.fearZ=light.source.z;e.interest=0;e.callLeft=0;e.ambushLeft=0;}
  if(e.fear>0){let a=e.x-e.fearX,b=e.z-e.fearZ,d=Math.hypot(a,b);if(d<.01){a=1;b=0;d=1}target={x:e.x+a/d*80,z:e.z+b/d*80};mode='flee';e.interest=0;e.callLeft=0;e.ambushLeft=0;}
  // Lose interest for a while after an attack or a fright, then pick up the trail again. Hidden players leave none.
  if(e.fear>0||e.attack>0)e.prowl=Math.max(e.prowl,PROWL.rest);
  else if(nearest)e.prowl=Math.max(e.prowl,8);
  else e.prowl=Math.max(0,e.prowl-dt);
  if(e.prowl===0){
   const trail=alive.filter(p=>p.status==='alive'&&!p.hidden&&!p.blue).sort((a,b)=>dist(a,e)-dist(b,e))[0];e.prowl=PROWL.every;
   if(trail){e.hunts=(e.hunts||0)+1;const v=Math.sin(e.hunts*12.9898+w.seed%997)*43758.5453,u=v-Math.floor(v),a=Math.atan2(e.x-trail.x,e.z-trail.z)+(u-.5)*2.4,r=PROWL.near+(PROWL.far-PROWL.near)*(u*7%1);
    e.homeX=clamp(trail.x+Math.sin(a)*r,-1440,1440);e.homeZ=clamp(trail.z+Math.cos(a)*r,-1440,1440);}
  }
  if(!target)target={x:e.homeX+Math.sin(w.elapsed*.045)*45,z:e.homeZ+Math.cos(w.elapsed*.045)*45};
  e.mode=mode;let a=target.x-e.x,b=target.z-e.z,d=Math.hypot(a,b),speed=mode==='flee'?10.4:mode==='patrol'?(d>70?PROWL.speed:2.2):mode==='stalk'?3.3:mode==='investigate'?3.5:(mode==='call'||mode==='ambush')?0:8.6;
  if(ev?.type==='bloodmoon'&&['hunt','stalk','investigate','tower'].includes(mode))speed*=1+.15*ev.intensity;speed*=speedFactor(e);e.speed=d>.5?speed:0;
  if(d>.5){
   // Walls and closed doors stop the creature: it walks around cabins and enters only through open doors.
   const way=cabins.route(e,target,w.doors),u=way.x-e.x,v=way.z-e.z,l=Math.hypot(u,v),move=Math.min(l,dt*speed);
   if(l>.05){cabins.step(e,u/l*move,v/l*move,w.doors);e.x=clamp(e.x,-1490,1490);e.z=clamp(e.z,-1490,1490);e.angle=Math.atan2(-u,-v);}else{e.speed=0;e.angle=Math.atan2(-a,-b);}
  }
  for(const p of candidates)if(p.status==='alive'&&!p.god&&dist(e,p)<2.55&&e.cooldown===0&&e.fear<=0&&(!p.hidden||p.heat>70||p.radio)&&!apart(w,e,p)){p.health-=30*attackFactor(e);p.bleed=45;p.injury=true;e.cooldown=ev?.type==='bloodmoon'?Math.max(1,2.7-.35*ev.intensity):2.7;e.attack=.46;note(p,e.name+' menyerang!');if(p.health<=0){p.health=0;p.status='down';p.downTime=0;}}
 }
 if(ev?.type==='daybreak')stepDaybreak(w,dt,alive,ev);eventMonsters(w,dt,alive,ev);
 beasts.step(w,dt,alive,{note,senseRange,inBeam,eventActive});
 if(!soloTrap(w))blue.tick(w,dt);for(const p of players)portalTick(w,p);ev=eventActive(w);
 if(soloTrap(w)){const p=players[0];if(p.status!=='alive'){p.health=0;p.status='dead';finishEvent(w);w.soloDay={stage:'failed'};w.phase='lost';note(p,'Kamu kalah di DayBreak.');}return;}
 if(w.phase==='signal'){const danger=[...w.enemies,...(w.beasts||[]).filter(e=>e.defend)].some(e=>dist(e,RADIO_SITE)<30);if(ev?.type==='daybreak'||!danger)w.signal+=dt;else w.signal=Math.max(0,w.signal-dt*.2);if(w.signal>=30){w.signal=30;w.phase='evac';rescue.start(w);for(const p of alive)note(p,'SAR-07 dalam perjalanan. Menuju helipad!');}}
 if(w.phase==='evac'){if(rescue.advance(w,dt))for(const p of alive)note(p,'SAR-07 mendarat! Masuk pintu samping lalu E.');if(w.evacTime===0)for(const p of players)if(p.status!=='escaped')p.status='dead'}
 if(players.every(p=>['escaped','dead'].includes(p.status)))w.phase=players.some(p=>p.status==='escaped')?'won':'lost';
 if(players.length===1&&players[0].status==='down'&&players[0].shock<=0){let p=players[0],at={x:p.x,z:p.z},lost=abandon(w,p);p.status='alive';p.health=60;p.cold=0;p.heat=0;p.bleed=0;p.injury=false;p.shock=0;w.deaths=(w.deaths||0)+1;beasts.retreat(w,at);
  const cut=w.phase==='signal'&&w.signal>0;if(w.phase==='signal')w.signal=0;
  // It drags itself off sideways to the tower-body line, so it guards neither the tower nor the lost items.
  for(const e of w.enemies){const l=Math.hypot(at.x,at.z)||1,side=w.deaths%2?1:-1;let u=-at.z/l*side,v=at.x/l*side;if(l<30){u=side;v=0}
   if(Math.max(Math.abs(at.x+u*240),Math.abs(at.z+v*240))>1440){u=-u;v=-v}
   e.homeX=clamp(at.x+u*240,-1440,1440);e.homeZ=clamp(at.z+v*240,-1440,1440);e.fear=8;e.fearX=e.x-u*9;e.fearZ=e.z-v*9;e.prowl=PROWL.rest*2;}
  note(p,'Kamu tumbang dan terbangun di tower. '+lost+(cut?' Sinyal terputus, ulangi dari awal.':''));}
 if(w.grave&&players.some(p=>p.status==='alive'&&!p.blue&&dist(p,w.grave)<4))w.grave=null;
}
const api={mineInstall,ensureNocturnal,sheriffChip,GENERATOR,CRATE,CUT_DURATION,CRATE_STOCK,activating,powered,crateOpen,crateNear,WEAPON,ammoCount,ensureWeapons,setWeaponTerrain,setRescueTerrain,volumes,weaponTargets,speedFactor,attackFactor,FALSE_KINDS,EXIT_RANGE,arrange,game,person,addPlayer,action,admin,tick,slots,SLOT,LABEL,NEED,dist,nearTower,nearCover,reach,getItem,litLighter,interference,screenStatic,proximity,warningStrength,inBeam,senseRange,ensureCyborg,cyborgMood,cyborgNear,EVENTS,eventActive,eventFor,daySafe,DAY_SAFE,threats,sameWorld:blue.same,doorsFor:blue.doors,blueRealm:blue.realm,soloTrap,SOLO_DAY_TIME};
if(typeof module!=='undefined')module.exports=api;else root.TaigaCore=api;
})(typeof window!=='undefined'?window:globalThis);




