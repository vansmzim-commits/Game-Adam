from pathlib import Path
r=lambda f:Path(f).read_text()
s=r('dist/latihan.html')
head=s.split('<script>')[0].replace('UJI MEDAN 05','PRE-RELEASE 16.22.1').replace('DATARAN KOSONG &nbsp; / &nbsp; 100 HEKTARE','<a href="latihan.html">Buka dataran uji</a>').replace('Mulai jelajah','Masuk hutan').replace('1.000 × 1.000 METER','BOREAL FOREST &nbsp; / &nbsp; 9 KM²').replace('Ke menara','Peta').replace('Spasi · Lompat','Spasi · Lompat · F Senter').replace('R untuk kembali ke tengah','R dua kali untuk kembali ke tower tanpa barang')
head=head.replace('<title>Taiga • Adam</title>','<title>Seven Devils Taiga</title>').replace('<b>TAIGA</b>','<b>SEVEN DEVILS TAIGA</b>').replace('<h1>TAIGA</h1>',r('src/brand.html'))
head=head.replace('<button id=start>Masuk hutan</button>','<button id=continue hidden>Lanjutkan</button><button id=start>Masuk hutan</button><small id=saveInfo></small><button id=coop>Main bersama · akun</button><small><a href="bestiary.html">Galeri karakter 3D</a> · <a href="props.html">Galeri perlengkapan 3D</a> · <a href="trees.html">Galeri pohon 3D</a></small>')+r('src/survival-ui.html')+r('src/admin.html')
# Notice in the bottom-left corner of the main menu.
notice='<small id=scpNotice>This Game Contains S.C.P Property.</small><style>#menu #scpNotice{position:absolute;left:20px;bottom:16px;margin:0;font-size:12px;letter-spacing:1px;text-align:left;pointer-events:none}@media(max-width:680px){#menu #scpNotice{bottom:64px}}</style></section><div id=touch>'
assert head.count('</section><div id=touch>')==1
head=head.replace('</section><div id=touch>',notice)
head+=r('src/activation.html')
head+="""
<style>body{background:#102437}#menu{background:linear-gradient(90deg,#071927dc,#12334540),linear-gradient(0deg,#0d253c70,transparent);text-shadow:0 2px 15px #08243e}#menu a{color:white}#menu h1{letter-spacing:.14em}#menu button{box-shadow:0 3px 25px #121c3460}#map{position:fixed;z-index:1;top:50%;left:50%;transform:translate(-50%,-50%);width:min(70vw,65vh);border:3px solid #fff;border-radius:16px}#reset{z-index:2}#menu{z-index:5}#coord{white-space:pre}#coord,#energy,footer,#settings{border:1px solid #ffffff33}#energy{top:13%}#coord{top:19%!important}#settings{top:13%}#aim{pointer-events:none}#menu small{font-weight:bold}@media(max-width:680px){#settings{top:auto;bottom:2%}#touch,#pad{bottom:10%}#coord{top:20%!important}#menu p{font-size:12px}footer{bottom:29%}}@media(max-height:500px){#menu{display:block}#menu[hidden]{display:none}#menu h1{font-size:30px}#energy,#settings{top:21%}#coord{top:32%!important}}</style>
<style>"""+r('src/board.css')+"""</style>
<canvas id=map width=600 height=600 hidden></canvas><canvas id=forest></canvas>
<script src=three.js></script><script>const can=document.getElementById('forest');window.onerror=()=>{if(window.taigaWorldReady)return;document.getElementById("menu").hidden=false;document.querySelector("#menu p").textContent="Grafis 3D belum tersedia. Aktifkan akselerasi grafis di browser untuk masuk hutan.";document.getElementById('start').innerText='Buka dataran uji';document.getElementById('start').onclick=()=>location.href='latihan.html'}</script>
<script src=tree-assets-v14.js></script><script src=watchtower-v16.js></script><script src=river-v16.js></script><script src=cabins-v32-terrain.js></script><script src=roads-v32.js></script><script src=rescue-v36.js></script><script src=heli-model-v33.js></script><script src=rescue-render-v36.js></script><script src=world-v36-snow.js></script><script src=blue-world-v30-weapons.js></script><script src=scp-beasts-v36-defense.js></script><script src=survival-core-v36-defense.js></script><script src=creatures-v28-malo.js></script><script src=props-v30-weapons.js></script><script src=scream-v19.js></script><script src=survival-audio-v36-generator.js></script><script src=firebase-config.js></script><script>if(window.taigaWorldReady){
"""
ctrl=s[s.index('btn.onclick='):s.index('let last=performance')].replace('let can=R.domElement;','').replace('menu.hidden=true;btn.click();','menu.hidden=true;startSurvival();update();').replace('pitch=-.18','pitch=-.08;fly=null;air=0;watchY=0;stamina=100;tired=false;running=false').replace('can.setPointerCapture(e.pointerId);look=e','try{can.setPointerCapture(e.pointerId)}catch{};look=e')
ctrl=ctrl.replace('if(!menu.hidden)return','if(!menu.hidden||netOpen||dialogOpen||roundFinished)return').replace('if(!topView&&!e.repeat)askJump=true','if(!topView&&!e.repeat&&movementScale()>0)askJump=true').replace("if(e.code==='KeyM')","if(e.code==='KeyF'){flashOn=!flashOn;update()}if(e.code==='KeyP'){openNet();return}if(e.code==='KeyN'){openNPC();return}if(e.code.startsWith('Digit')){gameplayAction('select',e.code==='Digit5'?lp().bag.length:Number(e.code.slice(5))-1);return}const act={KeyE:'interact',KeyT:'install',KeyQ:'use',KeyG:'drop',KeyX:'radio',KeyU:'uv',KeyH:'hide',KeyB:'sleep',KeyV:'vanish',KeyJ:'reload'}[e.code];if(act){gameplayAction(act);return}if(e.code==='KeyM')").replace("if(e.code==='KeyR'){","if(e.code==='KeyR'&&isHost&&Object.keys(session.players).length===1){")
i=ctrl.index("if(e.code==='KeyR'");j=ctrl.index('}',i)+1
ctrl=ctrl[:i]+"if(e.code==='KeyR'&&isHost&&Object.keys(session.players).length===1)returnToTower()"+ctrl[j:]
loop=s[s.index('let last=performance'):s.index('x=Math.max(-500')].replace('if(topView)return','if(!gameStarted)return;if(roundFinished){if(isHost&&!["won","lost"].includes(session.phase))survivalTick(dt);else if(isHost)netBroadcast(dt);return}if(core.activating(session)){topView=false;running=false;keys={};dx=dz=0;fly=null;air=0;survivalTick(dt);update();return}if(topView||netOpen||dialogOpen){running=false;keys={};dx=dz=0;survivalTick(dt);update();return}').replace('keys.ShiftLeft||keys.ShiftRight)','keys.ShiftLeft||keys.ShiftRight,movementScale(),lp().tacoBoost>0?1.35:1)')
loop=loop.replace('particles[i]-=dt*1.3','particles[i]-=dt*(core.eventFor(session,lp())?.type==="blizzard"?4.5:1.3)')
# Replace the training scaffold's old snow emitter with the independently testable field.
play=r('dist/play.js').replace('SURVIVAL 16','PRE-RELEASE 16.22.1')
snowStart=play.index('let snow=new T.BufferGeometry()')
snowEnd=play.index('const treeCells=',snowStart)
play=play[:snowStart]+r('src/snow-field.js')+"""
const snowField=TaigaSnowField.create(4500);
let snow=new T.BufferGeometry(),particles=snowField.positions;
// Preserve the old scaffold's world RNG sequence; snow has its own random stream.
for(let i=0;i<2700;i++)rnd();
snow.setAttribute('position',new T.BufferAttribute(particles,3).setUsage(T.DynamicDrawUsage));
let flakes=new T.Points(snow,new T.PointsMaterial({color:0xc8def4,size:.075,transparent:true,opacity:.82,depthWrite:false}));
flakes.frustumCulled=false;S.add(flakes);
"""+play[snowEnd:]
play=play.replace('flakes.position.copy(C.position);','if(snowField.recenter(C.position.x,C.position.y,C.position.z))snow.attributes.position.needsUpdate=true;flakes.position.copy(C.position);')
Path('dist/index.html').write_text(head+r('src/move.js')+r('src/ctrl.js')+play+r('src/player.js')+r('src/survival-render.js')+r('src/scp-render.js')+r('src/network.js')+r('src/board.js')+r('src/admin.js')+r('src/online.js')+ctrl+r('src/save.js')+loop+"""
if(flyStep(dt,dx+(keys.KeyD||0)-(keys.KeyA||0),dz+(keys.KeyS||0)-(keys.KeyW||0),keys.ShiftLeft||keys.ShiftRight))a=b=0;else [a,b]=paceStep(dt,a,b);
const prevX=x,prevZ=z;let n=Math.max(1,Math.ceil(hypot(a,b)/.32));for(let i=0;i<n;i++){if(a&&clearAt(x+a/n,z))x+=a/n;if(b&&clearAt(x,z+b/n))z+=b/n}
animatePlayer(dt,Math.hypot(x-prevX,z-prevZ));updateAtmosphere(dt,x,h(x,z),z);
if(snowField.advance(dt,core.eventFor(session,lp())?.type==="blizzard",worldTime))snow.attributes.position.needsUpdate=true;
survivalTick(dt);update()}requestAnimationFrame(loop)
}</script>""")

