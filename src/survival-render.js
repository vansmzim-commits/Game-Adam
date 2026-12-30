// Scene bridge: all gameplay state is managed by the pure survival core.
const core=TaigaCore;let session=core.game(sites),localId='host',isHost=true,gameStarted=false,uiTimer=0,netOpen=false,dialogOpen=false,roundFinished=false,noticeText='',noticeUntil=0;
const entities=new Map(),enemyMeshes=[],remotes=new Map(),fires=new Map(),decoyMeshes=new Map();
const itemsMat={fuse:mat(0xc4dfe5),cable:mat(0xe39745),large:mat(0x407b9a),small:mat(0xa6b7cf),bandage:mat(0xf2e4dd),medkit:mat(0xa9454b),defib:mat(0x31827e),lighter:mat(0xcf9e4e),wood:mat(0x70503b),charcoal:mat(0x353235),uv:mat(0x803bc8),decoy:mat(0xaabb7c)};
const iconMat=new T.MeshBasicMaterial({color:0xe6b96d}),hazardMat=new T.MeshBasicMaterial({color:0x9de9ff});
const itemShapes={fuse:new T.CylinderGeometry(.13,.13,.6,7),cable:new T.TorusGeometry(.27,.08,5,10),large:new T.BoxGeometry(.6,.4,.35),small:new T.CylinderGeometry(.1,.1,.35,7),bandage:new T.CylinderGeometry(.18,.18,.24,8),medkit:new T.BoxGeometry(.55,.35,.35),defib:new T.BoxGeometry(.65,.48,.4),lighter:new T.BoxGeometry(.15,.3,.10),wood:new T.CylinderGeometry(.14,.17,.82,6),charcoal:new T.CylinderGeometry(.13,.17,.65,5),uv:new T.CylinderGeometry(.12,.12,.6,7),decoy:new T.BoxGeometry(.35,.4,.34)};
function itemModel(i){let g=new T.Group(),m=new T.Mesh(itemShapes[i.type],itemsMat[i.type]);m.position.y=.3;if(['fuse','wood','charcoal','uv'].includes(i.type))m.rotation.z=Math.PI/2;g.add(m);let diamond=new T.Mesh(new T.OctahedronGeometry(.11),iconMat);diamond.position.y=.85;g.add(diamond);S.add(g);return g;}
const stoneMat=mat(0x353c46),darkMat=mat(0x202a36),eyeMat=new T.MeshBasicMaterial({color:0xa1e1e2}),violetMat=new T.MeshBasicMaterial({color:0xc190ff}),emberMat=new T.MeshBasicMaterial({color:0xff9860});
function enemyModel(id){let g=new T.Group(),limbs=[],limb=(x,y,z,sz=1)=>{let joint=node(g,x,y,z);part(joint,cyl(.12,.24,1.45*sz),darkMat,0,-.7*sz,0,sz,1,sz);part(joint,round,stoneMat,0,-1.35*sz,-.13,.22*sz,.18*sz,.36*sz);limbs.push(joint);return joint};
 if(id===0){ // Gema: shell-backed hexapod with a resonating hollow thorax
  part(g,round,stoneMat,0,2.6,0,1.05,.86,1.4);part(g,new T.TorusGeometry(.65,.2,6,12),darkMat,0,2.7,-.95);part(g,round,eyeMat,0,2.8,-1.08,.24,.24,.09);
  for(let side of [-1,1])for(let k=0;k<3;k++){let l=limb(side*.83,2.3,-.8+k*.8,1.45);l.rotation.z=side*.27}
 }else if(id===1){ // Bara: broad crawling beast, glowing cracks instead of eyes
  part(g,round,darkMat,0,1.65,.1,.82,.72,1.5);part(g,round,stoneMat,0,1.53,-1.0,.55,.46,.6);
  for(let i=0;i<5;i++)part(g,round,emberMat,0,2.12-i*.04,-.7+i*.31,.13,.1,.30);
  for(let side of [-1,1])for(let k=0;k<2;k++)limb(side*.58,1.53,-.67+k*1.4,1);
 }else{ // Retak: upright, forked carapace and long segmented limbs
  part(g,round,darkMat,0,2.2,0,.5,1,.42);part(g,round,stoneMat,0,3.02,-.05,.71,.5,.42);part(g,round,violetMat,0,2.93,-.45,.12,.17,.06);
  for(let side of [-1,1]){limb(side*.25,1.85,0,1.22);let l=limb(side*.57,2.8,0,1.35);l.rotation.z=side*.38;part(g,cyl(.02,.16,.62),stoneMat,side*.38,3.48,0).rotation.z=side*-.4}
 }S.add(g);return {g,limbs};}
