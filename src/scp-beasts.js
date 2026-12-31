// Forest SCPs besides the Wendigo: SCP-352 (sheriff), SCP-1000 (Bigfoot), SCP-953 (mimic) and SCP-966 (sleeper).
// Pure rules, run by the host inside core.tick. Everything here travels with the normal session snapshot.
// Credits and licence: see README. All numbers and behaviours below are TAIGA-specific choices.
(function(root){
const cabins=root.TaigaCabins||require('./cabins.js');
const NAME={sheriff:'SCP-352',bigfoot:'SCP-1000',mimic:'SCP-953',sleeper:'SCP-966'};
const TITLE={sheriff:'SCP-352 · Sheriff tua',bigfoot:'SCP-1000 · Bigfoot',mimic:'SCP-953 · Peniru manusia',sleeper:'SCP-966 · Barang terkutuk'};
// None of them hunts around the tower and the rescue vehicle, so repairs and the evacuation stay possible.
const SAFE=55;
// Several sheriffs share the map, each at a different cabin and well apart from the others.
const SHERIFFS=4,SPREAD=250;
const SHERIFF={range:60,aim:2.2,reload:4.5,damage:22,leash:45};
const BIGFOOT={warn:30,warnTime:3.5,charge:9,speed:9.2,damage:35,rest:25,near:110,far:180};
const MIMIC={trigger:4.5,hunt:9,speed:7.6,damage:25,near:40,far:60,rest:90};
const SLEEPER={reach:25,aura:6,drain:1.5,hold:3,stay:90,rest:120};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TOWER={x:0,z:0};
const limit=v=>clamp(v,-1440,1440);
// Repeatable per round, and separate from the loot generator so item places stay as they were.
function roll(w){w.beastRoll=(w.beastRoll||0)+1;const v=Math.sin(w.beastRoll*12.9898+(w.seed%9973)*.731)*43758.5453;return v-Math.floor(v)}
function posts(){return cabins.sites.filter(s=>s.id&&s.type!=='false'&&dist({x:s[0],z:s[1]},TOWER)>150)}
// The sheriff's post: open ground on the approach side of a cabin. False cabins marked for SCP-352 come first.
function post(w,skip){
 const taken=(w.beasts||[]).filter(e=>e.type==='sheriff'),open=list=>list.filter(s=>s.id!==skip&&!taken.some(e=>e.site===s.id)),spread=list=>list.filter(s=>taken.every(e=>dist({x:s[0],z:s[1]},{x:e.homeX,z:e.homeZ})>SPREAD+40));
 const free=open(posts()),wide=spread(free),fake=spread(open((w.falseCabins||[]).filter(f=>f.kind==='sheriff').map(f=>cabins.site(f.id))));
 const list=fake.length?fake:wide.length?wide:free,s=list[Math.floor(roll(w)*list.length)],l=Math.hypot(s[0],s[1]),r=s.type==='supply'?34:20;
 for(let k=0;k<12;k++){const a=Math.atan2(-s[0]/l,-s[1]/l)+(k%2?1:-1)*Math.ceil(k/2)*.5,x=s[0]+Math.sin(a)*r,z=s[1]+Math.cos(a)*r;if(!cabins.blocked(x,z,.7,{},0,true))return {x,z,site:s.id}}
 return {x:s[0],z:s[1]+r,site:s.id};
}
function make(w,type){
 const e={id:'e'+(w.beastCount=(w.beastCount||0)+1),type,x:0,z:0,angle:0,mode:'patrol',speed:0,cooldown:0,fear:0,fearX:0,fearZ:0,attack:0,callId:0,victim:null};
 if(type==='sheriff'){const p=post(w,-1);return Object.assign(e,{x:p.x,z:p.z,homeX:p.x,homeZ:p.z,site:p.site,aim:0})}
 if(type==='bigfoot'){const a=roll(w)*Math.PI*2,x=Math.sin(a)*430,z=Math.cos(a)*430;return Object.assign(e,{x,z,homeX:x,homeZ:z,warn:0,charge:0,roam:90})}
 if(type==='mimic')return Object.assign(e,{mode:'hidden',wait:150,hunt:0,stay:0,guise:null});
 return Object.assign(e,{mode:'hidden',wait:120,itemId:null,level:0,left:0,hold:0});
}
function spawn(w){w.beastRoll=0;w.beasts=[];for(const t of Object.keys(NAME).filter(t=>t!=='sleeper'))for(let i=0;i<(t==='sheriff'?SHERIFFS:1);i++)w.beasts.push(make(w,t));w.shots=[]}
// Rounds saved in 16.6 had a single sheriff and no ids. One that is already dead stays dead.
function upgrade(w){
 if(w.beasts.some(e=>e.type==='sheriff'))for(let i=1;i<SHERIFFS;i++)w.beasts.push(make(w,'sheriff'));
 for(const e of w.beasts)e.id??='e'+(w.beastCount=(w.beastCount||0)+1);
}
const hostile=e=>e.type==='sheriff'?e.aim>0||e.mode==='stalk':e.type==='bigfoot'?e.charge>0:e.type==='mimic'?e.mode==='hunt':false;
const cursed=(w,item)=>(w.beasts||[]).find(e=>e.type==='sleeper'&&e.mode==='possess'&&e.itemId===item?.id)||null;
const curseNear=(w,p)=>(p.blue?[]:w.beasts||[]).find(e=>e.type==='sleeper'&&e.mode==='possess'&&dist(e,p)<SLEEPER.aura&&Math.abs((e.level||0)-(p.level||0))<2&&!cabins.separated(p.x,p.z,e.x,e.z,w.doors,p.level||0))||null;

// ctx: note, senseRange, inBeam, eventActive from the core.
function step(w,dt,alive,ctx){
 if(!w.beasts)spawn(w);else if(w.beasts.some(e=>!e.id))upgrade(w);w.beasts=w.beasts.filter(e=>e.type!=='sleeper'||e.free);
 w.shots=(w.shots||[]).filter(s=>(s.life-=dt)>0);
 const ev=ctx.eventActive(w);
 // DayBreak has its own creatures; these wait it out.
 if(ev?.type==='daybreak'){for(const e of w.beasts){e.speed=0;e.victim=null;e.attack=0;if(e.type==='sheriff'){e.aim=0;e.mode='patrol'}if(e.type==='bigfoot'){e.warn=e.charge=0;e.mode='patrol'}if(e.type==='mimic'||e.type==='sleeper'){if(e.mode!=='hidden')e.wait=20;hide(e)}}return}
 const moon=ev?.type==='bloodmoon'?1+.25*ev.intensity:1;
 // Same body-heat rule as the Wendigo: 1 when cool, about 1.6 at full heat.
 const keen=p=>ctx.senseRange(p)/ctx.senseRange({heat:0})*moon;
 const prey=(e,p)=>p.status==='alive'&&!p.hidden&&!p.flying&&!p.blue&&(p.level||0)<3&&(e.free||w.phase==='signal'&&e.defend||dist(p,TOWER)>SAFE);
 const apart=(a,b)=>cabins.separated(a.x,a.z,b.x,b.z,w.doors,Math.max(a.level||0,b.level||0));
 // One hunter per player at a time.
 const busy=(p,self)=>w.enemies.some(e=>e.mode==='hunt'&&dist(e,p)<30)||w.beasts.some(e=>e!==self&&e.victim===p.id&&hostile(e));
 const nearest=e=>alive.filter(p=>prey(e,p)).sort((a,b)=>dist(a,e)-dist(b,e))[0]||null;
 const uvOn=e=>alive.find(p=>p.uv&&p.uvPower>0&&ctx.inBeam(p,e,40,.81)&&!apart(p,e));
 const fireNear=e=>w.fire.find(f=>!f.blue&&dist(f,e)<12);
 const face=(e,q)=>{e.angle=Math.atan2(e.x-q.x,e.z-q.z)};
 const scare=(e,from,time)=>{e.fear=Math.max(e.fear,time);e.fearX=from.x;e.fearZ=from.z;e.victim=null};
 function walk(e,q,speed){
  const d=dist(e,q);e.speed=0;if(d<.5)return;
  const way=cabins.route(e,q,w.doors),u=way.x-e.x,v=way.z-e.z,l=Math.hypot(u,v);if(l<.05){face(e,q);return}
  speed*=Math.max(.4,1-(e.legHits||0)*.2);const move=Math.min(l,dt*speed);cabins.step(e,u/l*move,v/l*move,w.doors);e.x=clamp(e.x,-1490,1490);e.z=clamp(e.z,-1490,1490);e.angle=Math.atan2(-u,-v);e.speed=speed;
 }
 function flee(e,speed){let a=e.x-e.fearX,b=e.z-e.fearZ,d=Math.hypot(a,b);if(d<.01){a=1;b=0;d=1}e.mode='flee';walk(e,{x:limit(e.x+a/d*40),z:limit(e.z+b/d*40)},speed)}
 function hurt(p,amount,bleed,text){
  if(p.god)return;p.health-=amount;p.bleed=Math.max(p.bleed,bleed);ctx.note(p,text);
  if(p.health<=0){p.health=0;p.status='down';p.downTime=0}
 }
 const kinds={sheriff,bigfoot,mimic,sleeper};
 for(const e of w.beasts){e.fear=Math.max(0,e.fear-dt);e.cooldown=Math.max(0,e.cooldown-dt);e.attack=Math.max(0,e.attack-dt);if(w.phase==='signal'&&e.defend&&e.fear<=0&&!hostile(e)&&!e.warn&&dist(e,{x:-8,z:8})>12){const glare=uvOn(e)||fireNear(e);if(glare){scare(e,glare,4);kinds[e.type](e);continue}e.mode='patrol';walk(e,{x:-8,z:8},e.type==='bigfoot'?5.8:4.2);continue}kinds[e.type](e)}

 // SCP-352: each one guards its own cabin and shoots what it sees. Walls, distance, running and UV light spoil the shot.
 function sheriff(e){
  const reach=p=>SHERIFF.range*keen(p),sees=(p,k=1)=>prey(e,p)&&dist(e,p)<reach(p)*k&&!apart(e,p);
  const glare=uvOn(e);if(glare){if(e.aim>0)ctx.note(glare,'Sinar UV menyilaukan SCP-352. Tembakannya batal.');e.aim=0;e.victim=null;e.cooldown=Math.max(e.cooldown,4)}
  if(e.fear>0){e.aim=0;flee(e,4.5);return}
  if(e.aim>0){
   const p=w.players[e.victim];e.speed=0;e.mode='aim';
   if(!p||!sees(p,1.2)){e.aim=0;e.victim=null;e.cooldown=1.5;return}
   face(e,p);e.aim=Math.max(0,e.aim-dt);if(e.aim>0)return;
   const d=dist(e,p),chance=clamp(.95-.35*d/reach(p)-(p.run&&p.moving?.4:p.moving?.2:0),.15,.95),hit=roll(w)<chance,off=hit?0:1.4;
   w.shots.push({id:'s'+(w.shotCount=(w.shotCount||0)+1),x:e.x,z:e.z,tx:p.x+off,tz:p.z-off,level:p.level||0,life:.35});
   e.attack=.5;e.cooldown=SHERIFF.reload;
   if(hit)hurt(p,SHERIFF.damage*Math.max(.4,1-(e.armHits||0)*.2),20,'SCP-352 menembakmu! Cari dinding untuk berlindung.');else ctx.note(p,'Tembakan SCP-352 meleset! Terus bergerak.');
   return;
  }
  const p=alive.filter(p=>sees(p)&&!busy(p,e)).sort((a,b)=>dist(a,e)-dist(b,e))[0];
  if(p){
   e.victim=p.id;e.mode='stalk';
   if(e.cooldown===0){e.aim=SHERIFF.aim;e.mode='aim';e.speed=0;face(e,p);ctx.note(p,'Sheriff tua (SCP-352) membidikmu! Lari atau berlindung.');return}
   if(dist(e,p)>28&&dist({x:e.homeX,z:e.homeZ},p)<SHERIFF.leash+28&&dist({x:e.homeX,z:e.homeZ},e)<SHERIFF.leash)walk(e,p,2.4);else{e.speed=0;face(e,p)}
   return;
  }
  e.victim=null;e.mode='patrol';walk(e,{x:e.homeX+Math.sin(w.elapsed*.07)*9,z:e.homeZ+Math.cos(w.elapsed*.07)*9},1.3);
 }

 // SCP-1000: leaves people alone unless they stay close after its warning.
 function bigfoot(e){
  const light=uvOn(e)||fireNear(e);if(light&&(e.charge>0||e.warn>0||dist(light,e)<12)){scare(e,light,4);e.charge=e.warn=0;e.cooldown=Math.max(e.cooldown,10)}
  if(e.fear>0){e.charge=e.warn=0;flee(e,8);return}
  if(e.charge>0){
   const p=w.players[e.victim];e.charge=Math.max(0,e.charge-dt);
   if(!p||!prey(e,p)||e.charge===0||dist(e,p)>70){e.charge=0;e.victim=null;e.cooldown=BIGFOOT.rest;e.mode='patrol';return}
   e.mode='charge';walk(e,p,BIGFOOT.speed);
   if(dist(e,p)<2.7&&!apart(e,p)){e.attack=.5;e.charge=0;e.victim=null;e.cooldown=BIGFOOT.rest;e.homeX=limit(e.x+(e.x-p.x)*30);e.homeZ=limit(e.z+(e.z-p.z)*30);if(!p.god)p.injury=true;hurt(p,BIGFOOT.damage*Math.max(.4,1-(e.armHits||0)*.2),0,'Bigfoot (SCP-1000) menghantammu!')}
   return;
  }
  const p=nearest(e),d=p?dist(e,p):Infinity,close=p?BIGFOOT.warn*keen(p):0;
  if(e.warn>0){
   e.speed=0;e.mode='warn';if(!p||d>close+6){e.warn=0;e.cooldown=6;if(p)ctx.note(p,'Bigfoot tenang kembali.');return}
   face(e,p);e.warn=Math.max(0,e.warn-dt);
   if(e.warn===0||d<8){e.warn=0;if(busy(p,e)){e.cooldown=5;return}e.charge=BIGFOOT.charge;e.victim=p.id;e.callId++;ctx.note(p,'Bigfoot menyerang! Lari!')}
   return;
  }
  if(p&&d<close&&e.cooldown===0&&!apart(e,p)&&!busy(p,e)){e.warn=BIGFOOT.warnTime;e.mode='warn';e.speed=0;e.callId++;face(e,p);ctx.note(p,'Bigfoot (SCP-1000) memperingatkanmu. Menjauhlah!');return}
  e.mode='patrol';e.roam-=dt;
  if(e.roam<=0){e.roam=50;if(p&&d>90){const a=Math.atan2(e.x-p.x,e.z-p.z)+(roll(w)-.5)*1.6,r=BIGFOOT.near+(BIGFOOT.far-BIGFOOT.near)*roll(w);let x=limit(p.x+Math.sin(a)*r),z=limit(p.z+Math.cos(a)*r);const l=Math.hypot(x,z);if(l<SAFE+45){x*=(SAFE+45)/(l||1);z*=(SAFE+45)/(l||1)}e.homeX=x;e.homeZ=z}}
  const home={x:e.homeX+Math.sin(w.elapsed*.03)*12,z:e.homeZ+Math.cos(w.elapsed*.03)*12};walk(e,home,dist(e,home)>40?6:1.8);
 }

 // SCP-953: stands in the forest looking like a survivor or an absent teammate.
 function mimic(e){
  e.speed=0;
  if(e.mode==='hidden'){
   // Its false cabins: it already stands by the door when somebody comes close, once per cabin.
   for(const f of w.falseCabins||[])if(f.kind==='mimic'&&!f.used){
    const s=cabins.site(f.id),[x,z]=cabins.toWorld(s,2.6,7),p=alive.find(p=>prey(e,p)&&!busy(p,e)&&dist(p,{x,z})<65);
    if(p&&dist(p,{x,z})>15){f.used=1;const friend=Object.values(w.players).find(q=>q.id!==p.id&&q.name);Object.assign(e,{x,z,mode:'disguise',stay:60,cooldown:3,fear:0,guise:friend?.id||null,victim:null});return}
   }
   e.wait=Math.max(0,e.wait-dt);if(e.wait>0)return;
   const list=alive.filter(p=>prey(e,p)&&!busy(p,e));if(!list.length){e.wait=5;return}
   const p=list[Math.floor(roll(w)*list.length)];if(!disguise(w,e,p,MIMIC.near+(MIMIC.far-MIMIC.near)*roll(w),alive))e.wait=5;return;
  }
  if(e.fear>0){flee(e,9);if(e.fear<=dt){hide(e);e.wait=MIMIC.rest}return}
  const light=uvOn(e)||fireNear(e);
  if(light){if(e.mode==='disguise'&&light.id)ctx.note(light,'Sinar UV membongkar penyamaran SCP-953!');scare(e,light,3.5);return}
  if(e.mode==='hunt'){
   const p=w.players[e.victim];e.hunt=Math.max(0,e.hunt-dt);
   if(!p||!prey(e,p)||e.hunt===0){scare(e,p||e,2.5);return}
   walk(e,p,MIMIC.speed);e.mode='hunt';
   if(dist(e,p)<2.1&&!apart(e,p)&&e.cooldown===0){e.attack=.5;hurt(p,MIMIC.damage*Math.max(.4,1-(e.armHits||0)*.2),30,'SCP-953 mencakarmu!');scare(e,p,3)}
   return;
  }
  const p=nearest(e),d=p?dist(e,p):Infinity;if(d<90)e.stay=60;else e.stay-=dt;
  if(e.stay<=0){hide(e);e.wait=20;return}
  if(!p)return;face(e,p);
  if(d<45&&e.cooldown===0){e.cooldown=16;e.callId++;ctx.note(p,(w.players[e.guise]?.name||'Seseorang')+': "Tolong! Aku di sini!"')}
  if(d<MIMIC.trigger*keen(p)&&!apart(e,p)&&!busy(p,e)){e.mode='hunt';e.hunt=MIMIC.hunt;e.victim=p.id;e.cooldown=.7;e.callId++;ctx.note(p,'Itu bukan manusia! SCP-953 menyerang!')}
 }

 // SCP-966: takes over an item on the ground; black fog drains whoever stands in it until someone banishes it.
 function sleeper(e){
  if(e.mode==='hidden'){
   e.wait=Math.max(0,e.wait-dt);if(e.wait>0)return;e.wait=8;
   const list=alive.filter(p=>prey(e,p)&&!busy(p,e));if(!list.length)return;
   const p=list[Math.floor(roll(w)*list.length)];possess(w,e,p,SLEEPER.reach*keen(p),roll(w));return;
  }
  const item=w.items.find(i=>i.id===e.itemId);e.left-=dt;if(!item||e.left<=0){hide(e);e.wait=SLEEPER.rest;return}
  e.x=item.x;e.z=item.z;e.level=item.level||0;
  const inside=alive.filter(p=>p.status==='alive'&&!p.flying&&curseNear(w,p)===e);
  for(const p of inside){if(e.warned!==p.id){e.warned=p.id;ctx.note(p,'Kabut hitam! SCP-966 merasuki barang ini. Tekan V untuk Vanish.')}if(!p.god){p.health-=dt*SLEEPER.drain;if(p.health<=0){p.health=0;p.status='down';p.downTime=0}}}
  if(e.hold>0){
   const p=inside.find(p=>p.id===e.victim&&p.status==='alive');if(!p){e.hold=0;e.victim=null;return}
   e.hold=Math.max(0,e.hold-dt);if(e.hold===0){ctx.note(p,'Vanish! SCP-966 lenyap. Barang ini aman diambil.');hide(e);e.wait=SLEEPER.rest+60*roll(w)}
  }
 }
}
function hide(e){Object.assign(e,{mode:'hidden',victim:null,itemId:null,hold:0,hunt:0,guise:null,fear:0,speed:0,free:false,warned:null})}
function disguise(w,e,p,range,alive){
 for(let k=0;k<14;k++){
  const a=roll(w)*Math.PI*2,x=limit(p.x+Math.sin(a)*range),z=limit(p.z+Math.cos(a)*range);
  if(!e.free&&dist({x,z},TOWER)<SAFE+10||cabins.roomAt(x,z).site||cabins.blocked(x,z,.6,w.doors,0,true)||alive.some(q=>dist(q,{x,z})<15))continue;
  const friends=Object.values(w.players).filter(q=>q.id!==p.id&&q.name).sort((a,b)=>dist(b,p)-dist(a,p));
  Object.assign(e,{x,z,mode:'disguise',stay:60,cooldown:3,fear:0,guise:friends[0]?.id||null,victim:null});return true;
 }return false;
}
function possess(w,e,p,range,pick=0){
 const list=w.items.filter(i=>!i.blue&&dist(i,p)<range&&dist(i,p)>3&&(e.free||dist(i,TOWER)>SAFE));if(!list.length)return false;
 const i=list[Math.floor(pick*list.length)];Object.assign(e,{mode:'possess',itemId:i.id,x:i.x,z:i.z,level:i.level||0,left:SLEEPER.stay,hold:0,victim:null,warned:null});return true;
}
function vanish(w,p,note){
 const e=curseNear(w,p);if(!e){note(p,'Tidak ada barang terkutuk di dekatmu.');return false}
 if(e.hold>0)return false;e.hold=SLEEPER.hold;e.victim=p.id;note(p,'Mengusir SCP-966... tetap dekat selama 3 detik.');return true;
}
// Dynamite: like the Wendigo, dead for the round when close and frightened further out. The sleeper only loses its item.
function blast(w,at,kill,far){
 const dead=[],scared=[];if(!w.beasts||at.blue)return {dead,scared};
 w.beasts=w.beasts.filter(e=>{
  if(e.mode==='hidden')return true;const d=dist(e,at);
  if(e.type==='sleeper'){if(d<=kill){hide(e);e.wait=SLEEPER.rest;scared.push(NAME.sleeper)}return true}
  if(d<=kill){dead.push(NAME[e.type]);return false}
  if(d<far&&e.mode!=='disguise'){scared.push(NAME[e.type]);Object.assign(e,{fear:e.type==='mimic'?4:12,fearX:at.x,fearZ:at.z,victim:null,cooldown:Math.max(e.cooldown,12)})}
  return true});
 return {dead,scared};
}
// After a solo death nobody guards the lost items.
function retreat(w,at){
 for(const e of w.beasts||[]){
  if(e.type==='sheriff'){if(dist(e,at)<130){const p=post(w,e.site);Object.assign(e,{x:p.x,z:p.z,homeX:p.x,homeZ:p.z,site:p.site,aim:0,victim:null,cooldown:5,mode:'patrol',free:false})}}
  else if(e.type==='bigfoot'){e.warn=e.charge=0;e.victim=null;e.free=false;e.cooldown=60;if(dist(e,at)<130){const a=Math.atan2(at.x,at.z);e.homeX=limit(at.x+Math.cos(a)*220);e.homeZ=limit(at.z-Math.sin(a)*220);e.roam=90}}
  else{hide(e);e.wait=Math.max(e.wait||0,60)}
 }
}
// Operator: summoned ones also hunt beside the tower.
function summon(w,p,type){
 if(!Object.hasOwn(NAME,type))return false;if(!w.beasts)spawn(w);
 const e=make(w,type),x=clamp(p.x-Math.sin(p.yaw)*25,-1480,1480),z=clamp(p.z-Math.cos(p.yaw)*25,-1480,1480);e.free=true;
 if(type==='sleeper'){if(!possess(w,e,p,40))return false}
 else{Object.assign(e,{x,z,homeX:x,homeZ:z,cooldown:2});if(type==='mimic')Object.assign(e,{mode:'disguise',stay:60,guise:Object.values(w.players).find(q=>q.id!==p.id&&q.name)?.id||null})}
 // A summoned sheriff joins the ones at the cabins (replacing an earlier summoned one); the others exist once.
 w.beasts=w.beasts.filter(b=>b.type!==type||type==='sheriff'&&!b.free).concat(e);return true;
}
function slay(w,type){const n=(w.beasts||[]).length;w.beasts=(w.beasts||[]).filter(e=>e.type!==type);return w.beasts.length<n}
const api={NAME,TITLE,SAFE,SHERIFFS,SHERIFF,BIGFOOT,MIMIC,SLEEPER,spawn,step,hostile,cursed,curseNear,vanish,blast,retreat,summon,slay};
root.TaigaBeasts=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);