Path('dist/survival-core.js').write_text(r('src/survival-core.js'))

Path("dist/creatures.js").write_text(r("src/creatures.js"))

Path("dist/bestiary.html").write_text(r("src/bestiary.html"))

## Keep the old versioned world asset immutable; v31 is generated below.

Path("dist/creatures-v28-malo.js").write_text(r("src/creatures.js"))
Path("dist/survival-core-v36-defense.js").write_text(r("src/survival-core.js"))

Path("dist/blue-world-v30-weapons.js").write_text(r("src/blue-world.js"))
Path("dist/props-v30-weapons.js").write_text(r("src/props.js"))
Path("dist/survival-audio-v36-generator.js").write_text(r("src/survival-audio.js"))

Path("dist/props.html").write_text(r("src/props.html"))

Path("dist/tree-assets-v14.js").write_text(r("src/tree-assets.js"))
Path("dist/watchtower-v16.js").write_text(r("src/watchtower.js"))

Path("dist/trees.html").write_text(r("src/trees.html"))

Path("dist/cabins-v32-terrain.js").write_text(r("src/cabins.js"))
Path("dist/river-v16.js").write_text(r("src/river.js"))

Path("dist/firebase-config.js").write_text(r("src/firebase-config.js"))
Path("dist/scp-beasts-v36-defense.js").write_text(r("src/scp-beasts.js"))
Path("dist/scream-v19.js").write_text(r("src/scream.js"))


Path('dist/roads-v32.js').write_text(r('src/roads.js'))
Path('dist/world-v36-snow.js').write_text(r('dist/world.js'))

Path('dist/rescue-v36.js').write_text(r('src/rescue.js'))
Path('dist/heli-model-v33.js').write_text(r('src/heli-model.js'))
Path('dist/rescue-render-v36.js').write_text(r('src/rescue-render.js'))
