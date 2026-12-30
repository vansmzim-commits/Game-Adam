// World-space first-person body: head intentionally absent, not a screen overlay.
const player=new T.Group();S.add(player);
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true});
const coat=mat(0x354956),coatDark=mat(0x253540),pants=mat(0x353b40),boot=mat(0x161e24),sole=mat(0x090e14),glove=mat(0x20272e),patch=mat(0xaa743d);
function part(parent,geo,material,x,y,z,sx=1,sy=1,sz=1){
 const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function node(parent,x,y,z){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
const cyl=(r1,r2,l)=>new T.CylinderGeometry(r1,r2,l,8,1),round=new T.IcosahedronGeometry(1,1),block=new T.BoxGeometry(1,1,1);
const torso=node(player,0,.98,.16);
part(torso,cyl(.29,.24,.57),coat,0,.235,0,1,.99,.62);
part(torso,round,coatDark,0,.46,.01,.32,.13,.19);
part(torso,block,coatDark,0,.19,-.164,.027,.46,.024);
part(torso,block,patch,-.15,.31,-.15,.085,.048,.023);
for(let i=0;i<3;i++)part(torso,block,coatDark,0,.04+i*.12,-.155,.42,.018,.012);
part(player,cyl(.24,.22,.17),pants,0,.87,.14,1,1,.69);
const legs=[],arms=[];
for(const side of [-1,1]){
 const hip=node(player,side*.13,.86,.14),knee=node(hip,0,-.40,0);
 part(hip,cyl(.115,.145,.43),pants,0,-.19,0,1,1,.97);
 part(knee,cyl(.095,.104,.32),pants,0,-.155,0,1,1,.94);
 part(knee,cyl(.105,.13,.17),boot,0,-.32,0,1,1,1);
 part(knee,round,boot,0,-.385,-.08,.115,.082,.205);
 part(knee,block,sole,0,-.429,-.08,.21,.036,.335);
 legs.push({hip,knee});
 const shoulder=node(torso,side*.32,.43,0),elbow=node(shoulder,0,-.29,0);
 part(shoulder,round,coat,0,-.025,0,.14,.12,.12);
 part(shoulder,cyl(.102,.126,.31),coat,0,-.14,0);
 part(elbow,cyl(.08,.10,.27),coat,0,-.12,0);
 part(elbow,cyl(.085,.087,.065),coatDark,0,-.25,0);
 part(elbow,round,glove,0,-.32,-.012,.084,.112,.065);
 arms.push({shoulder,elbow,side});
}
let gait=0,gaitBlend=0,flashOn=true;
const torch=new T.SpotLight(0xd2e4ff,160,62,Math.PI/5,.68,1.5);
S.add(torch,torch.target);
const nearLight=new T.PointLight(0xb9d8ff,1.2,5);S.add(nearLight);
function animatePlayer(dt,distance){
 gait+=distance*2.4;const target=distance>.001?1:0;
 gaitBlend+=(target-gaitBlend)*Math.min(1,dt*12);
 const swing=(running?.64:.38)*gaitBlend;
 for(let i=0;i<2;i++){
  const step=sin(gait+i*Math.PI),leg=legs[i],arm=arms[i];
  leg.hip.rotation.x=fly?-.32:step*swing;
  leg.knee.rotation.x=fly?.65:Math.max(0,-step)*swing*.8;
  arm.shoulder.rotation.x=fly?-.43:-step*swing*.92;
  arm.shoulder.rotation.z=arm.side*.10;
  arm.elbow.rotation.x=fly?-.85:-.21-Math.max(0,step)*swing*.5;
 }
 torso.rotation.z=sin(gait)*.035*gaitBlend;
 torso.position.y=.98+Math.abs(sin(gait))*.025*gaitBlend;
}
function placePlayer(y){
 player.position.set(x,y,z);player.rotation.y=yaw;
 const dir=new T.Vector3();C.getWorldDirection(dir);
 torch.position.copy(C.position).add(new T.Vector3(0,-.08,0));torch.target.position.copy(C.position).addScaledVector(dir,25);
 torch.visible=flashOn||(gameStarted&&lp().uv);nearLight.position.copy(C.position);nearLight.visible=flashOn;
}
