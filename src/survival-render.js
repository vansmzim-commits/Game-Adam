// Scene bridge: all gameplay state is managed by the pure survival core.
const core=TaigaCore;let session=core.game(sites),localId='host',isHost=true,gameStarted=false,uiTimer=0,netOpen=false,dialogOpen=false,roundFinished=false,noticeText='',noticeUntil=0;
const entities=new Map(),enemyMeshes=[],remotes=new Map(),fires=new Map(),decoyMeshes=new Map();
const propFactory=TaigaProps.create(T),gameAudio=TaigaAudio.create();
core.setRescueTerrain(h);
core.setWeaponTerrain(h,(x,y,z)=>{if(y-h(x,z)>6)return false;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of treeCells.get(cellKey(x+i*12,z+j*12))||[])if(Math.hypot(t[0]-x,t[1]-z)<(t[3]||.25))return true;return false;});
const iconMat=new T.MeshBasicMaterial({color:0xe6b96d}),hazardMat=new T.MeshBasicMaterial({color:0x9de9ff});
function itemModel(i){let g=new T.Group(),m=propFactory.model(i.type);m.scale.setScalar(1.2);g.add(m);let diamond=new T.Mesh(new T.OctahedronGeometry(.065),iconMat);diamond.position.y=.71;g.add(diamond);S.add(g);return g;}
const heldRig=new T.Group();C.add(heldRig);S.add(C);
const heldModels=new Map(),lighterLight=new T.PointLight(0xffa04a,0,5,2),flame=new T.Mesh(new T.ConeGeometry(.022,.10,5),new T.MeshBasicMaterial({color:0xffb24f}));heldRig.add(flame,lighterLight);flame.visible=false;lighterLight.position.set(-.24,-.12,-.42);
const fxSeen=new Set(),blastModels=new Map();let lastSeed=session.seed;
function held(type){if(!heldModels.has(type)){let g=propFactory.model(type);g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});heldRig.add(g);heldModels.set(type,g);}return heldModels.get(type)}
function syncHeld(p){
 const lit=core.litLighter(p),selected=core.getItem(p),type=selected?.type==='revolver'?'revolver':lit?'lighter':p.radio?'radio':p.uv?'uv':selected?.type||(flashOn?'flashlight':null);
 for(let g of heldModels.values())g.visible=false;
 heldRig.visible=!topView&&p.status==='alive'&&!roundFinished;
 if(type&&heldRig.visible){const g=held(type);g.visible=true;let scale=['medkit','defib','large','wood','charcoal'].includes(type)?.34:type==='key860'?.42:.65;g.scale.setScalar(scale);g.position.set(type==='lighter'?-.23:.22,type==='key860'?-.24:-.38,-.6);g.rotation.set(-.24,.22,Math.sin(gait)*.025*gaitBlend);if(type==='revolver'){const recoil=Math.max(0,(p.fireCooldown||0)-.30)/.35;g.scale.setScalar(.95);g.position.set(.11,-.31,-.47+recoil*.09);g.rotation.set(-recoil*.25,p.reloadId?.55:0,p.reloadId?-.65:0);const drum=g.getObjectByName('weapon-drum');if(drum)drum.rotation.z=p.reloadId?session.elapsed*5:0;}
 if(type==='lighter'){flame.position.set(-.23,-.22,-.61);lighterLight.position.copy(flame.position);}}
 flame.visible=!!lit&&heldRig.visible;flame.scale.y=.7+Math.random()*.5;lighterLight.intensity=flame.visible?7+Math.random()*3:0;
}
const stoneMat=mat(0x353c46),darkMat=mat(0x202a36),eyeMat=new T.MeshBasicMaterial({color:0xa1e1e2}),violetMat=new T.MeshBasicMaterial({color:0xc190ff}),emberMat=new T.MeshBasicMaterial({color:0xff9860});
const creatureFactory=TaigaCreatures.create(T);
const anomalyViews=new Map(),exitGlow=new T.Group(),lump=creatureFactory.fleshLump();let lastSlam=0;
const exitLight=new T.PointLight(0x488fff,12,18);exitGlow.add(exitLight);const exitGem=new T.Mesh(new T.OctahedronGeometry(.19),new T.MeshBasicMaterial({color:0x72baff}));exitGlow.add(exitGem);exitGlow.visible=false;S.add(exitGlow);lump.g.visible=false;S.add(lump.g);
session.enemies.forEach(e=>{let model=creatureFactory.models[e.id]();model.g.visible=false;S.add(model.g);enemyMeshes.push(model)});
const rescueView=TaigaRescueView.create(T,S,h);
const gen=propFactory.model('generator');gen.position.set(watchLayout.generatorX,.18+h(watchLayout.generatorX,watchLayout.generatorZ),watchLayout.generatorZ);S.add(gen);
const cyborgModel=creatureFactory.cyborg(),cyborg=cyborgModel.g;cyborg.visible=false;S.add(cyborg);
for(const e of session.hazards){const g=new T.Group();part(g,new T.TorusGeometry(.6,.055,5,10),hazardMat,0,.05,0).rotation.x=-Math.PI/2;part(g,block,hazardMat,0,.08,0,1.3,.04,.09);g.position.set(e.x,h(e.x,e.z),e.z);S.add(g)}
const beaconMat=new T.MeshStandardMaterial({color:0x471a18,emissive:0xff1108,emissiveIntensity:0,roughness:.3});
const signalBeacon=new T.Mesh(new T.SphereGeometry(.29,8,6),beaconMat);signalBeacon.position.set(watchLayout.radioX,34.35,watchLayout.radioZ);const towerRed=new T.PointLight(0xff1709,0,42,1.65);towerRed.position.copy(signalBeacon.position);S.add(signalBeacon,towerRed);
const indicator=new T.Mesh(new T.BoxGeometry(.20,.09,.025),new T.MeshBasicMaterial({color:0x162f20}));indicator.position.set(.28,.71,-.433);gen.add(indicator);
const crate=new T.Group(),crateY=h(core.CRATE.x,core.CRATE.z);crate.position.set(core.CRATE.x,crateY,core.CRATE.z);S.add(crate);const crateMat=new T.MeshStandardMaterial({color:0x52585d,roughness:.88,flatShading:true}),edgeMat=new T.MeshStandardMaterial({color:0x858e94,roughness:.72});
function crateBox(parent,x,y,z,w,hh,d,m=crateMat){const o=new T.Mesh(new T.BoxGeometry(w,hh,d),m);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o}
crateBox(crate,0,-.23,0,1.75,.32,.91);for(const a of [-1,1]){crateBox(crate,a*.84,.065,0,.10,.49,.93);crateBox(crate,0,.065,a*.43,1.73,.49,.10);crateBox(crate,a*.84,.31,0,.13,.045,.94,edgeMat);crateBox(crate,0,.31,a*.43,1.76,.045,.13,edgeMat)}
const crateLid=new T.Group();crateLid.position.set(0,.335,-.47);crate.add(crateLid);crateBox(crateLid,0,.035,.47,1.85,.09,.98);for(const x of [-.63,.63])crateBox(crateLid,x,.08,.47,.09,.022,.95,edgeMat);crateBox(crateLid,0,.075,.91,.24,.09,.07,edgeMat);
const crateContents=[];for(let i=0;i<core.CRATE_STOCK;i++){const m=propFactory.model('dynamite');m.scale.setScalar(.50);m.rotation.y=0;m.position.set(-.65+(i%8)*.18,.095,-.18+Math.floor(i/8)*.35);crate.add(m);crateContents.push(m)}
let lidAngle=0,powerSeed=null;
function syncPower(dt){
 const p=lp(),normal=!p.blue,active=core.powered(session),lit=active&&(!session.activation||session.activation.time>=3.6),crank=core.activating(session)&&session.activation.time>.18;
 crate.visible=normal;gen.visible=normal;signalBeacon.visible=normal;towerRed.visible=normal;
 indicator.material.color.setHex(active?0x91ff8a:0x162f20);gen.rotation.z=active?Math.sin(performance.now()*.062)*.008:0;
 beaconMat.emissiveIntensity=lit?5.2+Math.sin(session.elapsed*4)*.6:0;beaconMat.color.setHex(lit?0xff210e:0x471a18);towerRed.intensity=lit?85+Math.sin(session.elapsed*4)*8:0;
 const desired=core.crateOpen(session)?-1.66:0;if(powerSeed!==session.seed){powerSeed=session.seed;lidAngle=desired}lidAngle+=Math.max(-dt*2.6,Math.min(dt*2.6,desired-lidAngle));crateLid.rotation.x=lidAngle;crateContents.forEach((m,i)=>m.visible=lidAngle<-.15&&i<(session.defenseStock??core.CRATE_STOCK));
 const from=core.activating(session)&&normal?C.position:p,dist=Math.hypot(from.x-core.GENERATOR.x,from.z-core.GENERATOR.z,core.activating(session)&&normal?from.y-1:p.level||0);
 gameAudio.generator(normal&&!roundFinished&&(active||crank),dist,active?1:Math.min(1,(session.activation?.time||0)/1.25),Math.max(-1,Math.min(1,(Math.cos(yaw)*(core.GENERATOR.x-from.x)-Math.sin(yaw)*(core.GENERATOR.z-from.z))/(dist||1))));
}
function activationCamera(){
 const p=lp(),cinema=gameStarted&&!p.blue&&core.activating(session)&&!roundFinished,overlay=get('activationOverlay'),title=gameStarted&&!p.blue&&!roundFinished&&session.phase==='signal'&&!cinema&&(session.activation?.title||0)>0;
 overlay.classList.toggle('cinematic',cinema);overlay.classList.toggle('protect',title);overlay.hidden=!cinema&&!title;
 if(!cinema)return false;
 const t=session.activation.time,gx=core.GENERATOR.x,gz=core.GENERATOR.z,rx=watchLayout.radioX,rz=watchLayout.radioZ;
 if(t<2.5){C.position.set(gx-2.6+t*.20,1.55+t*.06,gz-3.0+t*.25);C.lookAt(gx,h(gx,gz)+.55,gz)}
 else{const u=Math.min(1,(t-2.5)/3.6),e=u*u*(3-2*u),y=2.7+8*e;C.position.set(rx-11+2.4*e,y,rz-14-2.2*e);C.lookAt(rx,4.0+30.35*e,rz)}
 heldRig.visible=false;torch.visible=false;nearLight.visible=false;get('survivalHud').hidden=true;get('aim').hidden=true;return true;
}

