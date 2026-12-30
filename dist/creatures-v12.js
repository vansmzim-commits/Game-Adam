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
 // RONGGA: a three-legged forest colossus with a resonating chest.
 // A deliberately non-humanoid body and no loudspeaker-shaped head.
 function rongga(){
  const g=new T.Group(),body=group(g,0,6.15,0),legs=[],ribs=[];
  const wood=mat(0x3e332b),dry=mat(0x6b5645),lichen=mat(0x425447),pale=mat(0x9c9e89),inner=mat(0x101c20);
  const glow=mat(0x91b8a9,{emissive:0x396d63,emissiveIntensity:.65});
  mesh(body,round,wood,[0,.22,.05],[1.7,1.8,1.36]);
  mesh(body,ico,dry,[0,1.16,.28],[1.45,1.1,1.22],[.11,0,.2]);
  mesh(body,ico,lichen,[0,1.84,.54],[1.11,.75,1.0],[0,0,-.13]);
  // A dark, recessed resonant chamber sits within the torso, below the crown.
  const cavity=group(body,0,.20,-1.23);
  mesh(cavity,round,inner,[0,0,.025],[.91,1.24,.18]);
  const rim=mesh(cavity,new T.TorusGeometry(.89,.135,5,11),wood,[0,0,-.07],[1.12,1.44,1]);
  for(let i=0;i<7;i++){
   let a=-1.70+i*.57;
   const rib=group(cavity,Math.cos(a)*.56,Math.sin(a)*.82,-.21);
   rod(rib,[0,0,0],[Math.cos(a)*.39,Math.sin(a)*.45,-.04],.10,.045,pale);
   ribs.push(rib);
  }
  mesh(cavity,ico,glow,[0,0,-.16],[.11,.54,.08]);
  // Crown of irregular split roots: asymmetric, not a head or paired horns.
  for(let i=0;i<7;i++){
   let a=i*Math.PI*2/7,px=Math.cos(a),pz=Math.sin(a),top=2.9+.5*Math.sin(i*3.7);
   rod(body,[px*.63,1.40,pz*.65],[px*1.1,top,pz*.86],.25,.13,wood,5);
   shard(body,[px*1.1,top,pz*.86],[px*1.54,top+.58,pz*1.20],.13,dry);
   shard(body,[px*.88,top-.52,pz*.76],[px*1.65,top-.12,pz*1.12],.085,lichen);
  }
  // Three distinct supporting limbs: one forward, two rear.
  for(let i=0;i<3;i++){
   let a=-Math.PI/2+i*Math.PI*2/3,ux=Math.cos(a),uz=Math.sin(a);
   const hip=group(g,ux*.98,5.98,uz*.98),knee=group(hip,ux*1.05,-2.55,uz*1.05);
   const shin=group(knee,ux*.22,-.25,uz*.22);
   rod(hip,[0,0,0],[ux*1.05,-2.55,uz*1.05],.46,.29,wood,6);
   mesh(hip,ico,dry,[ux*.5,-1.12,uz*.5],[.49,.70,.45],[0,a,ux*.25]);
   mesh(knee,ico,lichen,[0,0,0],[.46,.53,.44]);
   rod(shin,[0,0,0],[-ux*.37,-2.88,-uz*.37],.30,.17,wood,5);
   mesh(shin,ico,dry,[-ux*.37,-2.9,-uz*.37],[.39,.21,.44]);
   for(let j=0;j<3;j++){let angle=a+(j-1)*.7;shard(shin,[-ux*.37,-2.91,-uz*.37],[-ux*.37+Math.cos(angle)*.74,-3.02,-uz*.37+Math.sin(angle)*.74],.13,dry)}
   for(let j=0;j<3;j++)rod(hip,[ux*.28,-.65-j*.48,uz*.28],[ux*.68,-.94-j*.48,uz*.68],.12,.065,lichen);
   legs.push({hip,knee,shin,phase:i*2.094,ux,uz});
  }
  // Hanging fibres and flakes of snow give the giant a weathered forest silhouette.
  for(let i=0;i<12;i++){let a=i*2.399,px=Math.cos(a),pz=Math.sin(a);shard(body,[px*1.36,-.14,pz*1.13],[px*1.48,-1.00-.36*Math.sin(i*3),pz*1.25],.08,i%3===0?pale:wood);if(i%3===0)mesh(body,ico,pale,[px*.82,1.38+Math.sin(i)*.25,pz*.92],[.35,.17,.31],[0,a,.1]);}
  return {g,animate(t,speed=0,mode='patrol'){
   const activity=Math.min(1,speed/4),flee=mode==='flee',listen=mode==='hunt'||mode==='tower'||mode==='lured';
   body.position.y=6.15+.12*Math.sin(t*3)*activity;body.rotation.z=.025*Math.sin(t*1.8);body.rotation.x=flee?-.15:listen?.05*Math.sin(t*4):.018*Math.sin(t*2);
   cavity.scale.set(1+(listen?.045:.015)*Math.sin(t*8),1+(listen?.035:.01)*Math.sin(t*8),1);
   glow.emissiveIntensity=listen?1+.3*Math.sin(t*7):.35;
   for(let i=0;i<ribs.length;i++)ribs[i].rotation.z=Math.sin(t*4+i)*.035;
   for(const l of legs){let q=t*(flee?5.3:listen?3.3:1.55)+l.phase;let stride=Math.sin(q)*.27*activity;l.hip.rotation.x=stride;l.hip.rotation.z=-stride*l.ux*.5;l.knee.rotation.x=-Math.max(0,Math.sin(q))*.24*activity;l.shin.rotation.z=.04*Math.cos(q)*activity;}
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
 return {rongga,scout,models:[rongga,scout]};
}
root.TaigaCreatures={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