session.enemies.forEach(e=>enemyMeshes.push(enemyModel(e.id)));
const evacMesh=new T.Group(),carMat=mat(0x40565b),windowMat=mat(0x799aaa);
part(evacMesh,block,carMat,0,.8,0,2.5,1.2,4.5);part(evacMesh,block,windowMat,0,1.7,.40,2.15,.8,2.25);for(let side of [-1,1])for(let zz of [-1.4,1.4])part(evacMesh,cyl(.47,.47,.35),boot,side*1.25,.48,zz).rotation.z=Math.PI/2;
for(let side of [-1,1])part(evacMesh,block,eyeMat,side*.84,.9,-2.28,.45,.26,.05);S.add(evacMesh);evacMesh.visible=false;
const gen=new T.Group();part(gen,block,mat(0x3c534e),0,.52,0,1.6,1.03,.8);part(gen,block,eyeMat,0,.74,-.42,.5,.25,.025);gen.position.set(3,h(3,0),0);S.add(gen);
const npc=new T.Group();part(npc,round,mat(0x9d7863),0,1.7,0,.17,.22,.16);part(npc,block,mat(0x5e6c55),0,1.15,0,.48,.65,.3);for(let side of [-1,1]){part(npc,cyl(.1,.13,.7),pants,side*.13,.5,0);part(npc,cyl(.08,.10,.64),coat,side*.33,1.05,0)}S.add(npc);
for(const e of session.hazards){const g=new T.Group();part(g,new T.TorusGeometry(.6,.055,5,10),hazardMat,0,.05,0).rotation.x=-Math.PI/2;part(g,block,hazardMat,0,.08,0,1.3,.04,.09);g.position.set(e.x,h(e.x,e.z),e.z);S.add(g)}
let signalBeacon=new T.Mesh(new T.OctahedronGeometry(.5),eyeMat);signalBeacon.position.set(0,34,0);S.add(signalBeacon);
let toneContext=null,toneTimer=0;function beep(freq=280,vol=.04,duration=.11){try{toneContext??=new (window.AudioContext||window.webkitAudioContext)();if(toneContext.state==='suspended')toneContext.resume();let osc=toneContext.createOscillator(),gain=toneContext.createGain();osc.type='triangle';osc.frequency.value=freq;gain.gain.setValueAtTime(vol,toneContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,toneContext.currentTime+duration);osc.connect(gain);gain.connect(toneContext.destination);osc.start();osc.stop(toneContext.currentTime+duration)}catch{}}
function lp(){return session.players[localId]||session.players.host}
function syncLocal(){let p=lp();p.x=x;p.z=z;p.yaw=yaw;p.run=running;p.moving=!!(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||dx||dz)}
function movementScale(){if(!gameStarted)return 1;const p=lp();return p.status!=='alive'||p.hidden?0:((p.hand||p.bag.some(i=>i.type==='defib')) ? .72 : 1)*(p.injury?.68:1)*(p.shock?.48:1)}
function gameplayAction(key,arg){if(!gameStarted||roundFinished)return;syncLocal();if(isHost){core.action(session,localId,key,arg,sites)}else sendAction(key,arg);beep(350,.06,.025);uiTimer=0;renderHUD();}
function selectedName(p){return core.LABEL[core.getItem(p)?.type]||'Kosong'}
function nearestItem(p){return session.items.filter(i=>core.dist(p,i)<4).sort((a,b)=>core.dist(p,a)-core.dist(p,b))[0]}
function renderHUD(){
 const p=lp();get('survivalHud').hidden=!gameStarted;get('hp').value=p.health;get('temp').value=p.cold;get('heat').value=p.heat;
 get('condition').textContent=[p.bleed>0?'Pendarahan':'',p.injury?'Cedera':'',p.shock>0?'Tersengat':'',p.uv?'UV '+Math.round(p.uvPower)+'%':'',p.hidden?'Sembunyi':'',p.status!=='alive'?p.status.toUpperCase():''].filter(Boolean).join(' · ');
 get('parts').textContent='Sekring '+session.installed.fuse+'/3 · Kabel '+session.installed.cable+'/3 · Baterai '+session.installed.large+'/1';
 get('objective').textContent=session.phase==='search'?'Cari komponen di sekitar kabin. T untuk pasang di tower.':session.phase==='signal'?'Jauhkan Gema dari tower · sinyal '+Math.floor(session.signal)+'/30 dtk':session.phase==='evac'?'Kendaraan tiba · '+Math.round(core.dist(p,session.evac))+' m · '+Math.ceil(session.evacTime)+' dtk. Tekan E saat dekat.':session.phase==='won'?'Evakuasi berhasil.':'Ronde berakhir.';
 let inv=get('inventory');inv.replaceChildren();let idx=0;for(let i=0;i<p.bag.length;i++){let item=p.bag[i],slot=document.createElement('div');slot.className='slot'+(i===p.selected?' active':'');slot.style.width=(72*core.SLOT[item.type]+(core.SLOT[item.type]-1)*5)+'px';slot.textContent=core.LABEL[item.type];let k=document.createElement('b');k.textContent=(i+1)+' · '+core.SLOT[item.type]+' slot';slot.prepend(k);inv.append(slot);idx+=core.SLOT[item.type]}while(idx<4){let slot=document.createElement('div');slot.className='slot';slot.textContent='—';inv.append(slot);idx++}if(p.hand){let slot=document.createElement('div');slot.className='slot hand'+(p.selected===p.bag.length?' active':'');slot.textContent='5 · Tangan: '+core.LABEL[p.hand.type];inv.append(slot)}
 let item=nearestItem(p),hint='';let peer=Object.values(session.players).find(a=>a.id!==localId&&['dead','down'].includes(a.status)&&core.dist(a,p)<3);
 if(session.phase==='evac'&&core.dist(p,session.evac)<5)hint='E · Naik kendaraan';else if(peer)hint='E · Tolong teman';else if(item)hint='E · Ambil '+core.LABEL[item.type];else if(core.nearTower(p))hint='T · Pasang komponen  |  B · Tidur';
 else if(core.dist(p,session.npc)<5)hint='N · Bicara';else if(core.nearCover(p,sites))hint='H · Bersembunyi';get('hint').hidden=!hint;get('hint').textContent=hint;
 if(p.notice!==noticeText){noticeText=p.notice;noticeUntil=performance.now()+5000}get('notice').textContent=performance.now()<noticeUntil?p.notice:'Q pakai · G taruh · X radio · U UV · H sembunyi · P co-op';
 let danger=Math.min(...session.enemies.map(e=>core.dist(e,p)));get('danger').style.opacity=danger<23?Math.max(0,1-danger/23)*.55:0;get('frost').style.opacity=Math.max(0,(p.cold-35)/65)*.75;
 get('radioInfo').hidden=!p.radio;
 if(p.radio){let nearest=sites.map(([x,z])=>({x,z})).sort((a,b)=>core.dist(a,p)-core.dist(b,p))[0],gema=session.enemies[0],target=core.dist(gema,p)<50?gema:nearest,d=core.dist(target,p),heading=Math.atan2(target.x-p.x,-(target.z-p.z)),degrees=Math.round(((heading+p.yaw)*180/Math.PI+360)%360);get('radioInfo').textContent=d<16&&target===gema?'RADIO TERGANGGU · GETARAN':'Radio '+Math.max(1,Math.round(100/(1+d/25)))+'% · arah '+degrees+'°'+(p.radioTime>8&&!p.moving?' · ⚠ BERGERAK':'');}
 if(p.status==='escaped'||session.phase==='won'||session.phase==='lost'){get('retry').disabled=!['won','lost'].includes(session.phase);if(!roundFinished){roundFinished=true;document.exitPointerLock?.();get('endScreen').hidden=false;get('endTitle').textContent=p.status==='escaped'?'EVAKUASI BERHASIL':'RONDE SELESAI';get('endText').textContent=p.status==='escaped'?'Kamu berhasil keluar dari hutan.':'Kamu tertinggal di hutan.';}}
}
function syncModels(){
 const visible=new Set();for(const item of session.items){if(core.dist(item,{x,z})>100)continue;visible.add(item.id);let m=entities.get(item.id);if(!m){m=itemModel(item);entities.set(item.id,m)}m.visible=true;m.position.set(item.x,h(item.x,item.z),item.z)}for(const [id,m] of entities){if(!visible.has(id))m.visible=false}
 for(const e of session.enemies){const m=enemyMeshes[e.id];m.g.visible=core.dist(e,{x,z})<180;m.g.position.set(e.x,h(e.x,e.z),e.z);m.g.rotation.y=e.angle;for(let i=0;i<m.limbs.length;i++)m.limbs[i].rotation.x=Math.sin(session.elapsed*4+i*Math.PI)*.24}
 evacMesh.visible=session.phase==='evac'||session.phase==='won';evacMesh.position.set(session.evac.x,h(session.evac.x,session.evac.z),session.evac.z);
 npc.visible=core.dist(session.npc,{x,z})<100;npc.position.set(session.npc.x,h(session.npc.x,session.npc.z),session.npc.z);
 signalBeacon.visible=session.phase==='signal'||session.phase==='evac';signalBeacon.scale.setScalar(1+Math.sin(session.elapsed*5)*.2);
 function effects(list,store,type){const seen=new Set();for(let f of list){const key=f.x.toFixed(1)+':'+f.z.toFixed(1);seen.add(key);let m=store.get(key);if(!m){m=new T.Group();let color=type==='fire'?emberMat:eyeMat;part(m,new T.ConeGeometry(.52,1.2,6),color,0,.5,0);let l=new T.PointLight(type==='fire'?0xff8a3a:0xa9dfff,20,12);l.position.y=.7;m.add(l);S.add(m);store.set(key,m)}m.position.set(f.x,h(f.x,f.z),f.z);m.visible=true;m.scale.y=1+Math.sin(session.elapsed*11)*.12;}for(let [key,m] of store)if(!seen.has(key)){S.remove(m);store.delete(key)}}
 effects(session.fire,fires,'fire');effects(session.decoys,decoyMeshes,'decoy');
 for(let p of Object.values(session.players))if(p.id!==localId){let g=remotes.get(p.id);if(!g){g=new T.Group();part(g,round,mat(0xbb9276),0,1.73,0,.17,.21,.16);part(g,block,mat(0x576d73),0,1.17,0,.5,.65,.3);for(let s of [-1,1]){part(g,cyl(.1,.13,.76),pants,s*.14,.48,0);part(g,cyl(.09,.11,.65),coat,s*.34,1.1,0)}S.add(g);remotes.set(p.id,g)}g.visible=p.status!=='escaped';g.position.set(p.x,h(p.x,p.z),p.z);g.rotation.y=p.yaw;g.rotation.z=p.status==='alive'?0:Math.PI/2;}
}
function survivalTick(dt){
 if(!gameStarted)return;
 let p=lp();syncLocal();if(isHost){core.tick(session,dt,sites);p=lp();x=p.x;z=p.z}else netSendMotion(p,dt);
 if(p.status!=='alive'||p.hidden){keys={};dx=dz=0;fly=null;air=0;}
 if(p.uv){torch.color.set(0x9f68ff);torch.intensity=150;torch.visible=true}else{torch.color.set(0xd2e4ff);torch.intensity=160}
 toneTimer-=dt;if(p.radio&&toneTimer<=0){toneTimer=.7+Math.min(...sites.map(([a,b])=>Math.hypot(x-a,z-b)))/120;beep(210+Math.max(0,90-toneTimer*30),.035,.09)}
 syncModels();uiTimer-=dt;if(uiTimer<=0){uiTimer=.12;renderHUD()}
 if(isHost)netBroadcast(dt);
}
function startSurvival(){gameStarted=true;get('survivalHud').hidden=false;renderHUD();syncModels()}
function newRound(){if(!isHost){location.reload();return}const ids=Object.keys(session.players);session=core.game(sites);for(let id of ids)if(id!=='host')core.addPlayer(session,id);roundFinished=false;x=z=yaw=air=0;fly=null;stamina=100;tired=false;get('endScreen').hidden=true;startSurvival()}
get('retry').onclick=newRound;
for(const b of document.querySelectorAll('[data-act]'))b.onclick=()=>gameplayAction(b.dataset.act);
for(const b of document.querySelectorAll('[data-dialog]'))b.onclick=()=>{gameplayAction('dialog',b.dataset.dialog);dialogOpen=false;get('npcPanel').hidden=true;lock()};
function openNPC(){if(core.dist(lp(),session.npc)<5){dialogOpen=true;document.exitPointerLock?.();get('npcPanel').hidden=false;keys={}}}
