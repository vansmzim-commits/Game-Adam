// Draws the forest SCPs from session.beasts (scp-beasts.js). The host decides everything; this file only shows it.
const beastRules=TaigaBeasts,beastViews=new Map(),shotViews=new Map(),beastCalls=new Map();
let beastSeed=session.seed,beastTime=0;
const fogTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#000f');g.addColorStop(.45,'#000b');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
// Black fog around a possessed item: rolling dark puffs and two faint eyes that show up in the torch light.
function curseFog(){
 const g=new T.Group(),puffs=[];
 for(let i=0;i<22;i++){const s=new T.Sprite(new T.SpriteMaterial({map:fogTexture,transparent:true,depthWrite:false,fog:false,opacity:.6}));g.add(s);puffs.push(s)}
 const eyes=[-1,1].map(s=>{const m=new T.Mesh(new T.IcosahedronGeometry(.028,0),new T.MeshBasicMaterial({color:0xd8e2e0}));m.position.set(s*.075,.92,0);g.add(m);return m});
 return {g,animate(t,hold){
  const k=hold>0?hold/beastRules.SLEEPER.hold:1;
  puffs.forEach((s,i)=>{const a=i*2.4+t*(.25+(i%5)*.07)*(hold>0?5:1),r=(.18+(i%7)*.16)*k,y=.12+((i*.37+t*.12)%1.25);s.position.set(Math.cos(a)*r,y,Math.sin(a)*r);s.scale.setScalar((.65+(i%4)*.22)*(.35+.65*k));s.material.opacity=.62*(1-y/1.7)*k});
  const wink=Math.sin(t*.9)>-.75&&k===1;for(const e of eyes)e.visible=wink;
 }};
}
// SCP-953 borrows the body other players are drawn with. The tail behind its back gives it away.
function disguiseBody(name){
 const g=remoteBody(name),fur=mat(0x9c5426),tip=mat(0xd9cdbb);
 for(let i=0;i<4;i++)part(g,round,i===3?tip:fur,.05*i,.82-.13*i,.2+.12*i,.085-.008*i,.13,.1).rotation.x=-.7;
 return g;
}
function beastView(e){
 let v=beastViews.get(e.id);if(v)return v;
 v=e.type==='sheriff'?creatureFactory.sheriff():e.type==='bigfoot'?creatureFactory.bigfoot():e.type==='mimic'?creatureFactory.fox():curseFog();
 S.add(v.g);beastViews.set(e.id,v);return v;
}
let guiseView=null,guiseName;
function syncBeasts(){
 const list=session.beasts||[],me=lp(),hidden=!!me.blue||core.eventActive(session)?.type==='daybreak';beastTime=session.elapsed;
 if(beastSeed!==session.seed){beastSeed=session.seed;beastCalls.clear()}
 for(const [id,v] of beastViews)if(!list.some(e=>e.id===id)){S.remove(v.g);beastViews.delete(id)}
 for(const v of beastViews.values())v.g.visible=false;if(guiseView)guiseView.visible=false;
 for(const e of list){
  const d=core.dist(e,{x,z});
  if(!beastCalls.has(e.id))beastCalls.set(e.id,e.callId||0);
  else if(beastCalls.get(e.id)!==e.callId){beastCalls.set(e.id,e.callId);if(!hidden&&d<120){if(e.type==='bigfoot')gameAudio.roar(d,78);else if(e.type==='mimic'&&e.mode==='hunt')gameAudio.scream(d)}}
  if(hidden||e.mode==='hidden'||d>260)continue;
  const floor=e.type==='sleeper'?walkHeight(e.x,e.z,e.level||0):h(e.x,e.z)+TaigaCabins.floorAt(e.x,e.z,h);
  if(e.type==='mimic'&&e.mode==='disguise'){
   const name=session.players[e.guise]?.name||'';if(!guiseView||guiseName!==name){if(guiseView)S.remove(guiseView);guiseView=disguiseBody(name);guiseName=name;S.add(guiseView)}
   guiseView.visible=true;guiseView.position.set(e.x,floor,e.z);guiseView.rotation.y=e.angle;continue;
  }
  const v=beastView(e);v.g.visible=true;v.g.position.set(e.x,floor,e.z);
  if(e.type==='sleeper'){v.g.rotation.y=Math.atan2(x-e.x,z-e.z);v.animate(beastTime,e.hold||0)}else{v.g.rotation.y=e.angle;v.animate(beastTime,e.speed||0,e.mode,e.attack||0)}
 }
 const seen=new Set();
 for(const s of hidden?[]:session.shots||[]){
  seen.add(s.id);if(shotViews.has(s.id))continue;
  const from=new T.Vector3(s.x,h(s.x,s.z)+1.45,s.z),to=new T.Vector3(s.tx,walkHeight(s.tx,s.tz,s.level||0)+1.2,s.tz),aim=to.clone().sub(from),g=new T.Group();
  const line=new T.Mesh(new T.CylinderGeometry(.014,.014,1,4),new T.MeshBasicMaterial({color:0xffdf9a,transparent:true,opacity:.75}));line.scale.y=aim.length();line.position.copy(from).addScaledVector(aim,.5);line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),aim.normalize());
  const flash=new T.PointLight(0xffc873,60,18);flash.position.copy(from).addScaledVector(aim,.9);g.add(line,flash);S.add(g);shotViews.set(s.id,g);gameAudio.shot(core.dist(s,{x,z}));
 }
 for(const [id,g] of shotViews)if(!seen.has(id)){S.remove(g);g.children[0].geometry.dispose();g.children[0].material.dispose();shotViews.delete(id)}
}
// Red edge of the screen for an open attack only, so it never gives the disguise away.
function beastDanger(p){return p.blue?Infinity:Math.min(Infinity,...(session.beasts||[]).filter(e=>beastRules.hostile(e)&&e.victim===p.id).map(e=>e.type==='sheriff'?e.aim>0?9:Infinity:core.dist(e,p)))}
