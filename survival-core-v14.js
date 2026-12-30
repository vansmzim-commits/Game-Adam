// Stateful survival rules, independent of the renderer/network. Original creatures.
(function(root){
const SLOT={fuse:1,cable:1,large:1,small:1,bandage:1,medkit:2,defib:3,lighter:1,wood:1,charcoal:1,uv:1,decoy:1,dynamite:1};
const LABEL={fuse:'Sekring',cable:'Kabel',large:'Baterai besar',small:'Baterai kecil',bandage:'Perban',medkit:'Medkit',defib:'Defibrillator',lighter:'Korek',wood:'Kayu kering',charcoal:'Kayu bekas',uv:'Senter UV',decoy:'Pemikat audio',dynamite:'Dynamite'};
const RADIO_SITE={x:-8,z:8};
const NEED={fuse:3,cable:3,large:1},dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function person(id){return {id,x:0,z:0,level:0,yaw:0,health:100,cold:0,heat:0,bleed:0,injury:false,shock:0,status:'alive',bag:[],hand:null,selected:0,radio:false,radioTime:0,lighterId:null,uv:false,uvPower:100,hidden:false,run:false,moving:false,downTime:0,notice:'Cari tujuh komponen radio.',trust:0};}
function game(sites,seed=Date.now()>>>0){
 const r=rng(seed),world={seed,players:{host:person('host')},items:[],installed:{fuse:0,cable:0,large:0},phase:'search',signal:0,evacTime:120,elapsed:0,fire:[],decoys:[],blasts:[],enemies:[],medCharges:6,defibCharge:3,evac:{x:34,z:-18},checkpoint:null,events:[],nextId:0};
 const cabins=sites.slice(1),pack=['fuse','fuse','fuse','cable','cable','cable','large'];
 for(let i=cabins.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[cabins[i],cabins[j]]=[cabins[j],cabins[i]];}
 function spawn(type,x,z){const item={id:'i'+world.nextId++,type,x,z,...(type==='lighter'?{fuel:300}:{})};world.items.push(item);return item}
 pack.forEach((type,i)=>{let [x,z]=cabins[i%Math.min(cabins.length,7)];spawn(type,x+5,z+5)});
 for(let [x,z] of cabins){for(let [n,type] of ['bandage','wood','small','decoy','lighter','uv','charcoal','dynamite'].entries())spawn(type,x+6+(n%3)*1.3,z+4+Math.floor(n/3)*1.3);}
 spawn('medkit',5,3);spawn('defib',7,3);spawn('large',8,4);spawn('decoy',-7,3);spawn('lighter',-3,-3);spawn('wood',-4,-3);spawn('uv',-5,-3);spawn('dynamite',-8,4);
 world.enemies.push({id:0,name:'Ratap',x:-105,z:-138,homeX:-105,homeZ:-138,angle:0,mode:'patrol',cooldown:0,interest:0,fear:0,fearX:0,fearZ:0,lastX:-105,lastZ:-138});
 world.npc={x:14,z:13,trust:0};world.hazards=[{x:-12,z:15,big:false},{x:12,z:-20,big:true}];return world;
}
function slots(p){return p.bag.reduce((n,i)=>n+(SLOT[i.type]||1),0)}
function getItem(p){return p.bag[p.selected]||p.hand}
function note(p,msg){p.notice=msg;p.noticeAt=Date.now();}
function drop(w,p,all=false){const items=all?[...p.bag,...(p.hand?[p.hand]:[])]:[getItem(p)].filter(Boolean);for(let i of items){w.items.push({...i,x:p.x+1,z:p.z+1,level:p.level||0});remove(p,i)}}
function remove(p,i){if(p.lighterId===i.id)p.lighterId=null;if(p.hand?.id===i.id)p.hand=null;else p.bag=p.bag.filter(x=>x.id!==i.id);p.selected=clamp(p.selected,0,Math.max(0,p.bag.length-(p.hand?0:1)));}
function litLighter(p){return p.lighterId&&[...p.bag,p.hand].find(i=>i&&i.id===p.lighterId&&i.type==='lighter'&&(i.fuel??300)>0)}
function proximity(w,p){return Math.min(Infinity,...w.enemies.map(e=>dist(e,p)))}
function screenStatic(w,p){return clamp(1-proximity(w,p)/95,0,1)**1.25}
function warningStrength(distance){return clamp(1-distance/400,0,1)**.75}
function interference(w,p){return Math.max(0,...w.enemies.map(e=>clamp(1-dist(e,p)/140,0,1)))**1.4}
function nearTower(p){return dist(p,{x:0,z:0})<13}
function nearCover(p,sites){return sites.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<13)}
function addPlayer(w,id){w.players[id]=person(id);return w.players[id]}
function action(w,id,key,arg,sites){
 const p=w.players[id];if(!p||p.status!=='alive')return false;
 if(key==='select'){p.selected=clamp(Number(arg)||0,0,Math.max(0,p.bag.length-(p.hand?0:1)));return true}
 if(key==='radio'){p.radio=!p.radio;p.radioTime=0;note(p,p.radio?'Radio aktif. Terus bergerak.':'Radio mati.');return true}
 if(key==='uv'){const i=p.bag.find(i=>i.type==='uv')||p.hand?.type==='uv'&&p.hand;if(!i){note(p,'Cari senter UV.');return false}p.uv=!p.uv;note(p,p.uv?'UV aktif.':'UV mati.');return true}
 if(key==='hide'){if(nearCover(p,sites)){p.hidden=!p.hidden;note(p,p.hidden?'Bersembunyi. Diam untuk menurunkan panas.':'Keluar dari persembunyian.');return true}note(p,'Cari kabin untuk bersembunyi.');return false}
 if(key==='drop'){drop(w,p);return true}
 if(key==='dialog'){if(dist(p,w.npc)>5)return false;w.npc.trust=clamp(w.npc.trust+(arg==='help'?1:-1),-3,3);p.trust=w.npc.trust;note(p,w.npc.trust>0?'NPC membantu: komponen sering ada di dekat kabin.': 'NPC menjauh, tidak mempercayaimu.');return true}
 if(key==='sleep'){if(!nearTower(p))return false;if(w.enemies.some(e=>dist(e,p)<45)){note(p,'Tidak bisa tidur: ancaman dekat.');return false}p.health=100;p.cold=0;p.heat=0;p.injury=false;p.bleed=0;note(p,'Checkpoint tersimpan.');w.checkpoint={installed:{...w.installed}};return true}
 if(key==='install'){if(!nearTower(p)){note(p,'Kembali ke tower untuk memasang komponen.');return false}let n=0;for(let i of [...p.bag,...(p.hand?[p.hand]:[])])if(NEED[i.type]&&w.installed[i.type]<NEED[i.type]){w.installed[i.type]++;remove(p,i);n++}
  if(n){note(p,n+' komponen terpasang.');if(Object.keys(NEED).every(k=>w.installed[k]===NEED[k])){w.phase='signal';w.signal=0;note(p,'Sinyal menyala! Pancing Ratap menjauh dengan pemikat audio.');}}else note(p,'Tidak ada komponen yang perlu dipasang.');return !!n}
 if(key==='interact'){
  if(w.phase==='evac'&&dist(p,w.evac)<5){p.status='escaped';note(p,'Berhasil dievakuasi!');return true}
  const down=Object.values(w.players).find(a=>a.id!==id&&['down','dead'].includes(a.status)&&dist(a,p)<3);
  if(down){if(down.shock>0){down.status='alive';down.shock=0;down.health=40;return true}let i=p.bag.find(i=>i.type===(down.status==='dead'?'defib':'bandage'))||((p.hand?.type===(down.status==='dead'?'defib':'bandage'))?p.hand:null);
   if(i&&down.status==='dead'&&w.defibCharge>0){w.defibCharge--;down.status='alive';down.health=45;down.bleed=0;down.injury=false;note(p,'Teman dihidupkan kembali.');return true}if(i&&down.status==='down'){remove(p,i);down.status='alive';down.health=35;down.bleed=0;down.injury=false;note(p,'Teman ditolong.');return true}note(p,'Butuh '+(down.status==='dead'?'defibrillator terisi.':'perban.'));return false}
  const item=w.items.filter(i=>dist(p,i)<4&&Math.abs((i.level||0)-(p.level||0))<2.0).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(item){if(slots(p)+SLOT[item.type]<=4)p.bag.push(item);else if(!p.hand&&SLOT[item.type]===1)p.hand=item;else{note(p,'Inventori penuh. Tekan G untuk menaruh barang.');return false}w.items=w.items.filter(i=>i.id!==item.id);note(p,LABEL[item.type]+' diambil.');return true}
  if(nearTower(p))return action(w,id,'install',null,sites);note(p,'Dekati barang, tower, atau kendaraan.');return false;
 }
 if(key==='use'){
  const i=getItem(p);if(!i){note(p,'Pilih barang terlebih dahulu.');return false}
  if(i.type==='bandage'){p.bleed=0;remove(p,i);note(p,'Pendarahan berhenti.');return true}
  if(i.type==='medkit'&&w.medCharges>0){w.medCharges--;p.health=100;p.injury=false;p.bleed=0;if(!w.medCharges)remove(p,i);note(p,'Darah pulih.');return true}
  if(i.type==='large'&&w.defibCharge<3&&p.bag.some(a=>a.type==='defib')){w.defibCharge=3;remove(p,i);note(p,'Defibrillator terisi.');return true}
  if(i.type==='small'){p.uvPower=100;remove(p,i);note(p,'Baterai kecil diganti.');return true}
  if(i.type==='lighter'){if(p.lighterId===i.id){p.lighterId=null;note(p,'Korek dimatikan.');return true}if((i.fuel??300)<=0){note(p,'Bensin korek habis.');return false}p.lighterId=i.id;note(p,'Korek menyala. Q pada korek untuk mematikan.');return true}
  if(i.type==='dynamite'){const blast={id:'b'+w.nextId++,x:clamp(p.x-Math.sin(p.yaw)*22,-1490,1490),z:clamp(p.z-Math.cos(p.yaw)*22,-1490,1490),life:1.1};w.blasts.push(blast);remove(p,i);for(const e of w.enemies)if(dist(e,blast)<150){e.fear=18;e.fearX=blast.x;e.fearZ=blast.z;e.interest=0;}note(p,'Ledakan! Ratap takut pada suara keras.');return true}
  if(i.type==='decoy'){w.decoys.push({x:p.x-Math.sin(p.yaw)*48,z:p.z-Math.cos(p.yaw)*48,life:65});remove(p,i);note(p,'Pemikat audio aktif. Segera menjauh.');return true}
  if(i.type==='wood'||i.type==='charcoal'){let lighter=p.bag.find(a=>a.type==='lighter'&&(a.fuel??300)>0)||(p.hand?.type==='lighter'&&(p.hand.fuel??300)>0?p.hand:null),ember=w.fire.find(f=>dist(f,p)<4&&f.life>0);if(!lighter&&!ember){note(p,'Butuh korek atau bara.');return false}if(lighter){lighter.fuel=Math.max(0,(lighter.fuel??300)-5);if(!lighter.fuel&&p.lighterId===lighter.id)p.lighterId=null}w.fire.push({x:p.x+2,z:p.z+2,life:i.type==='wood'?90:24});remove(p,i);note(p,'Api menyala. Waspadai panas.');return true}
  if(i.type==='uv')return action(w,id,'uv',null,sites);
  note(p,'Barang ini digunakan di tower atau untuk menolong teman.');return false
 }
 return false;
}
function tick(w,dt,sites){
 if(w.phase==='won'||w.phase==='lost')return;w.elapsed+=dt;
 w.blasts=w.blasts.filter(f=>(f.life-=dt)>0);w.fire=w.fire.filter(f=>(f.life-=dt)>0);w.decoys=w.decoys.filter(f=>(f.life-=dt)>0);
 const players=Object.values(w.players),alive=players.filter(p=>p.status==='alive');
 for(const p of players){
  if(p.status==='down'){p.downTime+=dt;if(p.shock>0){p.shock-=dt;if(p.shock<=0){p.status='alive';p.health=40}}else if(p.downTime>45)p.status='dead';continue}
  if(p.status!=='alive'){p.lighterId=null;continue;}
  const lit=litLighter(p);if(lit){lit.fuel=Math.max(0,(lit.fuel??300)-dt);if(!lit.fuel){p.lighterId=null;note(p,'Bensin korek habis.')}}else p.lighterId=null;
  if(p.moving&&!p.hidden)p.hidden=false;
  let warm=w.fire.some(f=>dist(f,p)<7),cover=nearCover(p,sites)&&p.hidden; p.cold=clamp(p.cold+dt*(warm?-13:lit?-.8:cover?-.8:p.run?.12:.6),0,100);p.heat=clamp(p.heat+dt*(warm?8:lit?2:p.run?3:-1.7),0,100);
  if(p.cold>89)p.health-=dt*1.3;if(p.bleed>0){p.bleed=Math.max(0,p.bleed-dt);p.health-=dt*.6}
  if(p.shock>0)p.shock=Math.max(0,p.shock-dt);
  if(p.uv){p.uvPower=Math.max(0,p.uvPower-dt*.65);if(!p.uvPower)p.uv=false}
  if(p.radio)p.radioTime+=dt;else p.radioTime=0;
  for(const e of w.hazards)if(dist(e,p)<1.2&&p.shock===0){p.shock=e.big?12:3;p.health-=e.big?8:2;if(e.big){p.status='down';p.downTime=0;note(p,'Tersengat kabel utama.');}}
  if(p.health<=0){p.health=0;p.status='down';p.downTime=0;}
 }
 for(const e of w.enemies){
  e.fear=Math.max(0,(e.fear||0)-dt);e.cooldown=Math.max(0,e.cooldown-dt);e.interest=Math.max(0,e.interest-dt);
  let nearest=null,score=0;
  for(const p of alive){
   if(p.status!=='alive')continue;let d=dist(e,p);
   // Audio sensitivity: walking is quieter, sprint and radio carry far.
   const audible=(p.radio?130:0)+(p.run?95:p.moving?47:0);
   let v=audible-d*.63-(p.hidden&&!p.radio?60:0);
   if(v>score&&d<220){score=v;nearest=p;}
  }
  let target=nearest,mode=nearest?'hunt':'patrol';
  if(nearest){e.interest=15;e.lastX=nearest.x;e.lastZ=nearest.z;}
  const decoy=w.decoys.filter(f=>dist(f,e)<250).sort((a,b)=>dist(a,e)-dist(b,e))[0];
  if(decoy){target=decoy;mode='lured';}
  else if(w.phase==='signal'){target=RADIO_SITE;mode='tower';}
  else if(!target&&e.interest>0){target={x:e.lastX,z:e.lastZ};mode='investigate';}
  if(e.fear>0){let a=e.x-e.fearX,b=e.z-e.fearZ,d=Math.hypot(a,b);if(d<.01){a=1;b=0;d=1}target={x:e.x+a/d*80,z:e.z+b/d*80};mode='flee';e.interest=0;}
  if(!target)target={x:e.homeX+Math.sin(w.elapsed*.045)*45,z:e.homeZ+Math.cos(w.elapsed*.045)*45};
  e.mode=mode;let a=target.x-e.x,b=target.z-e.z,d=Math.hypot(a,b),speed=mode==='flee'?10.4:mode==='patrol'?2.2:mode==='investigate'?3.5:7.1;
  if(d>.5){e.x=clamp(e.x+a/d*Math.min(d,dt*speed),-1490,1490);e.z=clamp(e.z+b/d*Math.min(d,dt*speed),-1490,1490);e.angle=Math.atan2(-a,-b)}
  for(const p of alive)if(p.status==='alive'&&dist(e,p)<3.4&&e.cooldown===0&&e.fear<=0){p.health-=30;p.bleed=45;p.injury=true;e.cooldown=3;note(p,e.name+' menyerang!');if(p.health<=0){p.health=0;p.status='down';p.downTime=0;}}
 }
 if(w.phase==='signal'){let e=w.enemies[0];if(dist(e,RADIO_SITE)>30)w.signal+=dt;else w.signal=Math.max(0,w.signal-dt*.2);if(w.signal>=30){w.signal=30;w.phase='evac';for(const p of alive)note(p,'Bantuan tiba! Lari ke kendaraan evakuasi.');}}
 if(w.phase==='evac'){w.evacTime=Math.max(0,w.evacTime-dt);if(w.evacTime===0)for(const p of players)if(p.status!=='escaped')p.status='dead'}
 if(players.every(p=>['escaped','dead'].includes(p.status)))w.phase=players.some(p=>p.status==='escaped')?'won':'lost';
 if(players.length===1&&players[0].status==='down'&&players[0].shock<=0){let p=players[0];p.status='alive';p.x=p.z=0;p.level=0;p.health=100;p.cold=0;p.heat=0;p.bleed=0;p.injury=false;p.shock=0;note(p,'Kembali ke checkpoint tower.')}
}
const api={game,person,addPlayer,action,tick,slots,SLOT,LABEL,NEED,dist,nearTower,nearCover,getItem,litLighter,interference,screenStatic,proximity,warningStrength};
if(typeof module!=='undefined')module.exports=api;else root.TaigaCore=api;
})(typeof window!=='undefined'?window:globalThis);
