const menu=get('menu'),pad=get('pad'),btn=get('reset'),foot=document.querySelector('footer'),zone=get('zone'),aim=get('aim')
let x=TaigaRescue.WATCH_SPAWN.x,z=TaigaRescue.WATCH_SPAWN.z,yaw=TaigaRescue.WATCH_SPAWN.yaw,pitch=-.08,keys={},dx=0,dz=0,look=null,topView=false,watchY=TaigaRescue.WATCH_SPAWN.level
let snow=new T.BufferGeometry(),particles=new Float32Array(2700)
for(let i=0;i<particles.length;i++)particles[i]=rnd()*32-16
snow.setAttribute('position',new T.BufferAttribute(particles,3))
let flakes=new T.Points(snow,new T.PointsMaterial({color:0xffffff,size:.055,transparent:true,opacity:.72}));S.add(flakes)
const treeCells=new Map();
const cellKey=(a,b)=>Math.floor(a/12)+','+Math.floor(b/12);
for(const t of trees){const k=cellKey(t[0],t[1]);if(!treeCells.has(k))treeCells.set(k,[]);treeCells.get(k).push(t);}
let map=get('map'),mc=map.getContext('2d')
function drawMap(){
 let c=mc;c.fillStyle='#c1d0db';c.fillRect(0,0,600,600);c.fillStyle='#94b2b7';for(let [u,v] of trees)c.fillRect(300+.2*u,300+.2*v,.8,.8)
 c.lineCap=c.lineJoin='round';for(const r of TaigaRiver.rivers){c.strokeStyle='#2f6b8f';c.lineWidth=r.width*.55;c.beginPath();r.line.forEach((p,i)=>c[i?'lineTo':'moveTo'](300+.2*p[0],300+.2*p[1]));c.stroke()}c.lineWidth=1;
 for(const s of trails){const [u,v]=s;c.strokeStyle='#526a78';c.beginPath();c.moveTo(300,300);c.lineTo(300+.2*u,300+.2*v);c.stroke()}
 for(const r of TaigaRoads.roads){c.strokeStyle=r.id==='highroad'?'#42434a':'#756c64';c.lineWidth=r.id==='highroad'?3:1.7;c.beginPath();let pen=false;r.line.forEach(p=>{if(!TaigaRoads.open(r,p[0],p[1],TaigaRiver)){pen=false;return}c[pen?'lineTo':'moveTo'](300+.2*p[0],300+.2*p[1]);pen=true});c.stroke()}c.lineWidth=5;c.strokeStyle='#343e49';c.beginPath();TaigaRoads.ravine.line.forEach((p,i)=>c[i?'lineTo':'moveTo'](300+.2*p[0],300+.2*p[1]));c.stroke();c.lineWidth=1;
 c.fillStyle='#b88439';c.fillRect(300+.2*TaigaRescue.PAD.x-3,300+.2*TaigaRescue.PAD.z-3,6,6);c.font='bold 10px system-ui';c.textAlign='center';for(const s of [sites[0],...trails]){const [u,v]=s,q=s.type==='supply'?14:10;c.fillStyle='#23384a';c.fillRect(300+.2*u-q/2,300+.2*v-q/2,q,q);if(s.id>3)c.fillText(TaigaCabins.label[s.type],300+.2*u,300+.2*v+18)}c.textAlign='left'
 const away=gameStarted&&core.blueRealm(session,lp());if(away){c.fillStyle='#1f5fdc33';c.fillRect(0,0,600,600);const u=300+.2*away.portal.x,v=300+.2*away.portal.z;c.strokeStyle='#1f5fdc';c.lineWidth=4;c.beginPath();c.arc(u,v,9,0,Math.PI*2);c.stroke();c.lineWidth=1;c.fillStyle='#163a51';c.font='12px system-ui';c.fillText('◯ Portal pulang · ■ Kabin · Biru: sungai',15,580)}
 if(gameStarted&&!away){for(const i of session.items.filter(i=>core.NEED[i.type]&&!i.blue)){c.fillStyle='#b66f12';c.beginPath();c.arc(300+.2*i.x,300+.2*i.z,3,0,Math.PI*2);c.fill()}if(session.phase==='evac'){c.fillStyle='#39a349';c.fillRect(296+.2*session.evac.x,296+.2*session.evac.z,8,8)}if(session.grave){const u=300+.2*session.grave.x,v=300+.2*session.grave.z;c.strokeStyle='#b3202c';c.lineWidth=3;c.beginPath();c.moveTo(u-6,v-6);c.lineTo(u+6,v+6);c.moveTo(u+6,v-6);c.lineTo(u-6,v+6);c.stroke();c.lineWidth=1}c.fillStyle='#163a51';c.font='12px system-ui';c.fillText('● Komponen · ■ Kabin · ✕ Barang tertinggal · Biru: sungai',15,580)}c.fillStyle='#163a51';c.font='bold 18px system-ui';c.fillText('3 × 3 km',16,26);c.fillText('UTARA  ↑     −Z',225,26);c.fillText('TIMUR  +X',480,292);c.font='11px system-ui';c.fillText('Abu: Highroad · Coklat: O.A.R. · Gelap tebal: Ravine',16,43)
 c.save();c.translate(300+.2*x,300+.2*z);c.rotate(-yaw);c.fillStyle='#ea5224';c.beginPath();c.moveTo(0,-14);c.lineTo(8,9);c.lineTo(-8,9);c.fill();c.restore()
}
function update(){
 let ground=walkHeight(x,z,watchY),y=ground+air
 get('coord').textContent=['X','Y','Z'].map((k,i)=>k+' '+(+[x,y,z][i].toFixed(1))).join('   ')
 energy();map.hidden=!topView;pad.hidden=aim.hidden=topView;btn.textContent=topView?'Tutup peta':'Peta · M'
 if(topView){drawMap();return}
 const crouched=TaigaRescue.crouch(lp(),h,session);C.position.set(x,y+(crouched?1.22:1.7),z);C.rotation.set(pitch,yaw,0,'YXZ');sky.position.copy(C.position);flakes.position.copy(C.position);placePlayer(y)
 const cinema=activationCamera();const cx=cinema?C.position.x:x,cz=cinema?C.position.z:z;sky.position.copy(C.position);flakes.position.copy(C.position);player.visible=!cinema;player.scale.y=crouched?.77:1;for(const m of terrainChunks)m.visible=Math.abs(m.position.x-cx)<550&&Math.abs(m.position.z-cz)<550;
 for(const light of cabinLights)light.visible=light.position.distanceTo(C.position)<42;
 for(let m of chunks){let b=m.boundingSphere,d=b.center.distanceTo(C.position)-b.radius;m.visible=d<500;if(m.userData.treeFull)m.geometry=d<105?m.userData.treeFull:m.userData.treeFar}
 zone.textContent='SEVEN DEVILS TAIGA  /  '+(lp().flying?'TERBANG':lp().speed?'SPEED  ·  '+lp().speed+' m/s':running?'LARI  ·  '+(lp().tacoBoost>0?'14.85':'11')+' m/s':(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||dx||dz)?'JALAN  ·  5 m/s':'DIAM')
 const roadNow=TaigaRoads.sample(x,z);foot.innerHTML=(TaigaRescue.distance(x,z)<22?'HELIPAD SAR-07<br>':'')+(TaigaRoads.ravineSample(x,z)?.cut>.1?'RAVINE · Cari jalan naik di ujung jurang<br>':'')+(roadNow&&roadNow.edge<2&&TaigaRoads.open(roadNow.r,x,z,TaigaRiver)?(roadNow.r.id==='highroad'?'ABANDONED HIGHROAD':'OLD ASPHALT ROAD')+'<br>':'')+(watch.inStair(x,z)||watch.inDeck(x,z)?'WATCHTOWER · '+walkHeight(x,z,watchY).toFixed(1)+' m<br>':'')+'Kabin utara · '+Math.round(hypot(x,z+110))+' m<br>F · Senter · R 2× · Tower'
 updateAtmosphere(0,x,y,z);eventAtmosphere();if(lp().transformed){lump.g.visible=true;lump.g.position.set(x,ground,z);C.position.set(x+1.9,ground+1.25,z+1.9);C.lookAt(x,ground+.18,z)}R.render(S,C)
}
function clearAt(a,b){
 if(!lp().blue&&TaigaMine.blocked(a,b))return false;
 if(!TaigaRoads.ravineStep(x,z,a,b,(u,v)=>walkHeight(u,v,0)))return false;
 if(!lp().blue&&watchY<.8&&Math.abs(a-core.CRATE.x)<1.0&&Math.abs(b-core.CRATE.z)<.65)return false;const planeLevel=lp().blue?undefined:TaigaRescue.resolveCabin(x,z,a,b,watchY,h,session);const padLevel=planeLevel!==undefined?planeLevel:core.blueRealm(session,lp())?undefined:TaigaRescue.resolve(x,z,a,b,watchY,h);const nextLevel=padLevel!==undefined?padLevel:hypot(a,b)<20?watch.resolve(a,b,watchY):TaigaCabins.resolve(a,b,watchY,h);if(nextLevel===null||TaigaCabins.blocked(a,b,.3,core.doorsFor(session,lp()),watchY)||abs(a)>1500||abs(b)>1500||walls.some(([u,v,w,d])=>abs(a-u)<w&&abs(b-v)<d))return false
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){for(const t of treeCells.get(cellKey(a+i*12,b+j*12))||[])if(hypot(t[0]-a,t[1]-b)<(t[3]||.25)+.30)return false}watchY=nextLevel;return true
}