let toneContext=null,toneTimer=0;function beep(freq=280,vol=.04,duration=.11){try{toneContext??=new (window.AudioContext||window.webkitAudioContext)();if(toneContext.state==='suspended')toneContext.resume();let osc=toneContext.createOscillator(),gain=toneContext.createGain();osc.type='triangle';osc.frequency.value=freq;gain.gain.setValueAtTime(vol,toneContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,toneContext.currentTime+duration);osc.connect(gain);gain.connect(toneContext.destination);osc.start();osc.stop(toneContext.currentTime+duration)}catch{}}
const portalViews=new Map();
function lp(){return session.players[localId]||session.players.host}
function syncLocal(){let p=lp();p.x=x;p.z=z;p.level=watchY;p.yaw=yaw;p.pitch=pitch;p.flashlight=flashOn;p.run=running;p.moving=!!(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||dx||dz)}
function movementScale(){if(!gameStarted)return 1;const p=lp();return p.status!=='alive'||p.hidden||core.activating(session)?0:((p.hand||p.bag.some(i=>i.type==='defib')) ? .72 : 1)*(p.injury?.68:1)*(p.shock?.48:1)*(p.shadowSlow>0?.55:1)*(p.tacoSlow>0?.6:1)}
function gameplayAction(key,arg){if(!gameStarted||roundFinished||core.activating(session))return;gameAudio.ready();if(key==='flashlight'){flashOn=!flashOn;syncLocal();update();return}syncLocal();let done=false;if(isHost){done=core.action(session,localId,key,arg,sites);if(done&&key==='sleep')checkpoint()}else {if(key==='fire')netSendMotion(lp(),.11);sendAction(key,arg)}beep(350,.06,.025);uiTimer=0;renderHUD();return done}
// R asks twice; the core drops everything carried, then the local copy of the position follows.
function returnToTower(){if(!gameplayAction('return'))return;({x,z,yaw,level:watchY}=TaigaRescue.WATCH_SPAWN);pitch=-.08;fly=null;air=0;stamina=100;tired=false;running=false;update()}
function selectedName(p){return core.LABEL[core.getItem(p)?.type]||'Kosong'}
// Door leaves swing locally towards the state shared by the session.
const doorMats=new Map(),doorViews=TaigaCabins.doors.map(d=>{const view=TaigaCabins.doorModel(T,d,c=>{if(!doorMats.has(c))doorMats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));return doorMats.get(c)});S.add(view.g);return {...view,d,t:0,open:false}});
function syncDoors(dt){for(const v of doorViews){const open=!!core.doorsFor(session,lp())[v.d.id],near=v.d.site.live?Math.hypot(v.d.x-x,v.d.z-z):Infinity;if(open!==v.open){v.open=open;if(near<30){beep(open?95:70,.09*(1-near/30),.22);beep(open?140:52,.05*(1-near/30),.32)}}v.g.visible=near<200;const to=open?1:0;if(v.t!==to){v.t=near<200?v.t+Math.max(-dt*2.4,Math.min(dt*2.4,to-v.t)):to;v.set(v.t*v.t*(3-2*v.t))}}}
function renderHUD(){
 const p=lp();showGlobalEvent(p);get('shadowDark').style.opacity=p.shadowDark>0?'.94':'0';get('survivalHud').hidden=!gameStarted||(!p.blue&&core.activating(session));get('hp').value=p.health;get('temp').value=p.cold;get('heat').value=p.heat;
 get('condition').textContent=[p.bleed>0?'Pendarahan':'',p.injury?'Cedera':'',p.heat>70?'Kepanasan · mudah terdeteksi':'',p.shock>0?'Tersengat':'',p.tacoBoost>0?'Boost lari '+Math.ceil(p.tacoBoost)+' dtk':'',p.tacoSlow>0?'Diare '+Math.ceil(p.tacoSlow)+' dtk':'',p.shadowSlow>0?'Following Shadow':'',p.uv?'UV '+Math.round(p.uvPower)+'%':'',p.hidden?'Sembunyi':'',core.litLighter(p)?'Korek menyala · '+Math.ceil((core.litLighter(p).fuel??300)/3)+'%':'',p.status!=='alive'?p.status.toUpperCase():''].filter(Boolean).join(' · ');
 get('parts').textContent='Sekring '+session.installed.fuse+'/3 · Kabel '+session.installed.cable+'/3 · Baterai '+session.installed.large+'/1';
 const away=core.blueRealm(session,p);get('objective').textContent=core.soloTrap(session)?'DAYBREAK · Temukan kabin palsu SCP-1983. Cahaya biru: '+exitDistance(p)+' m':away?'Dunia lain · SCP-860. Portal pulang: '+Math.round(core.dist(p,away.portal))+' m, X '+Math.round(away.portal.x)+' Z '+Math.round(away.portal.z)+'. Ikuti pilar cahaya.':session.phase==='search'?'Cari komponen di dalam kabin. T untuk pasang di generator dekat menara radio.':session.phase==='signal'?(session.enemies.length?'PROTECT THE TOWER':'PROTECT THE TOWER')+' · sinyal '+Math.floor(session.signal)+'/30 dtk':session.phase==='evac'?(TaigaRescue.ready(session)?'SAR-07 mendarat · '+Math.round(core.dist(p,session.evac))+' m · '+Math.ceil(session.evacTime)+' dtk. Masuk kabin SAR-07 lalu E.':'SAR-07 menuju helipad · '+Math.ceil(TaigaRescue.ARRIVAL-session.evacArrival)+' dtk · '+Math.round(core.dist(p,session.evac))+' m'):session.phase==='won'?'Evakuasi berhasil.':'Ronde berakhir.';
 const weapon=core.getItem(p);get('weaponInfo').hidden=weapon?.type!=='revolver';get('weaponInfo').textContent=weapon?.type==='revolver'?'CALIBER  ·  '+(weapon.rounds??0)+'/6  |  Cadangan '+core.ammoCount(p)+(p.reloadId?'  ·  RELOAD…':'  ·  Klik kiri / J reload'):'';
 let inv=get('inventory');inv.replaceChildren();let idx=0;for(let i=0;i<p.bag.length;i++){let item=p.bag[i],slot=document.createElement('div');slot.className='slot'+(i===p.selected?' active':'');slot.style.width=(72*core.SLOT[item.type]+(core.SLOT[item.type]-1)*5)+'px';slot.textContent=core.LABEL[item.type]+(item.type==='lighter'?' · '+Math.ceil((item.fuel??300)/3)+'%':['ammo','revolver'].includes(item.type)?' · '+(item.rounds??0):'');let k=document.createElement('b');k.textContent=(i+1)+' · '+core.SLOT[item.type]+' slot';slot.prepend(k);inv.append(slot);idx+=core.SLOT[item.type]}while(idx<4){let slot=document.createElement('div');slot.className='slot';slot.textContent='—';inv.append(slot);idx++}if(p.hand){let slot=document.createElement('div');slot.className='slot hand'+(p.selected===p.bag.length?' active':'');slot.textContent='5 · Tangan: '+core.LABEL[p.hand.type]+(p.hand.type==='lighter'?' · '+Math.ceil((p.hand.fuel??300)/3)+'%':['ammo','revolver'].includes(p.hand.type)?' · '+(p.hand.rounds??0):'');inv.append(slot)}
 const target=core.reach(session,p);let item=target?.item,hint='';let peer=Object.values(session.players).find(a=>a.id!==localId&&core.sameWorld(a,p)&&['dead','down'].includes(a.status)&&core.dist(a,p)<3);
 if(!away&&session.phase==='evac'&&core.dist(p,session.evac)<9)hint=TaigaRescue.ready(session)?(TaigaRescue.inCabin(p,h)?'E · Duduk dan evakuasi':'Masuk lewat tangga dan pintu samping SAR-07'):'Tunggu helikopter mendarat';else if(core.crateNear(p))hint=core.crateOpen(session)?'E · Ambil dynamite · '+session.defenseStock+' tersisa':'Peti terkunci · hidupkan generator';else if(peer)hint='E · Tolong '+(peer.name||'teman');else if(!away&&beastRules.curseNear(session,p))hint='V · Vanish SCP-966';else if(target?.door)hint='E · '+(target.open?'Tutup ':'Buka ')+(target.door.kind==='gate'?'gerbang':'pintu');else if(item)hint='E · Ambil '+core.LABEL[item.type];else if(core.nearTower(p))hint='T · Pasang komponen  |  B · Istirahat di watchtower';
 else if(core.cyborgNear(session,p))hint='N · Periksa sosok misterius';else if(core.getItem(p)?.type==='key860'&&!away)hint=(session.portals||[]).some(g=>core.dist(g,p)<8)?'Masuk ke portal':'Q · Buka portal dengan kunci biru';else if(core.nearCover(p))hint='H · Bersembunyi';get('hint').hidden=!hint;get('hint').textContent=hint;
 if(p.notice!==noticeText){noticeText=p.notice;noticeUntil=performance.now()+5000}get('notice').textContent=performance.now()<noticeUntil?p.notice:'Q pakai · G taruh · X radio · U UV · H sembunyi · P co-op';
 let danger=core.eventFor(session,p)?.type==='daybreak'?Math.min(Infinity,...(session.anomalies||[]).map(e=>core.dist(e,p))):Math.min(core.proximity(session,p),beastDanger(p));get('danger').style.opacity=danger<23?Math.max(0,1-danger/23)*.55:0;get('frost').style.opacity=Math.max(0,(p.cold-35)/65)*.75;
 get('radioInfo').hidden=!p.radio&&!(p.radioJam>0);if(p.radioJam>0)get('radioInfo').textContent='GANGGUAN SCP-191 · '+Math.ceil(p.radioJam)+' s';
 if(p.radio){const strength=core.interference(session,p),nearest=sites.filter(s=>s.type!=='false').map(([x,z])=>({x,z})).sort((a,b)=>core.dist(a,p)-core.dist(b,p))[0],d=core.dist(nearest,p),heading=Math.atan2(nearest.x-p.x,-(nearest.z-p.z)),degrees=Math.round(((heading+p.yaw)*180/Math.PI+360)%360);get('radioInfo').textContent=strength>.12?'STATIC '+Math.round(strength*100)+'% · '+(strength>.65?'FREKUENSI RUSAK — BAHAYA':'Interferensi meningkat'):'Radio · arah kabin '+degrees+'°'+(p.radioTime>8&&!p.moving?' · ⚠ BERGERAK':'');}
 if(p.status==='escaped'||session.phase==='won'||session.phase==='lost'){get('retry').disabled=!['won','lost'].includes(session.phase);if(!roundFinished){roundFinished=true;syncGlobalEventAudio(null,0);showGlobalEvent(p,true);gameAudio.radio(false,0,0);gameAudio.deer(0,0,0,0);rescueView.stop();gameAudio.generator(false,0,0,0);updateInterference(0,0);heldRig.visible=false;document.exitPointerLock?.();get('endScreen').hidden=false;get('endTitle').textContent=p.transformed?'DAYBREAK — GAME OVER':p.status==='escaped'?'EVAKUASI BERHASIL':'RONDE SELESAI';get('endText').textContent=p.transformed?'T-MINUS 00:00 · Kamu berubah menjadi gumpalan daging.':p.status==='escaped'?'Kamu berhasil keluar dari hutan.':'Kamu tertinggal di hutan.';get('retry').hidden=!isHost;if(!isHost)get('endText').textContent+=' Menunggu host memulai ronde baru.';if(p.transformed){lump.g.visible=true;lump.g.position.set(p.x,walkHeight(p.x,p.z,p.level||0),p.z);C.position.set(p.x+1.9,walkHeight(p.x,p.z,p.level||0)+1.25,p.z+1.9);C.lookAt(lump.g.position.x,lump.g.position.y+.18,lump.g.position.z);R.render(S,C)}if(p.status==='escaped')recordWin();}}
}
function syncEventModels(){
 const kind=core.eventFor(session,lp())?.type,list=kind==='daybreak'?[...(session.anomalies||[]),...(session.eventCreatures||[]).filter(a=>a.kind==='malo')]:kind==='blackout'?(session.eventCreatures||[]):[],seen=new Set(list.map(a=>a.id));
 for(const a of list){let m=anomalyViews.get(a.id);if(!m){const factory={shadow:'followingShadow',headlights:'headlights',sleeper:'sleepKiller',malo:'malo',scp939:'scp939',twoface:'twoface'}[a.kind]||'anomaly';m=creatureFactory[factory]();anomalyViews.set(a.id,m);S.add(m.g)}m.g.visible=core.dist(a,{x,z})<150;m.g.position.set(a.x,a.level!=null?walkHeight(a.x,a.z,a.level):h(a.x,a.z)+TaigaCabins.floorAt(a.x,a.z,h),a.z);m.g.rotation.y=a.angle;m.animate(session.elapsed,a.speed,a.mode||'stalk',a.attack);}
 for(const [id,m] of anomalyViews)if(!seen.has(id)){S.remove(m.g);anomalyViews.delete(id);}
}
// The exit is not on the map, so the objective tells how far it is, in steps of 10 m.
function exitDistance(p){const s=TaigaCabins.site(session.soloDay.exit);return Math.max(10,Math.round(Math.hypot(s[0]-p.x,s[1]-p.z)/10)*10)}
// One model per false cabin of this round. They stand far apart, so a single pair of lights follows the nearest one.
const falseViews=[],falseLights=TaigaCabins.designs.false.parts.filter(p=>p[0]==='light').map(([,...p])=>({at:p.slice(3),l:cabinLight(p)}));
function syncFalseCabins(){
 core.arrange(session);const list=TaigaCabins.slots.filter(s=>s.live);let best=null,bestD=Infinity;
 while(falseViews.length<list.length)falseViews.push(falseCabinModel());
 falseViews.forEach((g,i)=>{const s=list[i];if(!s){g.visible=false;return}const d=Math.hypot(s[0]-x,s[1]-z);g.visible=d<260;g.position.set(s[0],s.y,s[1]);g.rotation.y=s.yaw;if(d<bestD){best=s;bestD=d}});
 if(best)for(const {at,l} of falseLights){const [u,v]=TaigaCabins.toWorld(best,at[0],at[2]);l.position.set(u,best.y+at[1],v)}
}
function syncModels(){
 syncFalseCabins();syncEventModels();const exit=core.soloTrap(session)&&TaigaCabins.site(session.soloDay.exit);exitGlow.visible=!!exit&&!lp().blue&&Math.hypot(exit[0]-x,exit[1]-z)<80;if(exitGlow.visible){const d=exit.doors[0];exitGlow.position.set(d.x,walkHeight(d.x,d.z,d.level||0)+2.2,d.z);exitLight.intensity=12+Math.sin(session.elapsed*3)*5;}if(session.slamId!==lastSlam){if(session.slamId)beep(56,.19,.28);lastSlam=session.slamId;}syncBeasts();syncBlueWorld();const me=lp(),here=f=>core.sameWorld(f,me),normal=!me.blue;
 if(lastSeed!==session.seed){for(const m of entities.values())S.remove(m);entities.clear();fxSeen.clear();lastSeed=session.seed;gameAudio.resetDeer();}
 syncHeld(lp());
 const aliveBlasts=new Set();for(const b of session.blasts.filter(here)){aliveBlasts.add(b.id);if(!fxSeen.has(b.id)){fxSeen.add(b.id);gameAudio.blast(core.dist(b,lp()));}let g=blastModels.get(b.id);if(!g){g=new T.Group();let flash=new T.Mesh(new T.IcosahedronGeometry(1.1,0),new T.MeshBasicMaterial({color:0xffbd68,transparent:true,opacity:.75}));g.add(flash);let l=new T.PointLight(0xff9c3d,120,35);g.add(l);g.userData={flash,l};S.add(g);blastModels.set(b.id,g)}g.position.set(b.x,h(b.x,b.z)+1,b.z);g.userData.flash.scale.setScalar(1+(1.1-b.life)*4);g.userData.flash.material.opacity=Math.max(0,b.life*.65);g.userData.l.intensity=b.life*100;}
 for(const [id,g] of blastModels)if(!aliveBlasts.has(id)){S.remove(g);g.userData.flash.geometry.dispose();g.userData.flash.material.dispose();blastModels.delete(id)}

 const visible=new Set();for(const item of session.items){if(!here(item)||core.dist(item,{x,z})>100)continue;visible.add(item.id);let m=entities.get(item.id);if(!m){m=itemModel(item);entities.set(item.id,m)}m.visible=true;m.position.set(item.x,walkHeight(item.x,item.z,item.level||0),item.z)}for(const [id,m] of entities){if(!visible.has(id))m.visible=false}
 enemyMeshes.forEach((m,id)=>{if(!session.enemies.some(e=>e.id===id))m.g.visible=false});
 for(const e of session.enemies){const m=enemyMeshes[e.id];if(!m)continue;m.g.visible=normal&&core.dist(e,{x,z})<500;m.g.position.set(e.x,h(e.x,e.z)+TaigaCabins.floorAt(e.x,e.z,h),e.z);m.g.rotation.y=e.angle;m.animate(session.elapsed,e.speed||0,e.mode,e.attack||0)}
 

 const c=core.ensureCyborg(session);cyborg.visible=normal&&core.dist(c,{x,z})<100;cyborg.position.set(c.x,h(c.x,c.z)+TaigaCabins.floorAt(c.x,c.z,h),c.z);cyborg.rotation.y=Math.atan2(c.x-x,c.z-z);cyborgModel.animate(session.elapsed,0,core.cyborgMood(lp()));

 function effects(list,store,type){const seen=new Set();for(let f of list.filter(here)){const key=f.x.toFixed(1)+':'+f.z.toFixed(1);seen.add(key);let m=store.get(key);if(!m){m=new T.Group();let color=type==='fire'?emberMat:eyeMat;part(m,new T.ConeGeometry(.52,1.2,6),color,0,.5,0);let l=new T.PointLight(type==='fire'?0xff8a3a:0xa9dfff,20,12);l.position.y=.7;m.add(l);S.add(m);store.set(key,m)}m.position.set(f.x,h(f.x,f.z)+(f.level||0),f.z);m.visible=true;m.scale.y=1+Math.sin(session.elapsed*11)*.12;}for(let [key,m] of store)if(!seen.has(key)){S.remove(m);store.delete(key)}}
 effects(session.fire,fires,'fire');effects(session.decoys,decoyMeshes,'decoy');
 for(const [id,g] of remotes)if(!session.players[id]){S.remove(g);remotes.delete(id)}
 for(let p of Object.values(session.players))if(p.id!==localId){let g=remotes.get(p.id);if(!g){g=remoteBody(p.name&&p.name+(isOperator(p.id)?' · Operator':''));S.add(g);remotes.set(p.id,g)}g.visible=here(p)&&p.status!=='escaped'&&!p.offline;g.position.set(p.x,walkHeight(p.x,p.z,p.level||0),p.z);g.rotation.y=p.yaw;g.rotation.z=p.status==='alive'?0:Math.PI/2;}
}
// SCP-860: open portals, the way back with its pillar of light, the Guardian, and a flash when the world changes.
let guardian=null,wasBlue=false,stepTimer=0;
const pillarMat=new T.MeshBasicMaterial({color:0x9fd0ff,transparent:true,opacity:.34,depthWrite:false,fog:false,side:T.DoubleSide});
function syncBlueWorld(){
 const p=lp(),away=core.blueRealm(session,p),gates=away?[{id:'home',...away.portal}]:session.portals||[],seen=new Set();
 for(const q of gates){
  seen.add(q.id);let v=portalViews.get(q.id);
  if(!v){const g=propFactory.model('portal'),glow=new T.PointLight(0x5a9bff,26,13,1.6);glow.position.set(0,1.4,0);g.add(glow);if(q.id==='home')part(g,cyl(.35,.55,60),pillarMat,0,30,0).castShadow=false;v={g,glow,veil:g.getObjectByName('veil'),born:session.elapsed};S.add(g);portalViews.set(q.id,v)}
  const t=session.elapsed,size=Math.min(1,Math.max(.05,(t-v.born)*2.2),q.life===undefined?1:Math.max(.05,q.life*.8));
  v.g.position.set(q.x,walkHeight(q.x,q.z,q.level||0),q.z);v.g.rotation.y=q.yaw||0;v.g.scale.set(size,size,1);v.veil.rotation.z=t*.5;v.veil.scale.setScalar(1+Math.sin(t*3)*.03);v.glow.intensity=(22+Math.sin(t*5)*5)*size;
 }
 for(const [id,v] of portalViews)if(!seen.has(id)){S.remove(v.g);portalViews.delete(id)}
 const e=away?.beast;if(e&&!guardian){guardian=creatureFactory.guardian();S.add(guardian.g)}
 if(guardian){guardian.g.visible=!!e;if(e){guardian.g.position.set(e.x,h(e.x,e.z)+TaigaCabins.floorAt(e.x,e.z,h),e.z);guardian.g.rotation.y=e.angle;guardian.animate(session.elapsed,e.speed,e.mode,e.attack)}}
 if(!!p.blue!==wasBlue){wasBlue=!!p.blue;const flash=get('blueFlash');flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go');if(gameStarted){beep(wasBlue?140:420,.12,.9);beep(wasBlue?210:280,.08,1.3)}}
}
// Heavy steps are the only warning of the Guardian: louder and quicker as it gets close.
function prowlSound(e,distance,dt){
 stepTimer-=dt;if(!e||!e.speed||distance>60||stepTimer>0)return;
 stepTimer=e.speed>6?.24:.62;beep(e.speed>6?62:48,.16*(1-distance/60),.16);
}
function remoteBody(name){const g=new T.Group();part(g,round,mat(0xbb9276),0,1.73,0,.17,.21,.16);part(g,block,mat(0x576d73),0,1.17,0,.5,.65,.3);for(let s of [-1,1]){part(g,cyl(.1,.13,.76),pants,s*.14,.48,0);part(g,cyl(.09,.11,.65),coat,s*.34,1.1,0)}if(name)g.add(nameTag(name));return g}
function nameTag(name){
 const c=document.createElement('canvas');c.width=256;c.height=48;const q=c.getContext('2d');q.font='bold 26px system-ui';q.textAlign='center';q.fillStyle='#0b1522b0';const w=Math.min(250,q.measureText(name).width+24);q.fillRect(128-w/2,4,w,40);q.fillStyle='#ffe3b5';q.fillText(name,128,33,236);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.position.y=2.25;s.scale.set(1.5,.28,1);return s;
}
let staticTimer=0;const staticCanvas=get('signalStatic'),staticCtx=staticCanvas.getContext('2d');
function updateInterference(strength,dt){
 staticCanvas.style.opacity=String(Math.min(.52,strength*.52));staticTimer-=dt;
 if(strength<=0||staticTimer>0)return;staticTimer=.15;
 const width=staticCanvas.width,height=staticCanvas.height,g=staticCtx;
 g.clearRect(0,0,width,height);for(let i=0;i<620;i++){const v=Math.random()>.52?235:22;g.fillStyle='rgba('+v+','+v+','+v+','+(.16+Math.random()*.48)+')';g.fillRect(Math.random()*width,Math.random()*height,1+Math.random()*4,1);}
 for(let i=0;i<4;i++){g.fillStyle='rgba(190,190,190,.20)';g.fillRect(0,Math.random()*height,width,1+Math.random()*2);}
}

const weaponFX=new Map(),weaponSeen=new Set();let weaponSeed=session.seed;
function syncWeaponFX(){
 if(weaponSeed!==session.seed){weaponSeed=session.seed;weaponSeen.clear();}
 const seen=new Set(),p=lp();
 for(const s of session.weaponShots||[]){if(!core.sameWorld(s,p))continue;seen.add(s.id);if(weaponSeen.has(s.id))continue;weaponSeen.add(s.id);
  const a=new T.Vector3(s.x,s.y,s.z),b=new T.Vector3(s.tx,s.ty,s.tz),g=new T.Group(),line=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:0xffc16c,transparent:true,opacity:.7}));g.add(line);
  const light=new T.PointLight(0xffb34e,18,5);light.position.copy(a);g.add(light);
  if(s.hit){const spark=new T.Mesh(new T.IcosahedronGeometry(.09,0),new T.MeshBasicMaterial({color:0xffc46d}));spark.position.copy(b);g.add(spark);}
  S.add(g);weaponFX.set(s.id,g);gameAudio.shot(core.dist(s,{x,z}));
  if(s.by===localId&&s.hit){get('weaponHit').textContent=s.dead?'✕':'×';get('weaponHit').style.color=s.dead?'#ffc371':'#fff';get('weaponHit').style.opacity='1';setTimeout(()=>get('weaponHit').style.opacity='0',300);}
 }
 for(const [id,g] of weaponFX)if(!seen.has(id)){S.remove(g);g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});weaponFX.delete(id);}
 // Bound memory while keeping current shots deduplicated.
 if(weaponSeen.size>2000){weaponSeen.clear();for(const id of seen)weaponSeen.add(id)}
}
can.addEventListener('mousedown',e=>{if(e.button===0&&document.pointerLockElement===can&&gameStarted&&!netOpen&&!dialogOpen&&!topView&&!roundFinished&&core.getItem(lp())?.type==='revolver')gameplayAction('fire');});
// The host resolves ravine injuries for both local and remote players. Flight and warps reset the tracker.
const ravineHistory=new WeakMap();
function ravineTick(dt){
 for(const p of Object.values(session.players)){
  const r=TaigaRoads.impact(ravineHistory.get(p),p,walkHeight(p.x,p.z,0),dt);ravineHistory.set(p,r.state);
  if(r.damage&&p.status==='alive'&&!p.god&&!p.flying&&!p.blue){
   p.health=Math.max(0,p.health-r.damage);p.injury=true;p.notice='Terluka setelah jatuh di jurang · -'+r.damage+' darah';
   if(!p.health){p.status='down';p.downTime=0}
  }
 }
}
function survivalTick(dt){
 if(!gameStarted)return;
 let p=lp();syncLocal();if(isHost){ravineTick(dt);core.tick(session,dt,sites);p=lp();x=p.x;z=p.z;watchY=p.level||0;if(p.status!=='alive')air=0}else netSendMotion(p,dt);
 if(p.status!=='alive'||p.hidden){keys={};dx=dz=0;fly=null;air=0;}
 if(p.uv){torch.color.set(0x9f68ff);torch.intensity=150;torch.distance=40;torch.visible=true}else{torch.color.set(0xd2e4ff);torch.intensity=160;torch.distance=62}
 const closeStatic=Math.max(core.screenStatic(session,p),p.radioJam>0?.32:0),on=p.status==='alive'&&!roundFinished;
 const beast=p.blue?null:session.enemies[0],beastDistance=core.proximity(session,p),dxBeast=beast?beast.x-p.x:0,dzBeast=beast?beast.z-p.z:0;
 const pan=beastDistance>0&&Number.isFinite(beastDistance)?(Math.cos(yaw)*dxBeast-Math.sin(yaw)*dzBeast)/beastDistance:0;
 gameAudio.radio(on&&(p.radio||closeStatic>.015),Math.max(p.radio?core.interference(session,p):0,closeStatic),dt);
 const ev=core.eventFor(session,p);gameAudio.deer(on&&!p.blue&&ev?.type!=='daybreak'?core.warningStrength(beastDistance)*(ev?.type==='storm'?.13:1):0,dt,pan,beast?.callId||0,beast?.callLeft||0);
 syncGlobalEventAudio(on?ev:null,dt);
 updateInterference(on?closeStatic:0,dt);
 prowlSound(on?core.blueRealm(session,p)?.beast:null,beastDistance,dt);

 syncPower(dt);rescueView.tick(session,p,dt,yaw,!roundFinished&&p.status==='alive');syncWeaponFX();syncDoors(dt);flakes.visible=!TaigaCabins.sheltered(x,z,watchY);syncModels();uiTimer-=dt;if(uiTimer<=0){uiTimer=.12;renderHUD()}
 if(isHost)netBroadcast(dt);
}
function startSurvival(){gameAudio.ready();rescueView.ready();gameStarted=true;get('survivalHud').hidden=false;syncPower(0);renderHUD();syncModels()}
function newRound(){if(!isHost)return;const old=session.players;session=core.game(sites);session.players.host.name=old.host.name;for(const id of Object.keys(old))if(peers.has(id))core.addPlayer(session,id).name=old[id].name;roundFinished=false;lump.g.visible=false;lastSlam=0;({x,z,yaw,level:watchY}=TaigaRescue.WATCH_SPAWN);air=0;flashOn=true;fly=null;stamina=100;tired=false;get('endScreen').hidden=true;startSurvival()}
get('retry').onclick=newRound;
for(const b of document.querySelectorAll('[data-act]'))b.onclick=()=>gameplayAction(b.dataset.act);
for(const b of document.querySelectorAll('[data-dialog]'))b.onclick=()=>{gameplayAction('dialog',b.dataset.dialog);dialogOpen=false;get('npcPanel').hidden=true;lock()};
get('npcClose').onclick=()=>{dialogOpen=false;get('npcPanel').hidden=true;lock()};
get('npcTouch').onclick=openNPC;
function openNPC(){if(!gameStarted||roundFinished||lp().status!=='alive')return;const p=lp();if(!core.cyborgNear(session,p))return;dialogOpen=true;document.exitPointerLock?.();get('npcPanel').hidden=false;keys={};dx=dz=0;const mood=core.cyborgMood(p);get('cyborgStatus').textContent='SCP-191 · '+({friendly:'Membantu',hostile:'Bermusuhan',neutral:'Netral'}[mood]);get('cyborgText').textContent=({friendly:'[Terminal] Aku dapat membantu mencari komponen.',hostile:'[Terminal] Aku tidak percaya padamu.',neutral:'[Terminal] Siapa kamu? Aku berkomunikasi lewat terminal.'}[mood]);get('cyborgStatus').textContent+=' · Baterai '+Math.min(3,p.cyborgBatteries||0)+'/3'+(p.cyborgReward?' · TR-V2.6 diterima':'');}





