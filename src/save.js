// Solo progress lives in this browser only. Accounts and rooms (online.js) never touch it.
const SAVE_KEY='taigaSolo',SAVE_VERSION=1;
// A save only fits the map it was made on: moved cabins would leave items and players inside walls.
// False cabins are left out: each save lists its own (world.falseCabins).
const mapKey=legacy=>JSON.stringify([sites.map(s=>[s[0],s[1],s.type]),sites.flatMap(s=>s.doors.filter(d=>!legacy||s.type!=='armory'||d.kind!=='gate').map(d=>d.id))]).split('').reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,7);const saveMap=mapKey(false),legacyMap=mapKey(true);
// Only a round that started as solo may replace the saved one, so hosting friends never erases it.
let soloRun=false,saveFailed=false;
function readSave(){
 try{
  const s=JSON.parse(localStorage.getItem(SAVE_KEY)),w=s?.world,p=w?.players?.host;
  if(s?.v!==SAVE_VERSION||![saveMap,legacyMap].includes(s.map)||!p||!['search','signal','evac'].includes(w.phase))return null;
  if(![p.x,p.z,p.health,w.elapsed,w.seed].every(Number.isFinite)||![w.items,p.bag,w.enemies].every(Array.isArray))return null;
  return s;
 }catch{return null}
}
function saveProgress(){
 if(!gameStarted||!soloRun||!isHost||Object.keys(session.players).length>1)return false;
 try{
  if(['won','lost'].includes(session.phase)){localStorage.removeItem(SAVE_KEY);return false}
  syncLocal();session.terrainRevision=32;
  localStorage.setItem(SAVE_KEY,JSON.stringify({v:SAVE_VERSION,map:saveMap,world:session,stamina,tired,worldTime}));
  saveFailed=false;return true;
 }catch{if(!saveFailed){saveFailed=true;lp().notice='Browser ini tidak mengizinkan penyimpanan. Progres hilang saat halaman ditutup.'}return false}
}
function checkpoint(){if(saveProgress())lp().notice='Pulih. Checkpoint tersimpan di browser ini.'}
function loadProgress(s){
 TaigaCabins.migrateTerrainSave(s.world);
 const old=session.players,fresh=core.game(sites,s.world.seed);
 session={...fresh,...s.world,keySite:s.world.keySite,falseCabins:s.world.falseCabins,specialLoot:s.world.specialLoot,weaponLoot:s.world.weaponLoot,players:{host:{...fresh.players.host,...s.world.players.host,name:old.host.name,moving:false,run:false}}};
 // Friends who already joined from the menu come along; the round then counts as co-op and is not saved.
 for(const id of Object.keys(old))if(peers.has(id))core.addPlayer(session,id).name=old[id].name;
 session.evacArrival=s.world.evacArrival??(s.world.phase==='evac'?TaigaRescue.ARRIVAL:0);
 const p=session.players.host;
 // Operator powers do not outlive the page.
 if(p.flying)Object.assign(p,spotNear(p.x,p.z));delete p.god;delete p.flying;delete p.speed;
 x=p.x;z=p.z;watchY=p.level||0;yaw=p.yaw||0;pitch=p.pitch||0;flashOn=!!p.flashlight;
 core.arrange(session);
 // Clearings can move trees between versions; never resume inside one.
 if(!clearAt(x,z)&&!clearAt(x+.4,z)&&!clearAt(x-.4,z)&&!clearAt(x,z+.4)&&!clearAt(x,z-.4)){const q=spotNear(x,z);x=p.x=q.x;z=p.z=q.z;watchY=p.level=q.level}
 stamina=Number.isFinite(s.stamina)?s.stamina:100;tired=!!s.tired;worldTime=Number.isFinite(s.worldTime)?s.worldTime:0;air=0;fly=null;
}
const enterForest=get('start').onclick;let askNew=false;
function showSave(){
 const s=readSave(),w=s?.world;get('continue').hidden=!s;get('start').textContent=s?'Mulai baru':'Masuk hutan';askNew=false;
 get('saveInfo').textContent=s?'Progres tersimpan: '+Object.values(w.installed).reduce((a,b)=>a+b,0)+'/7 komponen terpasang · '+Math.max(1,Math.round(w.elapsed/60))+' menit bermain':'Progres solo tersimpan otomatis di browser ini';
}
get('continue').onclick=()=>{const s=isHost&&readSave();if(s){loadProgress(s);soloRun=true}enterForest()};
get('start').onclick=()=>{
 const saved=isHost&&readSave(),shared=!isHost||room||pending||peers.size;
 if(saved&&!shared&&!askNew){askNew=true;get('start').textContent='Tekan lagi · progres lama dihapus';return}
 soloRun=!saved||!shared;enterForest();saveProgress();
};
const retryRound=get('retry').onclick;get('retry').onclick=()=>{if(!room&&!pending&&!peers.size)soloRun=true;retryRound();saveProgress()};
setInterval(saveProgress,5000);
addEventListener('pagehide',saveProgress);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveProgress()});
showSave();
