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
 // Original procedural interpretation of the TAIGA concept sheet; no external game asset.
 // SCP-323, Wilt, https://scp-wiki.wikidot.com/scp-323 (CC BY-SA 3.0).
 function wendigo(){
  const g=new T.Group(),pelvis=group(g,0,1.42,0),spine=group(pelvis,0,.10,0),neck=group(spine,0,.90,.025),head=group(neck,0,.16,-.06);
  const flesh=mat(0x635750),dark=mat(0x423a37),ridge=mat(0x82736b),frost=mat(0xadb9be),skull=mat(0xb8a99a),skullShade=mat(0x88796b),socket=mat(0x101416),horn=mat(0x6c5b4d),hornTip=mat(0xbaa991),hair=mat(0x222326),rag=mat(0x36312d),nail=mat(0x292320);
  const limb=(p,a,b,ra,rb,m=flesh)=>rod(p,a,b,ra,rb,m,7);
  // Tapered polygonal torso, prominent shoulders and bony dorsal ridge.
  mesh(pelvis,ico,dark,[0,-.04,.015],[.27,.20,.19]);
  mesh(spine,round,flesh,[0,.36,.025],[.26,.49,.165],[.09,0,0]);
  mesh(spine,ico,ridge,[0,.72,.015],[.43,.25,.21],[.10,0,0]);
  mesh(spine,ico,dark,[0,.22,-.04],[.20,.29,.145]);
  for(let s of [-1,1]){
   mesh(spine,ico,flesh,[s*.37,.68,.015],[.19,.24,.19],[0,0,s*.3]);
   for(let i=0;i<4;i++){let y=.62-i*.105,w=.29-i*.037;
    limb(spine,[0,y-.035,-.16],[s*w,y+.045,-.105],.037,.044,ridge);
    limb(spine,[s*w,y+.045,-.105],[s*(w+.02),y-.025,.045],.045,.023,flesh);
   }
   for(let i=0;i<5;i++)mesh(spine,ico,frost,[s*(.20+i*.048),.88-Math.abs(i-2)*.025,.025+(i%2)*.055],[.083,.035,.12],[.2,0,s*.13]);
  }
  for(let i=0;i<8;i++)mesh(spine,ico,ridge,[0,.09+i*.105,.16+Math.sin(i*.4)*.035],[.065,.083,.07],[.35,0,0]);
  limb(neck,[0,-.095,.04],[0,.17,0],.14,.10,dark);
  // Long cranial wedge, angular bone plates and deep hollow eyes. Forward = -Z.
  mesh(head,ico,skull,[0,.095,0],[.21,.23,.17],[.16,0,0]);
  mesh(head,ico,skull,[0,-.055,-.15],[.15,.16,.25],[.58,0,0]);
  mesh(head,ico,skullShade,[0,-.17,-.245],[.085,.15,.15],[.37,0,0]);
  for(let s of [-1,1]){
   mesh(head,ico,skull,[s*.15,.025,-.105],[.085,.13,.14],[0,0,s*.25]);
   mesh(head,ico,socket,[s*.146,.04,-.205],[.071,.082,.034],[0,s*.5,s*.2]);
   limb(head,[s*.045,-.085,-.21],[s*.045,-.26,-.34],.048,.016,skull);
   mesh(head,ico,socket,[s*.036,-.17,-.356],[.027,.053,.015]);
   // Frosted asymmetrical antler branching.
   const a=[s*.13,.22,.015],b=[s*.31,.35,.035],c=[s*.55,.40,.03],d=[s*.73,.56,.015],e=[s*.79,.73+(s===1?.08:0),-.05];
   limb(head,a,b,.075,.061,horn);limb(head,b,c,.061,.046,horn);limb(head,c,d,.046,.029,horn);limb(head,d,e,.029,.008,hornTip);
   limb(head,b,[s*.31,.52,-.02],.043,.008,hornTip);
   limb(head,c,[s*.48,.63,-.07],.042,.025,horn);limb(head,[s*.48,.63,-.07],[s*.42,.76,-.08],.025,.006,hornTip);
   limb(head,d,[s*.88,.64,.04],.027,.018,horn);limb(head,[s*.88,.64,.04],[s*.94,.81,.03],.018,.005,hornTip);
   for(let i=0;i<7;i++){let x=s*(.06+i*.028),z=.07+(i%3)*.045;
    shard(head,[x,.12,z],[x+s*.06,-.38-(i%4)*.07,z+.10],.044,hair);
   }
  }
  for(let i=0;i<8;i++)shard(head,[(i-3.5)*.044,.19,.11],[(i-3.5)*.046,-.44-(i%3)*.09,.23],.055,hair);
  // Torn layered waistcloth, rooted at the hip; facial and hand details remain mesh geometry.
  for(let i=0;i<11;i++){let a=i*Math.PI*2/11,x=Math.cos(a),z=Math.sin(a);let m=mesh(pelvis,ico,rag,[x*.21,-.20,z*.143],[.10,.29+(i%4)*.045,.059],[z*.18,a, x*.14]);}
  for(let s of [-1,1])limb(pelvis,[s*.26,.02,-.10],[-s*.18,-.11,-.17],.052,.04,rag);
  let legs=[],arms=[];
  for(let s of [-1,1]){
   const hip=group(pelvis,s*.16,-.04,0),knee=group(hip,s*.025,-.62,-.015),ankle=group(knee,-s*.02,-.60,.035);
   limb(hip,[0,0,0],[s*.025,-.62,-.015],.145,.083);mesh(hip,ico,dark,[0,-.29,.045],[.12,.29,.10]);mesh(knee,ico,ridge,[0,0,-.03],[.095,.13,.10]);
   limb(knee,[0,0,0],[-s*.02,-.60,.035],.090,.053);mesh(knee,ico,ridge,[0,-.26,-.045],[.084,.25,.055]);
   mesh(ankle,ico,flesh,[0,-.085,-.08],[.105,.095,.205]);
   for(let j=0;j<4;j++){let x=(j-1.5)*.05;limb(ankle,[x,-.09,-.14],[x*1.15,-.13,-.30+(j%2)*.025],.032,.020,ridge);shard(ankle,[x*1.15,-.13,-.28],[x*1.2,-.14,-.36+(j%2)*.02],.020,nail);}
   legs.push({hip,knee,ankle,s});
   const shoulder=group(spine,s*.37,.70,0),elbow=group(shoulder,s*.08,-.57,.01),wrist=group(elbow,s*.065,-.59,-.015);
   limb(shoulder,[0,0,0],[s*.08,-.57,.01],.125,.071);mesh(elbow,ico,ridge,[0,0,0],[.084,.12,.09]);
   limb(elbow,[0,0,0],[s*.065,-.59,-.015],.095,.053);limb(elbow,[s*.042,-.05,.03],[s*.073,-.51,.01],.04,.025,ridge);
   mesh(wrist,ico,flesh,[0,-.10,0],[.085,.15,.061]);
   for(let j=0;j<4;j++){let x=(j-1.5)*.043,l=.19+(j===1||j===2?.045:0);limb(wrist,[x,-.17,-.01],[x*1.25,-.17-l*.56,-.02],.027,.021,ridge);limb(wrist,[x*1.25,-.17-l*.56,-.02],[x*1.35,-.17-l,-.07],.021,.014,flesh);shard(wrist,[x*1.35,-.17-l,-.07],[x*1.26,-.22-l,-.11],.016,nail);}
   limb(wrist,[-s*.07,-.08,-.01],[-s*.14,-.19,-.06],.031,.021,flesh);shard(wrist,[-s*.14,-.19,-.06],[-s*.13,-.25,-.10],.023,nail);
   arms.push({shoulder,elbow,wrist,s});
  }
  // Calibrate the neutral stance to 3.4 m, including antlers.
  const bounds=new T.Box3().setFromObject(g),factor=3.4/(bounds.max.y-bounds.min.y);g.scale.setScalar(factor);pelvis.position.y-=bounds.min.y;
  const neutral=pelvis.position.y;const footProbe=new T.Vector3();
  return {g,animate(t,speed=0,mode='patrol',attack=0){
   const moving=Math.min(1,speed/3),rush=mode==='hunt'||mode==='flee'||mode==='tower',crouch=mode==='hunt'?.72:mode==='ambush'?.43:mode==='flee'?.58:0;
   const q=t*(rush?9:mode==='stalk'?4.2:3.2),calling=mode==='call',strike=Math.sin(Math.min(1,Math.max(0,attack/.46))*Math.PI);
   pelvis.position.y=neutral-crouch*.36+Math.abs(Math.sin(q))*.03*moving;
   pelvis.rotation.z=Math.sin(q)*.045*moving;
   spine.rotation.x=-crouch*.93+.03*Math.sin(t*2)-strike*.20;spine.rotation.z=Math.sin(q)*.035*moving;
   head.rotation.x=crouch*.80+(calling?-.28:0)+.05*Math.sin(t*2.4);head.rotation.y=calling?Math.sin(t*2)*.19:Math.sin(q*.5)*.055;
   for(const l of legs){const a=Math.sin(q+(l.s===1?Math.PI:0));l.hip.rotation.x=a*.60*moving-crouch*.38;l.knee.rotation.x=Math.max(0,a)*.72*moving+crouch*.60;l.ankle.rotation.x=-l.knee.rotation.x*.36;}
   for(const a of arms){const f=Math.sin(q+(a.s===1?0:Math.PI));a.shoulder.rotation.x=f*.32*moving+crouch*.56-strike*1.65;a.shoulder.rotation.z=a.s*(.10+crouch*.1+strike*.30);a.elbow.rotation.x=-.18-crouch*.36-Math.max(0,f)*.32*moving-strike*.50;a.wrist.rotation.x=.14+crouch*.25;}
   // Keep the lowest planted foot on the terrain through crouches and gait.
   g.updateMatrixWorld(true);let floor=Infinity;for(const l of legs){footProbe.set(0,-.14,-.20);l.ankle.localToWorld(footProbe);g.worldToLocal(footProbe);floor=Math.min(floor,footProbe.y);}pelvis.position.y-=floor;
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
 return {wendigo,scout,models:[wendigo,scout]};
}
root.TaigaCreatures={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);

