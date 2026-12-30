// Original low-poly creature designs. Shared between game and character studio.
(function(root){
function create(T){
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.93,flatShading:true,...extra});
 const stone=mat(0x202f39),blueStone=mat(0x405461),ice=mat(0x9eb7c4),bone=mat(0x6f8587),charcoal=mat(0x282426),ash=mat(0x433b39),bark=mat(0x28313d),plate=mat(0x455261);
 const aqua=mat(0x89c6ce,{emissive:0x297d8a,emissiveIntensity:1.35}),ember=mat(0xe59248,{emissive:0xc83a0a,emissiveIntensity:2.1}),violet=mat(0xb4a4df,{emissive:0x513e8d,emissiveIntensity:1.2});
 const snow=mat(0xa4b5be),cloth=mat(0x475845),darkCloth=mat(0x283b3b),skin=mat(0xa6806d),leather=mat(0x49372b),metal=mat(0x788588),scarf=mat(0x923f32),glass=mat(0xd1a56a,{emissive:0xae6d22,emissiveIntensity:1.6});
 const ico=new T.IcosahedronGeometry(1,0),round=new T.IcosahedronGeometry(1,1),box=new T.BoxGeometry(1,1,1);
 function mesh(p,geo,m,pos,scale=[1,1,1],rot=[0,0,0]){let o=new T.Mesh(geo,m);o.position.set(...pos);o.scale.set(...scale);o.rotation.set(...rot);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 const vec=p=>new T.Vector3(...p);
 function rod(p,a,b,ra,rb,m,facets=5){let A=vec(a),B=vec(b),d=B.clone().sub(A);let o=mesh(p,new T.CylinderGeometry(rb,ra,d.length(),facets,1),m,A.clone().add(B).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
 function shard(p,a,b,r,m){return rod(p,a,b,r,.012,m,4)}
 function line(p,a,b,r,m){return rod(p,a,b,r,r,m,4)}
 function claws(p,x,y,z,dir=1,m=bone){for(let i=-1;i<=1;i++)shard(p,[x+i*.085,y,z],[x+i*.13,y-.03,z-.23*dir],.055,m)}
 // RATAP: original four-limbed resonance stalker, with a suspended angular cage.
 function ratap(){
  const g=new T.Group(),core=group(g,0,7.8,0),legs=[],tendrils=[];
  const shell=mat(0x51483f),edge=mat(0x746456),joint=mat(0x302e2c),wire=mat(0x232427),glow=mat(0x9ca79b,{emissive:0x637b6e,emissiveIntensity:.4});
  // Narrow faceted carapace sloping forward; articulated supports rather than humanoid ribs.
  mesh(core,ico,shell,[0,0,.22],[.78,1.65,1.13],[.21,0,.11]);
  mesh(core,ico,joint,[0,-1.20,.05],[.58,.72,.79]);
  for(let i=0;i<6;i++){let y=-.85+i*.45;mesh(core,ico,i%2?edge:shell,[.06,y,.70],[.82,.29,.52],[.10,0,i%2?.24:-.20]);}
  for(let i=0;i<4;i++){
   let side=i%2?1:-1,front=i<2?-1:1,x=side*.53,z=front*.61;
   const hip=group(g,x,7.24,z),knee=group(hip,side*.66,-3.05,front*.62),ankle=group(knee,-side*.2,-2.32,-front*.35);
   rod(hip,[0,0,0],[side*.66,-3.05,front*.62],.27,.17,shell,6);
   rod(hip,[side*.09,-.25,0],[side*.52,-2.83,front*.49],.085,.065,edge);
   mesh(knee,ico,edge,[0,0,0],[.29,.38,.27]);
   rod(knee,[0,0,0],[-side*.2,-2.32,-front*.35],.18,.12,joint,6);
   rod(ankle,[0,0,0],[side*.18,-1.74,front*.32],.13,.075,shell,5);
   mesh(ankle,ico,edge,[side*.18,-1.68,front*.32],[.17,.14,.25]);
   for(let j=0;j<2;j++)shard(ankle,[side*.18,-1.68,front*.32],[side*(.19+j*.20),-1.81,front*.77],.11,joint);
   legs.push({hip,knee,ankle,phase:i*Math.PI/2,side});
  }
  // Segmented crooked neck and suspended prism resonance cage, not a loudspeaker.
  const neck=group(core,0,1.05,-.27),cage=group(neck,.30,2.70,-.40);
  rod(neck,[0,0,0],[-.21,.85,.14],.23,.18,shell);
  rod(neck,[-.21,.85,.14],[.32,1.75,-.15],.18,.13,edge);
  rod(neck,[.32,1.75,-.15],[.30,2.70,-.40],.14,.10,joint);
  const n=6,r=.62,lower=-.72,upper=.72;
  for(let i=0;i<n;i++){let a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
   rod(cage,[r*Math.cos(a),lower,r*Math.sin(a)],[r*.65*Math.cos(a),upper,r*.65*Math.sin(a)],.075,.055,edge);
   rod(cage,[r*Math.cos(a),lower,r*Math.sin(a)],[r*Math.cos(b),lower,r*Math.sin(b)],.075,.075,shell);
   rod(cage,[r*.65*Math.cos(a),upper,r*.65*Math.sin(a)],[r*.65*Math.cos(b),upper,r*.65*Math.sin(b)],.06,.06,shell);
  }
  mesh(cage,ico,joint,[0,.03,0],[.30,.55,.30],[.15,.2,.2]);
  mesh(cage,ico,glow,[0,-.12,-.23],[.12,.32,.08]);
  for(let j=0;j<3;j++)mesh(cage,new T.TorusGeometry(.24+j*.07,.035,4,8),edge,[0,-.26+j*.23,0],[1,1,1],[Math.PI/2,0,0]);
  // Uneven hanging sensory filaments behind the shoulder.
  for(let i=0;i<3;i++){let t=group(core,(i-1)*.43,.60,.65);rod(t,[0,0,0],[.25,-1.45,.22],.08,.054,wire);rod(t,[.25,-1.45,.22],[-.13,-2.85,.45],.054,.018,wire);tendrils.push(t);}
  return {g,animate(t,speed=0,mode='patrol'){
   const a=Math.min(1,speed/4),flee=mode==='flee',active=mode==='hunt'||mode==='tower'||mode==='lured';
   core.position.y=7.8+.14*Math.sin(t*3)*a;core.rotation.x=flee?-.14:.05*Math.sin(t*2);core.rotation.z=.04*Math.sin(t*2.2);
   neck.rotation.z=.10*Math.sin(t*1.1);cage.rotation.y=t*.24+Math.sin(t*2)*.15;cage.rotation.x=.08*Math.sin(t*3);
   glow.emissiveIntensity=active?.6+.3*Math.sin(t*7):.24;
   for(let i=0;i<tendrils.length;i++)tendrils[i].rotation.z=.19*Math.sin(t*2+i);
   for(const l of legs){let q=t*(flee?5:active?3.2:1.6)+l.phase;l.hip.rotation.x=Math.sin(q)*.23*a;l.hip.rotation.z=l.side*Math.sin(q)*.06*a;l.knee.rotation.x=-Math.max(0,Math.sin(q))*.20*a;l.ankle.rotation.x=Math.max(0,Math.sin(q))*.14*a;}
  }};
 }
 function scout(){
  const g=new T.Group(),torso=group(g,0,1.0,0),legs=[],arms=[];
  mesh(torso,round,cloth,[0,.20,0],[.32,.43,.22]);mesh(torso,box,darkCloth,[0,.16,-.207],[.027,.59,.025]);mesh(torso,box,leather,[0,-.10,0],[.57,.09,.42]);mesh(torso,box,metal,[0,-.1,-.23],[.12,.09,.025]);
  mesh(torso,round,darkCloth,[0,.71,.02],[.25,.27,.22]);mesh(torso,round,skin,[0,.73,-.13],[.15,.19,.10]);mesh(torso,round,scarf,[0,.52,-.03],[.23,.10,.20]);mesh(torso,box,scarf,[.12,.27,-.22],[.11,.37,.04],[0,0,-.18]);
  for(let s of [-1,1]){mesh(torso,box,leather,[s*.18,.24,-.20],[.054,.48,.04],[0,0,s*.08]);mesh(torso,box,cloth,[s*.17,.02,-.22],[.19,.14,.045]);mesh(torso,box,metal,[s*.064,.77,-.224],[.031,.018,.014]);}
  mesh(torso,round,leather,[0,.28,.36],[.31,.38,.24]);mesh(torso,box,darkCloth,[0,.49,.45],[.43,.12,.22]);mesh(torso,box,metal,[.25,.05,.37],[.12,.22,.11]);
  for(let s of [-1,1]){const hip=group(g,s*.13,.88,.02),knee=group(hip,0,-.40,0);rod(hip,[0,0,0],[0,-.40,0],.14,.105,darkCloth);rod(knee,[0,0,0],[0,-.31,0],.105,.084,darkCloth);mesh(knee,box,leather,[0,-.35,-.06],[.20,.21,.34]);legs.push({hip,knee,phase:s>0?Math.PI:0});const shoulder=group(torso,s*.31,.42,.01),elbow=group(shoulder,s*.035,-.33,0);rod(shoulder,[0,0,0],[s*.035,-.33,0],.13,.105,cloth);rod(elbow,[0,0,0],[0,-.26,-.03],.105,.08,cloth);mesh(elbow,round,darkCloth,[0,-.29,-.03],[.085,.12,.08]);arms.push({shoulder,elbow,s});}
  let lantern=group(arms[1].elbow,0,-.39,-.04);mesh(lantern,new T.CylinderGeometry(.085,.085,.22,6),glass,[0,-.09,0]);mesh(lantern,new T.CylinderGeometry(.11,.11,.04,6),metal,[0,.04,0]);mesh(lantern,new T.CylinderGeometry(.11,.11,.04,6),metal,[0,-.22,0]);for(let i=0;i<6;i++){let a=i*Math.PI/3;line(lantern,[Math.cos(a)*.09,.04,Math.sin(a)*.09],[Math.cos(a)*.09,-.22,Math.sin(a)*.09],.012,metal)}let light=new T.PointLight(0xffb660,7,7,2);light.position.y=-.1;lantern.add(light);
  return {g,animate(t,speed=0,mode='idle'){torso.rotation.z=Math.sin(t*1.8)*.012;let trust=mode==='friendly';arms[0].shoulder.rotation.x=trust?-.40:-.08;arms[0].elbow.rotation.x=trust?-.52:-.14;arms[1].shoulder.rotation.x=-.16+Math.sin(t*1.8)*.025;arms[1].elbow.rotation.x=-.30;light.intensity=7+Math.sin(t*8)*.4;}};
 }
 return {ratap,scout,models:[ratap,scout]};
}
root.TaigaCreatures={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