// Event visuals and original sound effects. Everything depends on the host snapshot.
const dayAmbience=new Audio('daybreak-ambience.mp3');dayAmbience.loop=true;dayAmbience.volume=.48;dayAmbience.preload='none';
addEventListener('pointerdown',()=>{if(!roundFinished&&core.eventActive(session)?.type==='daybreak'&&dayAmbience.paused)dayAmbience.play().catch(()=>{})});
let lastEventAudio='',thunderMark=-1,flashLeft=0,weatherCtx,weatherGain,weatherSource;
function rainAudio(on,intensity){
 try{if(on&&!weatherCtx){weatherCtx=new (window.AudioContext||window.webkitAudioContext)();const b=weatherCtx.createBuffer(1,weatherCtx.sampleRate*3,weatherCtx.sampleRate),d=b.getChannelData(0);let brown=0;for(let i=0;i<d.length;i++){const v=Math.random()*2-1;brown=(brown+.09*v)/1.09;d[i]=v*.45+brown*.8}weatherSource=weatherCtx.createBufferSource();weatherSource.buffer=b;weatherSource.loop=true;const filter=weatherCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=2000;weatherGain=weatherCtx.createGain();weatherGain.gain.value=0;weatherSource.connect(filter);filter.connect(weatherGain);weatherGain.connect(weatherCtx.destination);weatherSource.start();}
 if(weatherCtx){if(on&&weatherCtx.state==='suspended')weatherCtx.resume().catch(()=>{});weatherGain.gain.setTargetAtTime(on?.055+.02*intensity:0,weatherCtx.currentTime,.3)}
 }catch{}
}
function syncGlobalEventAudio(ev,dt){
 const kind=ev?.type||'',id=kind+':'+(ev?.id||0);if(kind==='daybreak'){if(dayAmbience.paused&&id!==lastEventAudio)dayAmbience.play().catch(()=>{});}else if(!dayAmbience.paused){dayAmbience.pause();dayAmbience.currentTime=0;}
 rainAudio(kind==='storm',ev?.intensity||0);
 if(id!==lastEventAudio){thunderMark=-1;flashLeft=0;lastEventAudio=id}
 if(kind==='storm'){const mark=Math.floor((ev.age||0)/11);if(mark!==thunderMark){if(thunderMark>=0){gameAudio.blast(105);flashLeft=.32;}thunderMark=mark;}}else flashLeft=0;
 flashLeft=Math.max(0,flashLeft-dt);get('eventFlash').hidden=kind!=='storm';get('eventFlash').style.opacity=String(flashLeft*.42);
}
function showGlobalEvent(p,forceOff=false){const ev=forceOff||roundFinished?null:core.eventFor(session,p),kind=ev?.type||'';document.body.classList.toggle('daybreak',kind==='daybreak');document.body.classList.toggle('thunderstorm',kind==='storm');get('eventBanner').hidden=!ev;get('eventRain').hidden=kind!=='storm'||TaigaCabins.sheltered(p.x,p.z,p.level||0);if(ev){const n=Math.ceil(ev.left),time=ev.soloTrap?'T-MINUS '+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'):n+' dtk';get('eventBanner').textContent=core.EVENTS[kind]+' · '+time+(kind==='daybreak'?(core.daySafe(session,p)?' · TERLINDUNGI WENDIGO / MALO':' · Cari Wendigo atau MalO'):kind==='heat'?' · Panas meningkat':kind==='radio'?' · Frekuensi terganggu':'');}}
function eventAtmosphere(){const ev=roundFinished?null:core.eventFor(session,lp()),kind=ev?.type||'',strength=ev?.intensity||0,red=kind==='daybreak'||kind==='bloodmoon';
 sky.material.uniforms.redEvent.value=red?(kind==='daybreak'?1:.56):0;S.fog.density=kind==='blizzard'?.019+.009*strength:kind==='storm'?.016+.005*strength:kind==='daybreak'?.013: .0095;
 if(red){if(kind==="daybreak"){const dir=sky.material.uniforms.sunDir.value.set(-.52,.29,-1).normalize();sky.material.uniforms.daylight.value=.78;sun.position.copy(sun.target.position).addScaledVector(dir,112);}S.fog.color.set(kind==='daybreak'?0x411010:0x291214);S.background.copy(S.fog.color);sun.color.set(0xe33524);sun.intensity=.68;ambient.color.set(0xb04b43);ambient.groundColor.set(0x3b1c1a);ambient.intensity=.48;}
 if(kind==='blackout'){for(const l of cabinLights)l.visible=false;spawnGlow.intensity=0;}for(const m of chunks)if(m.userData.cabinLightSurface)m.material.color.set(kind==='blackout'?0x171717:0xffffff);
 const blue=!!lp().blue&&!roundFinished;sky.material.uniforms.blueWorld.value=blue?1:0;
 // Cosmetic snowfall only: ordinary winter is dense, Blizzard remains visibly stronger.
 const snowCount=kind==='blizzard'?4500:kind==='storm'?0:kind==='heat'?650:kind==='daybreak'?1600:blue?900:3000;
 snow.setDrawRange(0,snowCount);
 flakes.material.size=kind==='blizzard'?.11:(kind==='daybreak'||blue)?.055:.075;
 flakes.material.opacity=kind==='blizzard'?.94:kind==='heat'?.20:kind==='daybreak'?.50:kind==='storm'?0:.82;
 flakes.material.color.set(kind==='daybreak'?0xffffff:0xc8def4);
 if(blue){S.fog.density=.0125;S.fog.color.set(0x2c62ad);S.background.copy(S.fog.color);ambient.color.set(0x86b4ff);ambient.groundColor.set(0x24406e);ambient.intensity=.95;sun.color.set(0xbcd8ff);sun.intensity=.75;spawnGlow.intensity=0}
}

