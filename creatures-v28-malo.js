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
 // SCP-191 (DrClef and Sylocat), CC BY-SA 3.0. Original weathered dress and mechanical model.
 function cyborg(){
  const g=new T.Group(),body=group(g,0,.75,0),head=group(body,0,.46,0),arms=[],legs=[];
  const cloth=mat(0xd2d0c7),clothShade=mat(0xbdbdb8),dust=mat(0xa8a497),seam=mat(0xb0ada3),denim=mat(0x827f78),face=mat(0xc5a08a),hair=mat(0x553c32),steel=mat(0x82949a,{metalness:.65,roughness:.43}),black=mat(0x222c32),bolt=mat(0xbac1bc),screen=mat(0x344b4b,{emissive:0x176f69,emissiveIntensity:1.8}),iris=mat(0x546b67),white=mat(0xe0d8cb);
  const B=(p,m,pos,scale,rot)=>mesh(p,box,m,pos,scale,rot);
  // Loose, opaque, knee-length institutional dress. Elliptical rings create folded low-poly fabric.
  const dressRings=[[.35,.115,.090],[.27,.216,.135],[.09,.196,.145],[-.08,.216,.158],[-.23,.253,.176],[-.34,.278,.192]];
  const sectors=12,positions=[],geo=new T.BufferGeometry(),fabric=[cloth,clothShade,dust];
  const v=(r,j)=>{const [y,rx,rz]=dressRings[r],a=j/sectors*Math.PI*2,fold=1+(r>2?.055:0)*Math.cos(j*Math.PI);return [Math.cos(a)*rx*fold,y+(r===5?.013*Math.sin(j*2.2):0),Math.sin(a)*rz*fold]};
  for(let r=0;r<dressRings.length-1;r++)for(let j=0;j<sectors;j++){const a=v(r,j),b=v(r,j+1),c=v(r+1,j),d=v(r+1,j+1),i=positions.length/3;positions.push(...a,...c,...b,...b,...c,...d);const faded=(r*17+j*7)%11,dirty=r>=3&&faded<2;geo.addGroup(i,3,dirty?2:faded<4?1:0);geo.addGroup(i+3,3,r>=4&&faded===3?2:faded<5?1:0);}
  // Close the neckline and hem to prevent seeing through the clothing.
  for(const r of [0,dressRings.length-1])for(let j=0;j<sectors;j++){const i=positions.length/3,a=v(r,j),b=v(r,j+1);positions.push(0,dressRings[r][0],0,...(r===0?b:a),...(r===0?a:b));geo.addGroup(i,3,1);}
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.computeVertexNormals();const dress=mesh(body,geo,fabric,[0,0,0]);dress.name="SCP-191 weathered dress";fabric.forEach(m=>m.side=T.DoubleSide);
  for(let r=1;r<dressRings.length-1;r++){const a=v(r,9),b=v(r+1,9);line(body,[a[0],a[1],a[2]-.003],[b[0],b[1],b[2]-.003],.004,seam);}
  for(let j=0;j<sectors;j++)line(body,v(5,j),v(5,j+1),.006,seam);
  mesh(body,round,clothShade,[0,.345,0],[.118,.035,.092]);mesh(body,round,face,[0,.382,0],[.067,.065,.064]);
  B(body,clothShade,[-.102,.185,-.127],[.092,.085,.013],[0,.16,-.06]);B(body,seam,[-.102,.225,-.132],[.097,.012,.012],[0,.16,-.06]);
  mesh(body,round,clothShade,[0,.13,.148],[.17,.22,.07]);B(body,steel,[0,.11,.216],[.19,.24,.055]);B(body,black,[0,.11,.249],[.115,.16,.02]);B(body,screen,[0,.15,.263],[.07,.025,.01]);for(let i=0;i<3;i++)B(body,bolt,[-.055+i*.055,.022,.255],[.014,.025,.012]);
  // Head: human right eye, cheek and brow, left transceiver, non-graphic mechanical jaw.
  mesh(head,round,face,[0,.015,0],[.116,.148,.105]);mesh(head,round,hair,[0,.064,.025],[.123,.123,.108]);mesh(head,round,face,[.034,.005,-.049],[.078,.105,.068]);
  mesh(head,round,hair,[.057,.075,-.066],[.069,.067,.045],[0,0,-.25]);mesh(head,round,hair,[-.065,.08,-.050],[.062,.053,.055]);mesh(head,round,hair,[.092,-.01,.035],[.045,.115,.07]);
  B(head,white,[.042,.019,-.111],[.043,.022,.012]);B(head,iris,[.042,.019,-.119],[.018,.019,.007]);B(head,black,[.042,.019,-.124],[.008,.012,.004]);B(head,hair,[.043,.039,-.111],[.051,.009,.009],[0,0,-.10]);
  mesh(head,ico,face,[.012,-.014,-.111],[.024,.029,.025]);mesh(head,round,face,[.108,.002,.015],[.023,.038,.028]);
  mesh(head,ico,steel,[-.065,.012,-.068],[.061,.107,.064]);B(head,black,[-.059,.019,-.121],[.077,.036,.018]);B(head,screen,[-.059,.019,-.133],[.038,.014,.008]);
  B(head,steel,[-.10,-.011,-.004],[.05,.12,.095]);B(head,black,[-.13,-.005,-.006],[.018,.07,.063]);B(head,bolt,[-.13,.034,-.023],[.02,.018,.019]);B(head,screen,[-.13,-.025,-.024],[.012,.021,.02]);line(head,[-.105,.05,.015],[-.115,.125,.015],.006,steel);
  mesh(head,ico,steel,[0,-.085,-.044],[.10,.047,.076]);B(head,black,[.005,-.075,-.105],[.12,.018,.018]);for(let i=0;i<5;i++)B(head,bolt,[-.038+i*.021,-.075,-.117],[.008,.011,.007]);
  for(let s of [-1,1]){
   const hip=group(g,s*.105,.65,0),knee=group(hip,0,-.25,0);rod(hip,[0,0,0],[0,-.25,0],.067,.052,denim);mesh(knee,round,s===1?steel:face,[0,0,0],[.075,.067,.07]);
   if(s===1){rod(knee,[0,-.02,0],[0,-.22,0],.04,.045,black);for(let d of [-1,1])line(knee,[d*.042,-.02,-.025],[d*.038,-.22,-.025],.013,steel);B(knee,steel,[0,-.12,-.043],[.08,.13,.045]);B(knee,screen,[0,-.09,-.07],[.028,.035,.012]);}else rod(knee,[0,0,0],[0,-.22,0],.054,.037,face);
   B(knee,black,[0,-.25,-.034],[.13,.09,.20]);B(knee,s===1?steel:seam,[0,-.22,-.05],[.12,.068,.17]);B(knee,bolt,[0,-.24,-.132],[.09,.025,.012]);legs.push({hip,knee,s});
   const shoulder=group(body,s*.197,.27,0),elbow=group(shoulder,s*.018,-.18,0);rod(shoulder,[0,0,0],[s*.012,-.105,0],.076,.063,cloth);rod(shoulder,[s*.012,-.101,0],[s*.018,-.18,0],.045,.039,s===1?steel:face);mesh(elbow,round,s===1?steel:face,[0,0,0],[.047,.045,.045]);
   if(s===1){rod(elbow,[0,0,0],[0,-.15,0],.033,.029,black);B(elbow,steel,[0,-.074,-.023],[.09,.12,.046]);B(elbow,black,[0,-.067,-.049],[.074,.087,.015]);B(elbow,screen,[0,-.055,-.059],[.052,.047,.009]);for(let j=0;j<3;j++)B(elbow,bolt,[-.025+j*.025,-.098,-.059],[.012,.009,.009]);for(let j=0;j<2;j++)line(elbow,[.035,-.013,j*.025],[.038,-.143,j*.025],.009,steel);B(elbow,steel,[0,-.17,0],[.076,.055,.042]);for(let j=0;j<4;j++){let a=-.029+j*.019;rod(elbow,[a,-.19,0],[a,-.229,-.007],.008,.007,steel);mesh(elbow,ico,bolt,[a,-.21,0],[.01,.012,.01]);}line(elbow,[-.036,-.155,0],[-.055,-.192,-.018],.009,steel);}
   else {rod(elbow,[0,0,0],[0,-.145,0],.044,.031,face);mesh(elbow,round,face,[0,-.18,-.006],[.038,.056,.026]);}
   arms.push({shoulder,elbow,s});
  }
  const bounds=new T.Box3().setFromObject(g);for(const child of g.children)child.position.y-=bounds.min.y;g.scale.setScalar(1.4/(bounds.max.y-bounds.min.y));
  return {g,animate(t,speed=0,mode='neutral'){const pose=mode==='friendly'?1:mode==='hostile'?-1:0;body.rotation.z=Math.sin(t*1.6)*.018;head.rotation.x=pose<0?.12:.03*Math.sin(t*2);head.rotation.y=pose<0?.22:.06*Math.sin(t*1.2);for(const a of arms){a.shoulder.rotation.z=a.s*(pose<0?.06:.13);a.shoulder.rotation.x=a.s===1?(pose>0?-.49:pose<0?-.14:-.22):-.07;a.elbow.rotation.x=a.s===1?(pose>0?-.93:-.39):-.16;}for(const l of legs){l.hip.rotation.x=Math.sin(t*5+l.s)*Math.min(1,speed)*.12;l.knee.rotation.x=.03;}}};
 }
 // DayBreak: original stylized, distorted humanoid silhouette. Matte flesh-colored facets, no graphic wounds.
 function anomaly(){
  const g=new T.Group(),body=group(g,0,1.06,0),head=group(body,0,.68,-.03),limbs=[];
  const flesh=mat(0x8b554b),warm=mat(0xb47764),shade=mat(0x593934),dull=mat(0x724740),eye=mat(0x241c20);
  mesh(body,round,flesh,[0,.18,0],[.30,.46,.19],[0,0,.12]);mesh(body,ico,warm,[.08,.45,-.02],[.29,.23,.18],[0,0,-.12]);
  mesh(body,round,shade,[-.11,-.08,-.02],[.20,.27,.17]);mesh(head,round,warm,[0,.04,0],[.15,.23,.13],[0,0,.20]);mesh(head,ico,flesh,[.03,-.13,-.03],[.115,.15,.10]);
  mesh(head,box,eye,[-.06,.07,-.115],[.045,.025,.026],[0,0,.15]);mesh(head,box,eye,[.06,.055,-.12],[.034,.02,.026]);mesh(head,ico,shade,[.01,-.035,-.112],[.061,.05,.025]);
  for(let i=0;i<8;i++){const u=(i-3.5)*.06;shard(body,[u,.18,-.155],[u*.8,-.18-((i*5)%4)*.055,-.17],.045,i%3?flesh:dull);shard(head,[u*.44,-.05,-.10],[u*.48,-.17-(i%3)*.035,-.085],.024,i%2?dull:flesh)}
  for(let s of [-1,1]){
   const hip=group(g,s*.13,1.0,0),knee=group(hip,s*.025,-.45,0);rod(hip,[0,0,0],[s*.025,-.45,0],.11,.084,flesh,7);rod(knee,[0,0,0],[0,-.45,.015],.084,.055,dull,7);mesh(knee,ico,shade,[0,-.46,-.035],[.093,.085,.17]);shard(knee,[s*.06,-.14,-.05],[s*.04,-.39,-.055],.04,warm);
   const shoulder=group(body,s*.26,.40,0),elbow=group(shoulder,s*.10,-.38,.02);rod(shoulder,[0,0,0],[s*.10,-.38,.02],.095,.063,warm,7);rod(elbow,[0,0,0],[s*.08,-.40,0],.065,.038,flesh,7);mesh(elbow,ico,dull,[s*.08,-.43,-.02],[.066,.11,.052]);
   for(let i=0;i<3;i++)shard(elbow,[s*.06+(i-1)*.025,-.44,-.015],[s*.07+(i-1)*.027,-.59-(i%2)*.04,-.035],.023,flesh);limbs.push({hip,knee,shoulder,elbow,s});
  }
  const b=new T.Box3().setFromObject(g);for(const child of g.children)child.position.y-=b.min.y;g.scale.setScalar(1.95/(b.max.y-b.min.y));
  return {g,animate(t,speed=0,mode='stalk',attack=0){const f= Math.min(1,speed/3.6);body.rotation.z=Math.sin(t*2.8)*.12;body.rotation.x=-.13;head.rotation.z=.16+Math.sin(t*2)*.09;for(const l of limbs){const q=Math.sin(t*5.2+(l.s===1?Math.PI:0));l.hip.rotation.x=q*.45*f;l.knee.rotation.x=Math.max(q,0)*.38*f;l.shoulder.rotation.x=-.27-q*.18*f-(attack>1.7?.55:0);l.shoulder.rotation.z=l.s*.16;l.elbow.rotation.x=-.22;}}};
 }
 // Guardian of the blue forest, from SCP-860 and its exploration logs (Enma Ai), CC BY-SA 3.0. Original TAIGA model:
 // a big cat-like body of bark plates and grey moss, broad tail, pointed ears, yellow marks that show through the fog.
 function guardian(){
  const g=new T.Group(),body=group(g,0,1.22,0),chest=group(body,0,.06,-.52),neck=group(chest,0,.16,-.38),head=group(neck,0,.17,-.36),tail=[],legs=[];
  const barkA=mat(0x3a3a37),barkB=mat(0x4b4a43),barkC=mat(0x2a2c2c),moss=mat(0x747b72),mossDark=mat(0x565e58),mark=mat(0xe8c21e,{emissive:0xc79a08,emissiveIntensity:1.1}),eye=new T.MeshBasicMaterial({color:0xffe45c,fog:false}),claw=mat(0x15181a);
  mesh(body,round,barkA,[0,0,.12],[.36,.36,.74]);mesh(body,ico,barkB,[0,.05,.66],[.34,.36,.40]);mesh(chest,round,barkB,[0,0,0],[.42,.46,.46]);mesh(chest,ico,barkC,[0,-.22,-.05],[.30,.27,.38]);
  // Overlapping bark plates along the flanks and hanging moss on the back.
  for(let i=0;i<7;i++){const z=.62-i*.2;for(const s of [-1,1]){mesh(body,ico,i%2?barkB:barkC,[s*.29,.10-(i%3)*.05,z],[.11,.24,.17],[.2,0,s*.35]);shard(body,[s*.16,.33,z],[s*(.34+(i%3)*.04),.02-(i%2)*.10,z+.08],.05,i%2?moss:mossDark)}shard(body,[0,.30,z],[0,.50+(i%2)*.07,z+.13],.07,i%2?mossDark:moss)}
  for(const s of [-1,1]){shard(chest,[s*.12,.10,-.42],[s*.30,-.24,-.26],.045,mark);shard(chest,[s*.34,.22,-.18],[s*.36,-.10,.05],.035,mark)}mesh(chest,ico,mark,[0,-.08,-.42],[.08,.13,.05]);
  rod(neck,[0,-.06,.12],[0,.12,-.24],.29,.22,barkA,7);for(let i=0;i<5;i++)shard(neck,[(i-2)*.09,.16,.05],[(i-2)*.13,.34-Math.abs(i-2)*.04,.18],.05,i%2?moss:mossDark);
  mesh(head,round,barkB,[0,0,0],[.225,.20,.25]);mesh(head,ico,barkA,[0,-.06,-.22],[.135,.105,.17]);mesh(head,ico,barkC,[0,.0,-.36],[.055,.04,.045]);const jaw=group(head,0,-.12,-.08);mesh(jaw,ico,barkC,[0,-.02,-.12],[.115,.05,.19]);
  for(const s of [-1,1]){shard(jaw,[s*.06,.0,-.26],[s*.055,.075,-.27],.018,bone);shard(head,[s*.13,.12,.02],[s*.22,.42,.08],.085,barkA);shard(head,[s*.135,.14,-.015],[s*.205,.33,.035],.045,mossDark);mesh(head,ico,eye,[s*.105,.045,-.205],[.040,.027,.024],[0,0,s*.35]);shard(head,[s*.045,.15,-.15],[s*.16,.10,-.17],.028,mark);shard(head,[s*.17,-.02,-.10],[s*.13,-.14,-.12],.026,mark)}
  shard(head,[0,.19,-.10],[0,.06,-.27],.03,mark);
  let joint=group(body,0,.10,.95);for(let i=0;i<5;i++){const w=.13+i*.028;rod(joint,[0,0,0],[0,-.03,.29],w*.62,w*.7,i%2?barkB:barkA,6);for(const s of [-1,1])shard(joint,[s*w*.5,.03,.05],[s*(w+.13),-.04,.27],.055,i%2?moss:mossDark);tail.push(joint);joint=group(joint,0,-.03,.27)}
  for(const s of [-1,1])for(const front of [1,0]){
   const hip=group(g,s*(front?.29:.27),front?1.17:1.15,front?-.58:.68),knee=group(hip,0,-.52,front?.05:.13),foot=group(knee,0,-.52,front?-.03:-.14);
   mesh(hip,ico,barkB,[0,-.08,0],[.17,.30,.22]);rod(hip,[0,0,0],[0,-.52,front?.05:.13],.16,.105,barkA,6);rod(knee,[0,0,0],[0,-.52,front?-.03:-.14],.105,.075,barkC,6);shard(hip,[s*.12,0,.02],[s*.15,-.36,.12],.05,moss);
   mesh(foot,round,barkA,[0,-.05,-.07],[.135,.085,.19]);for(let i=-1;i<=1;i++)shard(foot,[i*.075,-.06,-.2],[i*.09,-.11,-.34],.03,claw);legs.push({hip,knee,foot,phase:(s>0?0:Math.PI)+(front?0:Math.PI*.75)});
  }
  const b=new T.Box3().setFromObject(g);for(const child of g.children)child.position.y-=b.min.y;
  return {g,animate(t,speed=0,mode='stalk',attack=0){
   const run=speed>6,f=Math.min(1,speed/4),k=t*(run?11:5.2),low=mode==='stalk'?.10:0,size=run?.72:.40;
   for(const l of legs){const q=Math.sin(k+l.phase);l.hip.rotation.x=q*size*f;l.knee.rotation.x=-Math.max(0,Math.cos(k+l.phase))*size*1.1*f;l.foot.rotation.x=-l.hip.rotation.x*.4}
   body.rotation.x=(run?Math.sin(k)*.07:0)-(attack>0?.22:0);chest.rotation.x=low;head.rotation.x=-low+(attack>0?.25:.04*Math.sin(t*1.7));head.rotation.y=f?0:.18*Math.sin(t*.8);jaw.rotation.x=attack>0?-.55:mode==='hunt'?-.28:-.05;
   tail.forEach((j,i)=>{j.rotation.y=Math.sin(t*(run?6:1.9)-i*.7)*(.10+i*.035);j.rotation.x=(i?-.06:.22)});
  }};
 }
 // SCP-352 as Irpan asked for it: an old man in a forest sheriff uniform with a rifle.
 // Free adaptation of SCP-352 (Dr Gears, CC BY-SA 3.0). Forward = -Z.
 function sheriff(){
  const g=new T.Group(),body=group(g,0,1.0,0),head=group(body,0,.68,-.05),legs=[],arms=[];
  const shirt=mat(0x8a7650),shirtDark=mat(0x6d5d40),trouser=mat(0x39432f),hat=mat(0x5d4a30),band=mat(0x2c231a),belt=mat(0x33241a),gold=mat(0xd2a94c,{metalness:.6,roughness:.4}),old=mat(0xb08d7a),oldDark=mat(0x8d6c5c),grey=mat(0xc3c4bf),eye=mat(0xe9e4d2,{emissive:0x6d6a52,emissiveIntensity:.8}),wood=mat(0x54371f),iron=mat(0x353b3f,{metalness:.7,roughness:.45}),bootM=mat(0x2b2019),coatM=mat(0x4b5238);
  mesh(body,round,shirt,[0,.20,0],[.29,.38,.20],[.12,0,0]);mesh(body,round,shirtDark,[0,.42,.05],[.31,.16,.19],[.2,0,0]);mesh(body,box,shirtDark,[0,.18,-.19],[.035,.5,.02],[.08,0,0]);
  // Open vest, tie, star badge and shoulder patches.
  for(let s of [-1,1]){mesh(body,box,coatM,[s*.20,.17,-.12],[.17,.56,.17],[.08,s*.35,0]);mesh(body,box,shirtDark,[s*.09,.33,-.215],[.1,.1,.02]);mesh(body,box,gold,[s*.33,.40,-.02],[.05,.09,.1])}
  mesh(body,round,coatM,[0,.17,.10],[.28,.38,.15]);mesh(body,box,band,[0,.30,-.215],[.05,.26,.02]);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5+Math.PI/2;shard(body,[-.17,.34,-.232],[-.17+Math.cos(a)*.065,.34+Math.sin(a)*.065,-.236],.026,gold)}mesh(body,ico,gold,[-.17,.34,-.235],[.033,.033,.012]);
  mesh(body,box,belt,[0,-.13,0],[.50,.08,.36]);mesh(body,box,gold,[0,-.13,-.19],[.09,.07,.02]);for(let s of [-1,1])mesh(body,box,belt,[s*.24,-.18,-.08],[.09,.16,.13]);
  // Thin old face, hooked nose, long beard and a wide campaign hat.
  rod(body,[0,.48,-.01],[0,.62,-.05],.075,.065,oldDark);mesh(head,round,old,[0,.03,0],[.115,.155,.12]);mesh(head,ico,old,[0,.02,-.125],[.026,.05,.045],[.3,0,0]);
  for(let s of [-1,1]){mesh(head,ico,oldDark,[s*.07,-.01,-.085],[.035,.045,.03]);mesh(head,box,eye,[s*.045,.055,-.112],[.028,.014,.012]);mesh(head,box,grey,[s*.047,.085,-.118],[.058,.02,.022],[0,0,-s*.25]);mesh(head,ico,old,[s*.118,.02,.01],[.02,.04,.03]);mesh(head,round,grey,[s*.10,.01,.05],[.035,.09,.07]);shard(head,[s*.02,-.035,-.125],[s*.10,-.09,-.12],.024,grey)}
  for(let i=0;i<9;i++){const u=(i-4)*.024;shard(head,[u,-.06,-.085+Math.abs(u)*.5],[u*.7,-.29+Math.abs(u)*1.2-(i%2)*.03,-.13],.036,grey)}
  mesh(head,new T.CylinderGeometry(.27,.27,.018,14),hat,[0,.125,-.01],[1,1,1.06],[-.05,0,0]);mesh(head,new T.CylinderGeometry(.095,.135,.15,10),hat,[0,.20,0]);mesh(head,new T.CylinderGeometry(.138,.14,.035,10),band,[0,.145,0]);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;mesh(head,ico,hat,[Math.cos(a)*.05,.275,Math.sin(a)*.05],[.05,.03,.05])}mesh(head,ico,gold,[0,.155,-.137],[.026,.026,.01]);
  for(let s of [-1,1]){
   const hip=group(g,s*.12,.90,0),knee=group(hip,0,-.42,0);rod(hip,[0,0,0],[0,-.42,0],.125,.09,trouser,7);rod(knee,[0,0,0],[0,-.27,0],.09,.08,trouser,7);rod(hip,[s*.115,-.02,0],[s*.09,-.40,0],.016,.016,gold);
   rod(knee,[0,-.2,0],[0,-.42,0],.095,.085,bootM,7);mesh(knee,box,bootM,[0,-.44,-.06],[.14,.09,.29]);legs.push({hip,knee,s});
   const shoulder=group(body,s*.31,.40,.01),elbow=group(shoulder,0,-.30,0);rod(shoulder,[0,.03,0],[0,-.30,0],.1,.075,shirt,7);rod(elbow,[0,0,0],[0,-.25,0],.075,.055,shirt,7);mesh(elbow,round,old,[0,-.30,-.01],[.05,.075,.05]);arms.push({shoulder,elbow,s});
  }
  const gun=group(body,0,0,0);mesh(gun,box,wood,[0,-.02,.18],[.05,.13,.34],[.16,0,0]);mesh(gun,box,wood,[0,.015,-.22],[.05,.06,.42]);line(gun,[0,.05,.05],[0,.05,-.78],.018,iron);mesh(gun,box,iron,[0,.035,.02],[.045,.07,.2]);line(gun,[0,.10,-.12],[0,.10,.10],.02,iron);rod(gun,[.02,.03,.06],[.09,-.01,.08],.01,.01,iron);
  const b=new T.Box3().setFromObject(g);for(const c of g.children)c.position.y-=b.min.y;g.scale.setScalar(1.9/(b.max.y-b.min.y));
  return {g,animate(t,speed=0,mode='patrol',attack=0){
   const f=Math.min(1,speed/2),q=t*(speed>3?8:4),aim=mode==='aim'||attack>0,kick=attack>0?Math.min(1,attack*2.4):0;
   for(const l of legs){const a=Math.sin(q+(l.s>0?Math.PI:0));l.hip.rotation.x=a*.42*f;l.knee.rotation.x=-Math.max(0,-a)*.5*f}
   body.rotation.x=aim?0:-.10;body.rotation.z=Math.sin(q)*.02*f;head.rotation.x=aim?-.05:.08;head.rotation.z=aim?-.16:0;head.rotation.y=aim?0:Math.sin(t*.7)*.35;
   if(aim){gun.position.set(.13,.50,-.34+kick*.09);gun.rotation.set(kick*.10,0,0);arms[1].shoulder.rotation.set(1.15,0,-.25);arms[1].elbow.rotation.set(1.0,0,-.5);arms[0].shoulder.rotation.set(1.42,0,.62);arms[0].elbow.rotation.set(.22,0,.2)}
   else{gun.position.set(.02,.12,-.30);gun.rotation.set(-.25,.95,.1);arms[1].shoulder.rotation.set(.45,0,-.12);arms[1].elbow.rotation.set(.95,0,-.5);arms[0].shoulder.rotation.set(.62,0,.15);arms[0].elbow.rotation.set(.75,0,.55)}
  }};
 }
 // SCP-1000 (thedeadlymoose, CC BY-SA 3.0): original low-poly Bigfoot with a brow ridge and crest.
 function bigfoot(){
  const g=new T.Group(),body=group(g,0,1.25,0),head=group(body,0,1.0,-.22),legs=[],arms=[];
  const fur=mat(0x4a3324),light=mat(0x634632),dark=mat(0x32231a),hide=mat(0x4b3a33),frost=mat(0x8e9296),eye=mat(0xe2b063,{emissive:0xa8641c,emissiveIntensity:1.3}),teeth=mat(0xcfc6ae);
  mesh(body,round,fur,[0,.42,.02],[.52,.66,.38],[-.16,0,0]);mesh(body,round,light,[0,.45,-.16],[.36,.44,.25],[-.1,0,0]);mesh(body,round,dark,[0,.78,.10],[.60,.34,.36]);mesh(body,round,fur,[0,-.06,.02],[.42,.32,.33]);
  // Shaggy layered coat.
  for(let r=0;r<6;r++)for(let i=0;i<13;i++){const a=i*Math.PI*2/13+r*.24,y=.95-r*.21,w=[.44,.55,.54,.50,.45,.42][r],x=Math.cos(a)*w,z=Math.sin(a)*w*.70;shard(body,[x*.95,y,z*.95+.02],[x*1.12,y-.27-(i%3)*.05,z*1.14+.02],.085,(i+r)%4===0?light:(i*r)%5===2?dark:fur)}
  for(let i=0;i<9;i++)mesh(body,ico,frost,[(i-4)*.12,1.0-Math.abs(i-4)*.035,.06+(i%2)*.09],[.08,.035,.09]);
  mesh(head,round,fur,[0,.10,.03],[.215,.26,.23]);mesh(head,ico,dark,[0,.31,.06],[.10,.15,.19],[-.25,0,0]);mesh(head,round,hide,[0,.02,-.13],[.15,.17,.12]);mesh(head,ico,hide,[0,-.07,-.19],[.115,.09,.10]);
  mesh(head,box,dark,[0,.115,-.225],[.30,.055,.08],[.2,0,0]);mesh(head,ico,dark,[0,.01,-.262],[.05,.035,.03]);mesh(head,box,dark,[0,-.085,-.275],[.13,.022,.03]);
  for(let s of [-1,1]){mesh(head,ico,eye,[s*.065,.065,-.238],[.022,.018,.015]);shard(head,[s*.045,-.09,-.283],[s*.045,-.055,-.29],.012,teeth);for(let i=0;i<5;i++)shard(head,[s*(.17+.01*i),.12-i*.05,-.08+i*.03],[s*(.23+.01*i),-.12-i*.045,-.05+i*.04],.055,i%2?fur:light)}
  for(let i=0;i<6;i++)shard(head,[(i-2.5)*.042,-.12,-.17],[(i-2.5)*.05,-.30-(i%2)*.05,-.17],.045,fur);
  for(let s of [-1,1]){
   const hip=group(g,s*.23,1.18,0),knee=group(hip,s*.02,-.55,-.03);rod(hip,[0,.05,0],[s*.02,-.55,-.03],.23,.15,fur,7);rod(knee,[0,.02,0],[0,-.52,.05],.155,.105,fur,7);mesh(knee,ico,dark,[0,-.575,-.06],[.13,.085,.25]);for(let j=0;j<4;j++)mesh(knee,ico,hide,[(j-1.5)*.06,-.60,-.28],[.032,.03,.05]);
   for(let i=0;i<7;i++){const a=i*.9;shard(hip,[Math.cos(a)*.17,-.12,Math.sin(a)*.15],[Math.cos(a)*.21,-.44,Math.sin(a)*.18],.08,i%3?fur:light);shard(knee,[Math.cos(a)*.11,-.08,Math.sin(a)*.11],[Math.cos(a)*.16,-.42,Math.sin(a)*.15+.03],.06,i%2?fur:dark)}legs.push({hip,knee,s});
   const shoulder=group(body,s*.54,.80,0),elbow=group(shoulder,s*.09,-.60,0);rod(shoulder,[0,.05,0],[s*.09,-.60,0],.19,.125,fur,7);rod(elbow,[0,.02,0],[s*.01,-.55,-.05],.135,.095,fur,7);mesh(elbow,ico,hide,[s*.01,-.66,-.06],[.10,.15,.075]);
   for(let j=0;j<4;j++)rod(elbow,[s*.01+(j-1.5)*.045,-.74,-.07],[s*.01+(j-1.5)*.05,-.90,-.11],.026,.018,hide);
   for(let i=0;i<8;i++){const a=i*.8;shard(shoulder,[Math.cos(a)*.13+s*.03,-.08-(i%2)*.14,Math.sin(a)*.13],[Math.cos(a)*.18+s*.07,-.46-(i%2)*.14,Math.sin(a)*.17],.075,i%3?fur:light);shard(elbow,[Math.cos(a)*.09,-.06-(i%2)*.12,Math.sin(a)*.09],[Math.cos(a)*.16,-.42-(i%2)*.13,Math.sin(a)*.15],.058,i%3?fur:dark)}arms.push({shoulder,elbow,s});
  }
  const b=new T.Box3().setFromObject(g);for(const c of g.children)c.position.y-=b.min.y;g.scale.setScalar(2.7/(b.max.y-b.min.y));
  return {g,animate(t,speed=0,mode='patrol',attack=0){
   const f=Math.min(1,speed/2.5),run=speed>5,q=t*(run?8.5:3.4),warn=mode==='warn',hit=attack>0?Math.sin(Math.min(1,attack*2)*Math.PI):0;
   body.rotation.x=(run?-.34:-.08)+(warn?.12:0);body.rotation.z=Math.sin(q)*.05*f;body.rotation.y=Math.sin(q)*.08*f;head.rotation.x=(run?.28:.05)+(warn?.22+Math.sin(t*13)*.03:0);head.rotation.y=warn||run?0:Math.sin(t*.5)*.3;
   for(const l of legs){const a=Math.sin(q+(l.s>0?Math.PI:0));l.hip.rotation.x=a*(run?.75:.45)*f;l.knee.rotation.x=-Math.max(0,-a)*(run?1:.55)*f}
   for(const a of arms){const u=Math.sin(q+(a.s>0?0:Math.PI)),beat=warn?Math.sin(t*9+(a.s>0?Math.PI:0)):0;a.shoulder.rotation.x=warn?.95+beat*.22:u*.5*f+hit*1.9;a.shoulder.rotation.z=a.s*(warn?.30:.10);a.elbow.rotation.x=warn?1.35-beat*.3:.22+(run?.35:0);a.elbow.rotation.z=warn?-a.s*.55:0}
  }};
 }
 // SCP-953 (DrClef, CC BY-SA 3.0), revealed: fox head, tail and claws in torn dark clothes.
 function fox(){
  const g=new T.Group(),body=group(g,0,.98,0),head=group(body,0,.64,-.09),legs=[],arms=[],tail=[];
  const fur=mat(0xa3562a),pale=mat(0xd8cbb8),dark=mat(0x2b211e),cloth=mat(0x2f3340),clothShade=mat(0x232631),eye=mat(0xffd65c,{emissive:0xd98a12,emissiveIntensity:2}),nail=mat(0x1b1716),tooth=mat(0xe8e0cb);
  mesh(body,round,cloth,[0,.18,0],[.25,.38,.17],[-.1,0,0]);mesh(body,round,clothShade,[0,.40,.03],[.28,.16,.17]);mesh(body,round,pale,[0,.38,-.12],[.13,.17,.08]);for(let i=0;i<10;i++){const a=i*Math.PI/5;shard(body,[Math.cos(a)*.2,-.05,Math.sin(a)*.14],[Math.cos(a)*.27,-.38-(i%3)*.07,Math.sin(a)*.2],.09,i%2?cloth:clothShade)}
  mesh(head,round,fur,[0,.05,0],[.13,.13,.14]);rod(head,[0,.03,-.08],[0,-.02,-.30],.085,.03,fur,6);rod(head,[0,-.02,-.08],[0,-.055,-.26],.065,.02,pale,6);mesh(head,ico,dark,[0,-.005,-.31],[.026,.022,.022]);
  for(let s of [-1,1]){shard(head,[s*.075,.13,.01],[s*.13,.36,.02],.062,fur);shard(head,[s*.078,.14,-.015],[s*.125,.31,-.005],.034,dark);mesh(head,ico,eye,[s*.062,.075,-.118],[.026,.016,.016],[0,0,s*.4]);shard(head,[s*.10,.02,-.05],[s*.21,-.06,.03],.05,pale);for(let j=0;j<3;j++)shard(head,[s*.032,-.03,-.16-j*.045],[s*.032,-.07,-.165-j*.045],.009,tooth)}
  let p=group(body,0,-.08,.13);for(let i=0;i<6;i++){mesh(p,round,i>4?pale:fur,[0,-.02,.10],[.075+.022*Math.sin(i*.6)*2,.085+.02*Math.sin(i*.6)*2,.14]);tail.push(p);p=group(p,0,0,.18)}
  for(let s of [-1,1]){
   const hip=group(g,s*.11,.92,0),knee=group(hip,0,-.42,-.05),ankle=group(knee,0,-.33,.10);rod(hip,[0,0,0],[0,-.42,-.05],.11,.075,clothShade,7);rod(knee,[0,0,0],[0,-.33,.10],.07,.042,fur,6);rod(ankle,[0,0,0],[0,-.14,-.05],.04,.04,dark,6);mesh(ankle,ico,dark,[0,-.15,-.10],[.055,.035,.11]);legs.push({hip,knee,s});
   const shoulder=group(body,s*.26,.42,0),elbow=group(shoulder,s*.03,-.32,0);rod(shoulder,[0,0,0],[s*.03,-.32,0],.08,.055,cloth,7);rod(elbow,[0,0,0],[0,-.30,-.02],.055,.038,fur,6);mesh(elbow,ico,dark,[0,-.34,-.02],[.045,.07,.035]);for(let j=0;j<4;j++)shard(elbow,[(j-1.5)*.022,-.38,-.03],[(j-1.5)*.036,-.55,-.08],.014,nail);arms.push({shoulder,elbow,s});
  }
  const b=new T.Box3().setFromObject(g);for(const c of g.children)c.position.y-=b.min.y;g.scale.setScalar(1.8/(b.max.y-b.min.y));
  return {g,animate(t,speed=0,mode='hunt',attack=0){
   const f=Math.min(1,speed/4),q=t*11,hit=attack>0?Math.sin(Math.min(1,attack*2)*Math.PI):0;body.rotation.x=-.18-.28*f;head.rotation.x=.12+.24*f;body.rotation.z=Math.sin(q)*.04*f;
   for(const l of legs){const a=Math.sin(q+(l.s>0?Math.PI:0));l.hip.rotation.x=.12+a*.75*f;l.knee.rotation.x=-.1-Math.max(0,-a)*.8*f}
   for(const a of arms){a.shoulder.rotation.x=.75+Math.sin(q+(a.s>0?0:Math.PI))*.3*f+hit*1.1;a.shoulder.rotation.z=a.s*.2;a.elbow.rotation.x=.75-hit*.5}
   tail.forEach((s,i)=>{s.rotation.y=Math.sin(t*3-i*.6)*.16;s.rotation.x=i?-.10:.42});
  }};
 }
 // SCP-1471-A: original TAIGA concept-sheet interpretation. Fully solid, gender-neutral
 // canine skull, charcoal layered coat, long forearms and digitigrade stance. Forward = -Z.
 function malo(){
  const g=new T.Group(),rig=group(g),body=group(rig,0,1.18,0),head=group(body,0,.91,-.16);
  g.name='MalO SCP-1471-A';body.name='MalO torso rig';head.name='MalO skull rig';
  const fur=mat(0x30353e),under=mat(0x222730),ruff=mat(0x3a424e),hide=mat(0x33363b),
    furM=mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),
    ivory=mat(0xd6cbb4,{emissive:0x686563,emissiveIntensity:.13}),boneShade=mat(0xa69b89,{emissive:0x393736,emissiveIntensity:.12}),
    tooth=mat(0xded2b7),socket=mat(0x111418),eye=mat(0xd9e6ed,{emissive:0xc6e1ef,emissiveIntensity:1.3}),claw=mat(0x89847c);
  // Each ring of fur consists of tapered folded diamond tufts in one geometry per joint,
  // so overlapping shoulder mane and shaggy limbs don't require hundreds of draw calls.
  const tuftColors=[0x25282e,0x34383e,0x454b52,0x59626b,0x6d777f].map(c=>new T.Color(c));
  function coat(p,a,b,ra,rb,rows,n,depth=1,len=.20,seed=0){
   const A=vec(a),B=vec(b),axis=B.clone().sub(A).normalize(),ref=Math.abs(axis.z)<.9?new V3(0,0,1):new V3(1,0,0);
   const U=new V3().crossVectors(axis,ref).normalize(),W=new V3().crossVectors(axis,U).normalize();
   const pos=[],cols=[];
   const face=(v1,v2,v3,c1,c2,c3)=>{for(const [v,c] of [[v1,c1],[v2,c2],[v3,c3]]){pos.push(v.x,v.y,v.z);cols.push(c.r,c.g,c.b)}};
   for(let row=0;row<rows;row++)for(let j=0;j<n;j++){
    const k=row*n+j+seed,phi=j*Math.PI*2/n+row*.27+Math.sin(k*2.17)*.105,t=(row+.18)/rows;
    const radius=ra+(rb-ra)*t,rad=U.clone().multiplyScalar(Math.cos(phi)).addScaledVector(W,Math.sin(phi)*depth),
      tangent=U.clone().multiplyScalar(-Math.sin(phi)).addScaledVector(W,Math.cos(phi)*depth).normalize();
    const c=A.clone().lerp(B,t).addScaledVector(rad,radius*.88);
    const l=len*(.84+.31*(.5+.5*Math.sin(k*4.17))),width=radius*Math.PI/n*(1.0+.17*Math.sin(k*7.1));
    const left=c.clone().addScaledVector(tangent,-width).addScaledVector(axis,l*.27),right=c.clone().addScaledVector(tangent,width).addScaledVector(axis,l*.27);
    const peak=c.clone().addScaledVector(rad,width*.55).addScaledVector(axis,l*.35);
    const tip=c.clone().addScaledVector(axis,l).addScaledVector(rad,width*.48).addScaledVector(tangent,width*.16*Math.sin(k));
    const dark=tuftColors[k%2],mid=tuftColors[1+k%3],highlight=tuftColors[2+k%3];
    face(c,left,peak,dark,mid,highlight);face(c,peak,right,dark,highlight,mid);
    face(left,tip,peak,mid,dark,highlight);face(peak,tip,right,highlight,dark,mid);
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
   const obj=mesh(p,geo,furM,[0,0,0]);obj.name='MalO layered fur';return obj;
  }
  const V3=T.Vector3;
  // Narrow waist, sloped broad shoulder ruff and solid undercoat.
  mesh(body,round,under,[0,.025,.02],[.24,.21,.19]);
  mesh(body,round,fur,[0,.39,.05],[.24,.42,.18],[-.15,0,0]);
  mesh(body,round,ruff,[0,.68,.03],[.35,.29,.23],[-.19,0,0]);
  mesh(body,round,fur,[0,.28,-.07],[.18,.29,.12]);
  coat(body,[0,.57,.035],[0,-.13,.035],.28,.24,6,14,.80,.23,13);
  coat(body,[0,.18,.035],[0,-.17,.035],.23,.24,3,13,.83,.24,23);
  coat(body,[0,.88,.035],[0,.36,.035],.28,.345,5,16,.80,.32,32);
  // Thick secondary mane points toward the back and hangs over the shoulder blades.
  coat(body,[0,.92,.11],[0,.40,.20],.20,.24,4,12,.85,.34,65);
  rod(body,[0,.76,-.015],[0,.93,-.15],.14,.115,fur,8);
  mesh(head,round,under,[0,.01,.045],[.19,.225,.17]);
  coat(head,[0,.18,.055],[0,-.23,.08],.175,.19,4,12,.84,.27,85);
  // Hand-authored cranial shell sections, broad forehead tapering into a long canine rostrum.
  function shell(p,sections,m){
   const vertices=[],idx=[],N=10;
   for(const [z,y,rx,ry] of sections)for(let i=0;i<N;i++){
    const u=2*Math.PI*i/N;vertices.push(Math.cos(u)*rx,y+Math.sin(u)*ry,z);
   }
   for(let j=0;j<sections.length-1;j++)for(let i=0;i<N;i++){
    const k=(i+1)%N,a=j*N+i,b=j*N+k,c=(j+1)*N+i,d=(j+1)*N+k;
    idx.push(a,c,b,b,c,d);
   }
   for(let i=1;i<N-1;i++){idx.push(0,i,i+1);const q=(sections.length-1)*N;idx.push(q,q+i+1,q+i);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(idx);geo.computeVertexNormals();
   return mesh(p,geo,m,[0,0,0]);
  }
  const face=shell(head,[[.055,.075,.132,.155],[-.075,.065,.155,.154],[-.16,.005,.126,.114],[-.265,-.07,.088,.075],[-.365,-.113,.066,.062],[-.405,-.129,.050,.040]],ivory);
  face.name='MalO ivory canine skull';
  const fissure=mat(0x8f887d);
  line(head,[-.018,.172,-.081],[.005,.137,-.158],.0032,fissure);
  line(head,[.005,.137,-.158],[-.016,.068,-.218],.0028,fissure);
  line(head,[-.016,.068,-.218],[.010,.010,-.291],.0026,fissure);
  // Cheekbones, deeply recessed charcoal sockets, moon-white pupils, and raised brow.
  for(const s of [-1,1]){
   mesh(head,ico,boneShade,[s*.126,-.029,-.112],[.062,.089,.091],[.16,s*.30,s*.17]);
   rod(head,[s*.126,.015,-.143],[s*.073,-.087,-.267],.037,.021,ivory,6);
   const socketMesh=mesh(head,round,socket,[s*.091,.064,-.142],[.062,.069,.043],[-.08,s*.38,s*.26]);socketMesh.name='MalO recessed eye socket';
   const globe=mesh(head,round,eye,[s*.089,.063,-.193],[.031,.035,.023],[-.08,s*.38,s*.25]);globe.name='MalO moon-white eye';
   rod(head,[s*.027,.119,-.147],[s*.136,.107,-.112],.029,.030,ivory,6);
   // Upright furry ears with dark inset and flattened tips, never antlers.
   const ear=mesh(head,ico,ruff,[s*.125,.206,.03],[.088,.177,.064],[-.14,0,-s*.20]);ear.name='MalO pointed fur ear';
   mesh(head,ico,under,[s*.143,.225,-.007],[.052,.118,.026],[-.14,0,-s*.20]);
   shard(head,[s*.153,.24,.043],[s*.173,.365,.042],.052,fur);
   for(let j=0;j<3;j++)shard(head,[s*(.116+j*.024),.12-j*.020,.044],[s*(.175+j*.025),-.025-j*.06,.095],.041,j===1?ruff:fur);
  }
  // Nasal opening divided by a narrow ivory bridge; the jaw is separate and articulated.
  for(const s of [-1,1])mesh(head,ico,socket,[s*.021,-.128,-.403],[.023,.032,.010],[0,0,s*.12]);
  rod(head,[0,-.103,-.404],[0,-.153,-.407],.012,.009,boneShade,5);
  const jaw=group(head,0,-.068,-.055);jaw.name='MalO skull jaw';
  shell(jaw,[[.015,-.03,.107,.044],[-.10,-.077,.10,.032],[-.21,-.111,.071,.029],[-.33,-.115,.047,.023]],boneShade);
  for(const s of [-1,1]){
   for(let j=0;j<7;j++){const z=-.144-j*.034,x=s*(.103-j*.007),y=-.075-j*.017;
    rod(head,[x,y,z],[x*.96,y-.042,z-.011],.013,.006,tooth,5);
    rod(jaw,[x*.94,y+.015,z+.052],[x*.92,y+.038,z+.048],.012,.004,tooth,5);
   }
   shard(head,[s*.060,-.108,-.333],[s*.051,-.191,-.344],.019,tooth);
  }
  const legs=[],arms=[];
  for(const s of [-1,1]){
   // Long digitigrade limbs: knee forward, hock back, ankle forward again.
   const hip=group(rig,s*.15,1.14,.015),knee=group(hip,s*.012,-.49,-.11),
      hock=group(knee,-s*.012,-.39,.15),ankle=group(hock,0,-.19,-.10);
   hip.name='MalO hip '+s;knee.name='MalO knee '+s;hock.name='MalO hock '+s;ankle.name='MalO paw '+s;
   rod(hip,[0,0,0],[s*.012,-.49,-.11],.143,.09,fur,8);
   mesh(hip,round,fur,[0,-.19,-.045],[.143,.23,.131],[-.17,0,0]);
   coat(hip,[0,.06,0],[s*.012,-.49,-.11],.16,.095,5,11,.95,.23,120+s);
   rod(knee,[0,0,0],[-s*.012,-.39,.15],.087,.06,fur,7);
   coat(knee,[0,.045,0],[-s*.012,-.39,.15],.095,.064,4,10,.91,.19,141+s);
   rod(hock,[0,0,0],[0,-.19,-.10],.065,.044,hide,7);
   coat(hock,[0,0,0],[0,-.19,-.10],.058,.044,2,8,.90,.13,161+s);
   mesh(ankle,round,hide,[0,-.025,-.07],[.093,.060,.15]);
   for(let j=0;j<4;j++){const u=(j-1.5)*.046;
    mesh(ankle,ico,hide,[u,-.043,-.165],[.032,.036,.061]);
    shard(ankle,[u,-.035,-.185],[u,-.065,-.234+(j%2)*.008],.021,claw);
   }
   legs.push({hip,knee,hock,ankle,s});
   const shoulder=group(body,s*.285,.67,.015),elbow=group(shoulder,s*.085,-.45,-.015),wrist=group(elbow,s*.035,-.48,.02);
   shoulder.name='MalO shoulder '+s;elbow.name='MalO elbow '+s;wrist.name='MalO clawed hand '+s;
   mesh(shoulder,round,ruff,[0,-.044,.015],[.145,.18,.13]);
   rod(shoulder,[0,0,0],[s*.085,-.45,-.015],.125,.072,fur,8);
   coat(shoulder,[0,.08,.015],[s*.085,-.45,-.015],.136,.072,5,10,.91,.22,180+s);
   rod(elbow,[0,0,0],[s*.035,-.48,.02],.079,.050,fur,7);
   mesh(elbow,ico,fur,[s*.02,-.18,.01],[.085,.20,.07]);
   coat(elbow,[0,.035,0],[s*.035,-.48,.02],.096,.052,5,10,.94,.19,200+s);
   mesh(wrist,round,hide,[0,-.085,-.003],[.074,.115,.052]);
   for(let j=0;j<4;j++){const u=(j-1.5)*.039,length=.13+(j===1||j===2?.028:0);
    rod(wrist,[u,-.13,-.008],[u*1.17,-.13-length*.53,-.015],.025,.020,hide,6);
    rod(wrist,[u*1.17,-.13-length*.53,-.015],[u*1.23,-.13-length,-.052],.020,.014,hide,6);
    shard(wrist,[u*1.23,-.13-length,-.052],[u*1.17,-.17-length,-.105],.016,claw);
   }
   rod(wrist,[-s*.054,-.05,-.01],[-s*.101,-.149,-.054],.028,.019,hide,6);
   shard(wrist,[-s*.101,-.149,-.054],[-s*.097,-.205,-.09],.019,claw);
   arms.push({shoulder,elbow,wrist,s});
  }
  const bounds=new T.Box3().setFromObject(g);g.scale.setScalar(2.4/(bounds.max.y-bounds.min.y));rig.position.y=-bounds.min.y;
  const standing=rig.position.y,point=new T.Vector3();
  return {g,animate(t,speed=0,mode='patrol',attack=0){
   // Retain the event creature's locomotion cadence and attack pulse, with digitigrade paw contact.
   const f=Math.min(1,Math.max(0,speed)/4),q=t*9,hit=attack>0?Math.sin(Math.min(1,attack)*Math.PI):0,
    rush=mode==='hunt'||mode==='flank'||speed>6,friendly=mode==='friendly';
   rig.position.y=standing;body.rotation.x=-.07-.17*f-(rush?.09:0)-hit*.08;
   body.rotation.z=Math.sin(q)*.035*f;body.rotation.y=Math.sin(q)*.045*f;
   head.rotation.x=.08+.17*f+hit*.17;head.rotation.y=Math.sin(t*1.8)*.16*(1-.6*f);
   jaw.rotation.x=-(.02+hit*.34+(rush?.055:0));
   for(const l of legs){const wave=Math.sin(q+l.s*Math.PI/2);
    l.hip.rotation.x=wave*.64*f;l.knee.rotation.x=-Math.max(0,-wave)*.55*f;
    l.hock.rotation.x=Math.max(0,-wave)*.24*f;l.ankle.rotation.x=-l.hip.rotation.x-l.knee.rotation.x-l.hock.rotation.x;
   }
   for(const a of arms){a.shoulder.rotation.x=Math.sin(q-a.s*Math.PI/2)*.65*f+hit*1.4;a.shoulder.rotation.z=a.s*(friendly?.08:.11);
    a.elbow.rotation.x=-.10-hit*.45;a.wrist.rotation.x=-hit*.17;}
   // Lift the rig by the lowest paw's sole; no sinking or floating when sprinting or attacking.
   g.updateMatrixWorld(true);let lowest=Infinity;
   for(const l of legs){point.set(0,-.085,-.075);l.ankle.localToWorld(point);g.worldToLocal(point);lowest=Math.min(lowest,point.y)}
   rig.position.y-=lowest;
  }};
 }
 // Distinct original event silhouettes, sharing a procedural articulated skeleton.
 function eventBody(kind){
  const g=new T.Group(),shadow=kind==='shadow',sleep=kind==='sleeper',lights=kind==='headlights',two=kind==='twoface';
  const skin=mat(shadow?0x090910:sleep?0x96969a:lights?0x484944:0x7f302d,shadow?{transparent:true,opacity:.58,depthWrite:false}:sleep?{transparent:true,opacity:.66,depthWrite:false}:{});
  const dark=mat(shadow?0x050508:0x382321,shadow?{transparent:true,opacity:.42,depthWrite:false}:{});
  const pale=mat(0xb08a7f),eye=mat(lights?0xffffc2:0xd9d1c9,{emissive:lights?0xffffaa:0x4a3535,emissiveIntensity:lights?5:1});
  const body=group(g,0,1.14,0),head=group(body,0,.92,0),legs=[],arms=[];
  mesh(body,round,skin,[0,.4,0],[.26,.53,.19]);mesh(body,ico,dark,[0,.02,0],[.25,.19,.17]);
  for(let i=0;i<6;i++)mesh(body,ico,i%2?skin:dark,[0,.17+i*.105,-.14],[.22-i*.009,.055,.09]);
  if(lights){for(let s of [-1,1]){mesh(head,round,dark,[s*.15,0,0],[.15,.19,.16]);mesh(head,round,eye,[s*.15,.015,-.12],[.115,.13,.065]);}}
  else if(two){for(let s of [-1,1]){mesh(head,round,skin,[s*.13,.04,0],[.16,.23,.15]);for(let j of [-1,1])mesh(head,ico,dark,[s*.13+j*.053,.075,-.135],[.035,.036,.025]);mesh(head,ico,dark,[s*.13,-.06,-.14],[.067,.025,.02]);}}
  else {mesh(head,round,skin,[0,0,0],[.16,.22,.15]);for(let s of [-1,1])mesh(head,ico,shadow?eye:dark,[s*.065,.025,-.13],[.026,.045,.018]);}
  for(let s of [-1,1]){
   const hip=group(g,s*.13,1.12,0),knee=group(hip,0,-.53,0),shoulder=group(body,s*.28,.72,0),elbow=group(shoulder,s*.03,-.52,0);
   if(shadow){shard(hip,[0,0,0],[s*.12,-.9,0],.13,skin);}else {rod(hip,[0,0,0],[0,-.53,0],.11,.065,skin);rod(knee,[0,0,0],[0,-.49,0],.07,.04,dark);mesh(knee,ico,skin,[0,-.51,-.065],[.08,.05,.14]);}
   rod(shoulder,[0,0,0],[s*.03,-.52,0],.09,.045,skin);rod(elbow,[0,0,0],[0,-.48,0],.05,.025,skin);for(let j=0;j<3;j++)shard(elbow,[(j-1)*.045,-.45,0],[(j-1)*.06,-.6,-.05],.022,dark);
   legs.push({hip,knee,s});arms.push({shoulder,elbow,s});
  }
  g.scale.setScalar(lights?1.35:sleep?1.05:two?1.17:1);
  return {g,animate(t,speed=0,mode='hunt',attack=0){const f=Math.min(1,speed/4),q=t*9,hit=attack>0?Math.sin(Math.min(1,attack)*Math.PI):0,sit=mode==='sit';body.position.y= sit?.58:1.14+(shadow?.25+Math.sin(t*2)*.12:Math.abs(Math.sin(q))*.035*f);body.rotation.x=sit?.25:-.17*f;head.rotation.y=Math.sin(t*1.8)*.16;for(const l of legs){l.hip.position.y=sit?.58:1.12+(shadow?.25:0);l.hip.rotation.x=sit?-1.25:Math.sin(q+l.s*Math.PI/2)*.64*f;l.knee.rotation.x=sit?1.4:Math.max(0,-Math.sin(q+l.s*Math.PI/2))*.55*f}for(const a of arms){a.shoulder.rotation.x=sit?-.3:Math.sin(q-a.s*Math.PI/2)*.65*f+hit*1.4;a.shoulder.rotation.z=a.s*.11;a.elbow.rotation.x=sit?-.8:hit*.45}}};
 }
 function bloodHunter(){const g=new T.Group(),body=group(g,0,1.22,0),legs=[],red=mat(0x9c2b27),shade=mat(0x55211e),ivory=mat(0xb9a08c);mesh(body,round,red,[0,.14,0],[.42,.53,1.16]);for(let j=0;j<9;j++)shard(body,[0,.48,-.83+j*.21],[0,.72,-.83+j*.21],.11,shade);const head=group(body,0,.15,-1.1);mesh(head,round,red,[0,0,-.25],[.28,.27,.53]);mesh(head,round,shade,[0,-.19,-.27],[.23,.10,.45]);for(let i=0;i<8;i++)for(let s of [-1,1])shard(head,[s*.16,-.13,-.05-i*.074],[s*.14,-.22,-.04-i*.074],.025,ivory);for(let s of [-1,1])for(let z of [-.8,.67]){const hip=group(g,s*.32,1.24,z),knee=group(hip,s*.05,-.64,.15);rod(hip,[0,0,0],[s*.05,-.64,.15],.17,.09,red);rod(knee,[0,0,0],[0,-.53,-.16],.095,.06,shade);mesh(knee,ico,red,[0,-.56,-.24],[.13,.07,.22]);legs.push({hip,knee,s,z})}g.scale.setScalar(1.35);return {g,animate(t,speed=0,mode,attack=0){const f=Math.min(1,speed/3);body.rotation.x=Math.sin(t*8)*.07*f;head.rotation.x=-.1+Math.sin(t*5)*.075+attack*.14;for(const l of legs){const q=Math.sin(t*9+(l.s>0?Math.PI:0)+(l.z>0?Math.PI:0));l.hip.rotation.x=q*.65*f;l.knee.rotation.x=Math.max(0,-q)*.85*f}}}}
 function fleshLump(){const g=new T.Group(),red=mat(0x652a25),dark=mat(0x391a18);for(let i=0;i<17;i++){const a=i*2.4,r=.43*Math.sqrt(i/17);mesh(g,round,i%3?red:dark,[Math.sin(a)*r,.16+.11*Math.sin(i*4),Math.cos(a)*r],[.25,.22,.28],[i,0,a])}return {g,animate(){}}}
 return {guardian,wendigo,scout,cyborg,anomaly,sheriff,bigfoot,fox,followingShadow:()=>eventBody("shadow"),headlights:()=>eventBody("headlights"),sleepKiller:()=>eventBody("sleeper"),malo,scp939:bloodHunter,twoface:()=>eventBody("twoface"),fleshLump,models:[wendigo,scout,cyborg]};
}
root.TaigaCreatures={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);




