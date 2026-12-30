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
 function gema(){
  const g=new T.Group(),body=group(g,0,2.05,.05),legs=[];
  mesh(body,round,stone,[0,.15,0],[.84,.62,1.52]);mesh(body,ico,blueStone,[0,.64,.18],[.79,.3,1.09]);
  // hollow sound organ, encircled by fractured plates and thin teal resonator ridges
  const organ=group(body,0,.02,-1.29);mesh(organ,new T.CylinderGeometry(.56,.4,.32,9,1,true),stone,[0,0,0],[1,1,1],[Math.PI/2,0,0]);mesh(organ,new T.TorusGeometry(.49,.085,4,10),bone,[0,0,-.20]);mesh(organ,new T.CircleGeometry(.43,10),mat(0x0d1a24),[0,0,-.16],[1,1,1],[0,Math.PI,0]);
  for(let i=0;i<6;i++){let a=i*Math.PI/3;let a1=[Math.cos(a)*.12,Math.sin(a)*.12,-.23],b=[Math.cos(a)*.4,Math.sin(a)*.4,-.23];line(organ,a1,b,.025,aqua);shard(organ,[Math.cos(a)*.53,Math.sin(a)*.53,-.16],[Math.cos(a)*.68,Math.sin(a)*.68,-.37],.10,blueStone)}
  for(let side of [-1,1]){
   for(let i=0;i<5;i++){const z=-.96+i*.40;mesh(body,ico,i%2?blueStone:stone,[side*.65,.32,z],[.27,.40,.27],[0,side*.32,side*-.42]);rod(body,[side*.62,.17,z],[side*.90,-.10,z+.1],.11,.055,bone)}
   for(let i=0;i<3;i++){let z=-1.02+i*.97,hip=group(g,side*.69,2.06,z),upper=group(hip),knee=group(upper,side*.63,-.62,.09),lower=group(knee);rod(upper,[0,0,0],[side*.63,-.62,.09],.16,.13,stone);mesh(upper,ico,blueStone,[side*.29,-.3,.05],[.19,.34,.20],[0,0,-side*.68]);mesh(knee,ico,bone,[0,0,0],[.18,.18,.18]);rod(lower,[0,0,0],[side*.37,-1.29,.12],.14,.065,stone);mesh(lower,ico,stone,[side*.34,-1.31,.04],[.17,.10,.28]);claws(lower,side*.34,-1.32,.03,1,bone);legs.push({hip,knee,side,phase:(i+(side>0?1:0))*Math.PI});}
   shard(body,[side*.39,.6,.63],[side*.59,1.12,.90],.13,ice);
  }
  for(let i=0;i<8;i++){let z=-1+i*.29;mesh(body,ico,i%3===0?ice:snow,[Math.sin(i*6)*.17,.72+Math.sin(i)*.08,z],[.24,.15,.27],[0,i*.8,0])}
  return {g,animate(t,speed=0,mode='patrol'){let walk=Math.min(1,speed/2);body.position.y=2.05+Math.sin(t*5)*.04*walk;organ.scale.setScalar(1+(mode==='hunt'||mode==='tower'?Math.sin(t*12)*.035:0));for(let l of legs){let w=t*(mode==='patrol'?4:9)+l.phase;l.hip.rotation.x=Math.sin(w)*.31*walk;l.knee.rotation.x=Math.max(0,Math.sin(w))*-.41*walk;}}};
 }
 function bara(){
  const g=new T.Group(),body=group(g,0,1.42,.32),legs=[];
  mesh(body,round,charcoal,[0,0,0],[.91,.64,1.45]);mesh(body,ico,ash,[0,.36,-.5],[.98,.56,.84]);mesh(body,ico,charcoal,[0,.17,.79],[.67,.53,.73]);
  // volcanic seams run between layered shoulder and spine plates.
  for(let i=0;i<7;i++){let z=-1.05+i*.33;let a=[Math.sin(i*2)*.15,.56,z],b=[Math.sin(i*2+1)*.19,.62,z+.22];line(body,a,b,.035,ember);for(let side of [-1,1]){mesh(body,ico,ash,[side*(.57-i*.016),.31,z],[.34,.24,.35],[0,side*i*.13,side*.25]);line(body,[side*.89,.08,z],[side*.69,.20,z+.15],.024,ember)}}
  const head=group(body,0,-.18,-1.28);mesh(head,ico,charcoal,[0,.04,-.17],[.66,.53,.56]);mesh(head,ico,ash,[0,.32,-.23],[.67,.24,.45]);mesh(head,ico,ash,[0,-.12,-.55],[.48,.24,.42]);let jaw=group(head,0,-.20,-.14);mesh(jaw,ico,charcoal,[0,-.06,-.30],[.48,.18,.42]);for(let side of [-1,1]){mesh(head,ico,ember,[side*.43,.07,-.49],[.10,.04,.10]);for(let k=0;k<4;k++){shard(head,[side*(.22+.035*k),-.14,-.28-k*.09],[side*(.22+.035*k),-.27,-.28-k*.09],.043,bone)}shard(head,[side*.45,.32,-.10],[side*.62,.66,.06],.13,ash);}
  for(let side of [-1,1])for(let i=0;i<2;i++){let z=i?1.05:-.72,hip=group(g,side*.71,1.38,z),knee=group(hip,side*.36,-.48,i?.22:-.12);rod(hip,[0,0,0],[side*.36,-.48,i?.22:-.12],.32,.22,ash);mesh(hip,ico,charcoal,[side*.15,-.18,0],[.34,.34,.33]);rod(knee,[0,0,0],[side*-.08,-.78,-.10],.19,.16,charcoal);mesh(knee,ico,ash,[side*-.08,-.78,-.18],[.28,.13,.34]);claws(knee,side*-.08,-.82,-.26,1,charcoal);legs.push({hip,knee,phase:(i+(side>0?1:0))*Math.PI});}
  for(let i=0;i<4;i++)shard(body,[0,.25,1.0+i*.12],[.12*Math.sin(i),.11,1.31+i*.22],.17-i*.025,ash);
  return {g,animate(t,speed=0,mode='patrol'){let w=Math.min(1,speed/2);body.position.y=1.42+.07*Math.sin(t*5)*w;head.rotation.x=.06*Math.sin(t*3);jaw.rotation.x=mode==='hunt'?.14+Math.sin(t*7)*.11:.02;for(let l of legs){let q=t*(mode==='patrol'?4:8)+l.phase;l.hip.rotation.x=Math.sin(q)*.45*w;l.knee.rotation.x=Math.max(0,-Math.sin(q))*.22*w;}}};
 }
 function retak(){
  const g=new T.Group(),torso=group(g,0,2.30,0),legs=[],arms=[];
  mesh(torso,ico,bark,[0,.29,.04],[.47,.86,.37]);mesh(torso,ico,plate,[0,.61,-.13],[.52,.33,.26]);mesh(torso,ico,plate,[0,-.28,-.03],[.32,.35,.28]);
  for(let s of [-1,1])for(let k=0;k<4;k++){let y=.05+k*.19;rod(torso,[s*.12,y,-.26],[s*.39,y+.09,-.09],.072,.045,plate);line(torso,[s*.10,y-.025,-.30],[s*.32,y+.01,-.16],.014,violet);}
  const head=group(torso,0,.99,0);mesh(head,ico,bark,[0,.11,0],[.37,.48,.29]);mesh(head,ico,plate,[0,.12,-.26],[.27,.36,.14]);line(head,[0,-.15,-.39],[.08,.05,-.39],.019,violet);line(head,[.08,.05,-.39],[-.05,.22,-.39],.021,violet);
  for(let s of [-1,1]){shard(head,[s*.22,.35,0],[s*.44,.91,.03],.13,plate);shard(head,[s*.39,.72,.02],[s*.67,.88,-.12],.075,ice);shard(head,[s*.25,.46,.09],[s*.14,1.01,.19],.085,bark);mesh(torso,ico,plate,[s*.51,.52,.02],[.27,.25,.32],[0,0,-s*.3]);
   const hip=group(g,s*.23,1.77,.02),knee=group(hip,s*.08,-.78,.16),ankle=group(knee,s*.03,-.76,-.15);rod(hip,[0,0,0],[s*.08,-.78,.16],.16,.115,bark);mesh(hip,ico,plate,[s*.03,-.34,.08],[.17,.32,.17]);mesh(knee,ico,plate,[0,0,0],[.15,.19,.17]);rod(knee,[0,0,0],[s*.03,-.76,-.15],.105,.065,bark);mesh(ankle,ico,plate,[0,-.10,-.08],[.16,.11,.25]);claws(ankle,0,-.13,-.14,1,bark);legs.push({hip,knee,phase:s>0?Math.PI:0});
   const shoulder=group(torso,s*.49,.52,0),elbow=group(shoulder,s*.24,-.78,.08);rod(shoulder,[0,0,0],[s*.24,-.78,.08],.14,.095,bark);mesh(shoulder,ico,plate,[s*.10,-.36,0],[.16,.37,.17]);rod(elbow,[0,0,0],[s*.11,-.75,-.15],.10,.075,bark);mesh(elbow,ico,plate,[s*.11,-.72,-.14],[.13,.21,.11]);for(let k=0;k<3;k++)shard(elbow,[s*.11+(k-1)*.07,-.82,-.14],[s*.14+(k-1)*.10,-1.18,-.23],.035,ice);arms.push({shoulder,elbow,phase:s>0?Math.PI:0,s});
  }
  return {g,animate(t,speed=0,mode='patrol'){let w=Math.min(1,speed/2);torso.rotation.z=Math.sin(t*3)*.035;head.rotation.y=Math.sin(t*1.5)*.12;for(let l of legs){let q=t*(mode==='patrol'?4:8)+l.phase;l.hip.rotation.x=Math.sin(q)*.43*w;l.knee.rotation.x=Math.max(0,-Math.sin(q))*.45*w;}for(let a of arms){let q=t*7+a.phase;a.shoulder.rotation.x=mode==='repelled'?-.65:Math.sin(q)*.36*w;a.shoulder.rotation.z=a.s*(mode==='repelled'?.45:.12);a.elbow.rotation.x=-.12-.2*w;}}};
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
 return {gema,bara,retak,scout,models:[gema,bara,retak,scout]};
}
root.TaigaCreatures={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
