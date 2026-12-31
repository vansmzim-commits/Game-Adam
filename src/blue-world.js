// SCP-860 "Blue Key": a reusable key that opens a portal to a private copy of the map under a blue sky.
// player.blue holds the player's own id while they are away. Items, fires, decoys and blasts made there carry the
// same tag, so nothing and nobody from the normal world can be seen, reached or hurt from the other side.
// Both worlds share coordinates: crossing a portal never moves the player. Pure rules, no Three.js.
(function(root){
const KEY='key860';
const PORTAL={life:30,ahead:[3,2.4,1.8],touch:1.25,clear:2.2};
// The Guardian first circles at a distance, comes closer the longer a player stays, then charges.
const BEAST={arrive:20,spawn:75,ring:46,close:.55,charge:16,walk:4.4,catchUp:9.5,run:8.4,flee:10.4,damage:25,reach:2.4,rest:8};
function create({cabins,dist,clamp,rng,note,inBeam,litLighter,blast}){
 const same=(a,b)=>(a?.blue||null)===(b?.blue||null);
 const realm=(w,o)=>o?.blue&&w.blue?.[o.blue]||null;
 const doors=(w,o)=>realm(w,o)?.doors||w.doors;
 const apart=(w,a,b)=>cabins.separated(a.x,a.z,b.x,b.z,doors(w,a),a.level||0);
 const where=q=>'X '+Math.round(q.x)+' Z '+Math.round(q.z);
 // Neighbouring seeds must not pick neighbouring cabins, so mix the bits first.
 const scramble=n=>{for(let i=0;i<2;i++)n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0};
 // One key per round on the last, always free, spot of a cabin. Rounds saved before the key existed get theirs here too.
 function ensureKey(w){
  if(w.keySite)return;
  const list=cabins.sites.slice(1).filter(s=>s.type!=='false'),site=list[scramble(w.seed^0x860b1e)%list.length];
  w.keySite=site.id;w.items.push({id:KEY,type:KEY,...cabins.spots(site).at(-1)});
 }
 function open(w,p){
  const here=realm(w,p);
  if(here){note(p,'Kunci diam di dunia ini. Portal pulang ada di '+where(here.portal)+' ('+Math.round(dist(p,here.portal))+' m).');return false}
  if((p.level||0)>3||p.flying){note(p,'Portal hanya bisa dibuka di atas tanah.');return false}
  for(const d of PORTAL.ahead){
   const q={x:p.x-Math.sin(p.yaw)*d,z:p.z-Math.cos(p.yaw)*d,level:p.level||0};
   if(Math.max(Math.abs(q.x),Math.abs(q.z))>1490||cabins.blocked(q.x,q.z,.45,w.doors,q.level)||apart(w,p,q))continue;
   w.portals=(w.portals||[]).filter(a=>a.owner!==p.id);
   w.portals.push({...q,id:'g'+w.nextId++,owner:p.id,yaw:p.yaw,life:PORTAL.life});
   note(p,'Kunci biru membuka portal. Masuk sebelum tertutup.');return true;
  }
  note(p,'Tidak ada ruang untuk portal di depanmu.');return false;
 }
 function enter(w,p,gate){
  (w.blue??={})[p.id]={doors:{},time:0,portal:{x:gate.x,z:gate.z,level:gate.level,yaw:gate.yaw},beast:null};
  Object.assign(p,{blue:p.id,atPortal:true,hidden:false});
  note(p,'Dunia lain. Tidak ada temanmu di sini. Portal pulang tetap terbuka di '+where(gate)+'.');
 }
 // Coming back closes that world. Whatever was left there returns at the same place, so mission parts are never lost.
 function leave(w,p,text){
  const id=p.blue;if(!id)return false;
  for(const i of w.items)if(i.blue===id)delete i.blue;
  for(const k of ['fire','decoys','blasts'])w[k]=w[k].filter(f=>f.blue!==id);
  if(w.blue)delete w.blue[id];
  Object.assign(p,{blue:null,atPortal:true,hidden:false});if(text)note(p,text);return true;
 }
 function light(w,e,p){
  const sees=!apart(w,p,e);
  if(p.uv&&p.uvPower>0&&sees&&inBeam(p,e,40,.81))return {from:p,time:4};
  const fire=w.fire.find(f=>same(f,p)&&dist(f,e)<12);if(fire)return {from:fire,time:2.2};
  if(sees&&(p.flashlight&&inBeam(p,e,15,.87)||litLighter(p)&&dist(p,e)<4))return {from:p,time:2.2};
  return null;
 }
 function place(w,p,here){
  const r=rng(scramble(w.seed^Math.round(p.x*31+p.z*17)));
  for(let i=0;i<24;i++){const a=r()*Math.PI*2,x=p.x+Math.sin(a)*BEAST.spawn,z=p.z+Math.cos(a)*BEAST.spawn;
   if(Math.max(Math.abs(x),Math.abs(z))<1480&&!cabins.blocked(x,z,.8,here.doors,0,false))return {x,z,angle:0,side:r()<.5?-1:1,mode:'stalk',bold:0,fear:0,cooldown:0,attack:0,speed:0,blue:p.id}}
  return null;
 }
 function stalk(w,p,here,dt){
  here.time+=dt;if(here.slain||here.time<BEAST.arrive)return;
  const e=here.beast??=place(w,p,here);if(!e)return;
  for(const k of ['fear','cooldown','attack'])e[k]=Math.max(0,e[k]-dt);
  const prey=!p.hidden&&(p.level||0)<3&&!p.flying,d=dist(e,p),lit=light(w,e,p);
  // Noise and heat make it bolder, the same signs that give a player away to the Wendigo.
  e.bold=prey?e.bold+dt*(1+(p.run?.6:0)+(p.radio?.6:0)+clamp(p.heat/100,0,1)):Math.max(0,e.bold-dt*3);
  if(lit){e.fear=Math.max(e.fear,lit.time);e.fearX=lit.from.x;e.fearZ=lit.from.z;e.bold=Math.max(0,e.bold-dt*25)}
  const decoy=w.decoys.find(f=>same(f,p)&&dist(f,e)<170),ring=BEAST.ring-e.bold*BEAST.close;
  let goal,speed=BEAST.walk;e.mode='stalk';
  if(e.fear>0){const l=Math.hypot(e.x-e.fearX,e.z-e.fearZ)||1;goal={x:e.x+(e.x-e.fearX)/l*60,z:e.z+(e.z-e.fearZ)/l*60};speed=BEAST.flee;e.mode='flee'}
  else if(decoy){goal=decoy;e.mode='lured'}
  else if(prey&&ring<BEAST.charge){goal=p;speed=BEAST.run;e.mode='hunt'}
  else{const a=Math.atan2(e.x-p.x,e.z-p.z)+e.side*.35,r=Math.max(ring,BEAST.charge);goal={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r};if(d>r+25)speed=BEAST.catchUp}
  goal={level:0,...goal,x:clamp(goal.x,-1490,1490),z:clamp(goal.z,-1490,1490)};
  speed*=Math.max(.4,1-(e.legHits||0)*.2);const way=cabins.route(e,goal,here.doors),u=way.x-e.x,v=way.z-e.z,l=Math.hypot(u,v);e.speed=0;
  if(l>.3){const s=Math.min(l,dt*speed);cabins.step(e,u/l*s,v/l*s,here.doors);e.x=clamp(e.x,-1490,1490);e.z=clamp(e.z,-1490,1490);e.angle=Math.atan2(-u,-v);e.speed=speed}
  else e.angle=Math.atan2(e.x-p.x,e.z-p.z);
  if(e.mode==='hunt'&&!p.god&&e.cooldown===0&&dist(e,p)<BEAST.reach&&!apart(w,e,p)){
   p.health-=BEAST.damage*Math.max(.4,1-(e.armHits||0)*.2);p.bleed=30;Object.assign(e,{cooldown:3,attack:.5,bold:0,fear:BEAST.rest,fearX:p.x,fearZ:p.z});note(p,'Penjaga hutan biru menyerang!');
   if(p.health<=0){p.health=0;p.status='down';p.downTime=0}
  }
 }
 function explode(w,p,b){
  const here=realm(w,p),e=here?.beast;if(!e){note(p,'Ledakan! Tidak ada yang terkena.');return}
  const d=dist(e,b);if(d<=blast.kill){here.beast=null;here.slain=true;note(p,'Penjaga hutan biru mati. Kunjungan ini aman darinya.')}
  else if(d<blast.scare){Object.assign(e,{fear:18,fearX:b.x,fearZ:b.z,bold:0});note(p,'Ledakan! Penjaga hutan biru mundur.')}
  else note(p,'Ledakan! Tidak ada yang terkena.');
 }
 function tick(w,dt){
  w.portals=(w.portals||[]).filter(g=>(g.life-=dt)>0);
  for(const p of Object.values(w.players)){
   if(p.blue&&!realm(w,p)){p.blue=null}
   if(p.blue&&p.status==='alive')stalk(w,p,realm(w,p),dt);
   // Nobody can be helped over there, so a fallen player drops back to where friends can reach them.
   if(p.status!=='alive'){leave(w,p,'Kamu tumbang dan terlempar kembali ke dunia asal.');continue}
   const here=realm(w,p),gates=here?[here.portal]:w.portals,at=r=>gates.find(g=>dist(p,g)<r&&Math.abs((p.level||0)-(g.level||0))<1.5);
   // Step away from a portal once before it can carry the player again.
   if(p.atPortal){if(!at(PORTAL.clear))p.atPortal=false;continue}
   const gate=at(PORTAL.touch);if(!gate)continue;
   if(here)leave(w,p,'Kamu kembali ke dunia asal.');else enter(w,p,gate);
  }
 }
 return {KEY,same,realm,doors,ensureKey,open,enter,leave,explode,tick};
}
const api={create};if(typeof module!=='undefined')module.exports=api;else root.TaigaBlue=api;
})(typeof window!=='undefined'?window:globalThis);

