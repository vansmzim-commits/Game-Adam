from pathlib import Path
r=lambda f:Path(f).read_text()
s=r('dist/latihan.html')
head=s.split('<script>')[0].replace('UJI MEDAN 05','DARK TAIGA 08').replace('DATARAN KOSONG &nbsp; / &nbsp; 100 HEKTARE','<a href="latihan.html">Buka dataran uji</a>').replace('Mulai jelajah','Masuk hutan').replace('1.000 × 1.000 METER','BOREAL FOREST &nbsp; / &nbsp; 9 KM²').replace('Ke menara','Peta').replace('Spasi · Lompat','Spasi · Lompat · F Senter')
head+="""
<style>body{background:#102437}#menu{background:linear-gradient(90deg,#071927dc,#12334540),linear-gradient(0deg,#0d253c70,transparent);text-shadow:0 2px 15px #08243e}#menu a{color:white}#menu h1{letter-spacing:.14em}#menu button{box-shadow:0 3px 25px #121c3460}#map{position:fixed;z-index:1;top:50%;left:50%;transform:translate(-50%,-50%);width:min(70vw,65vh);border:3px solid #fff;border-radius:16px}#reset{z-index:2}#menu{z-index:5}#coord{white-space:pre}#coord,#energy,footer,#settings{border:1px solid #ffffff33}#energy{top:13%}#coord{top:19%!important}#settings{top:13%}#aim{pointer-events:none}#menu small{font-weight:bold}@media(max-width:680px){#settings{top:auto;bottom:2%}#touch,#pad{bottom:10%}#coord{top:20%!important}#menu p{font-size:12px}footer{bottom:29%}}@media(max-height:500px){#menu{display:block}#menu[hidden]{display:none}#menu h1{font-size:30px}#energy,#settings{top:21%}#coord{top:32%!important}}</style>
<canvas id=map width=600 height=600 hidden></canvas><canvas id=forest></canvas>
<script src=three.js></script><script>const can=document.getElementById('forest');window.onerror=()=>{document.getElementById("menu").hidden=false;document.querySelector("#menu p").textContent="Grafis 3D belum tersedia. Aktifkan akselerasi grafis di browser untuk masuk hutan.";document.getElementById('start').innerText='Buka dataran uji';document.getElementById('start').onclick=()=>location.href='latihan.html'}</script>
<script src=world.js></script><script>if(window.taigaWorldReady){
"""
ctrl=s[s.index('btn.onclick='):s.index('let last=performance')].replace('let can=R.domElement;','').replace('menu.hidden=true;btn.click();','menu.hidden=true;update();').replace('pitch=-.18','pitch=-.08;fly=null;air=0;stamina=100;tired=false;running=false').replace('lock();can.setPointerCapture','lock();can.setPointerCapture')
ctrl=ctrl.replace("if(e.code==='KeyM')","if(e.code==='KeyF'){flashOn=!flashOn;update()}if(e.code==='KeyM')")
loop=s[s.index('let last=performance'):s.index('x=Math.max(-500')].replace('if(topView)return','if(topView||!menu.hidden)return')
Path('dist/index.html').write_text(head+r('src/move.js')+r('src/ctrl.js')+r('dist/play.js')+r('src/player.js')+ctrl+loop+"""
const prevX=x,prevZ=z;let n=Math.max(1,Math.ceil(hypot(a,b)/.32));for(let i=0;i<n;i++){if(a&&clearAt(x+a/n,z))x+=a/n;if(b&&clearAt(x,z+b/n))z+=b/n}
animatePlayer(dt,Math.hypot(x-prevX,z-prevZ));updateAtmosphere(dt,x,h(x,z),z);
for(let i=1;i<particles.length;i+=3){particles[i]-=dt*1.3;if(particles[i]<-16)particles[i]+=32}snow.attributes.position.needsUpdate=true
update()}requestAnimationFrame(loop)
}</script>""")
