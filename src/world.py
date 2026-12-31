from pathlib import Path
s=Path('src/world.base').read_text().split('\n',1)[1]
s=s.replace('new T.WebGLRenderer({antialias:true})','new T.WebGLRenderer({canvas:can,antialias:true})').replace('document.body.append(R.domElement);','').replace('1.45','1.8').replace(',.006',',.008')
s=s.replace('[[0,0],[94','[[0,0],[0,-110],[94').replace('function raw(x,z){return','function raw(x,z){return -12+').replace('-245','-465').replace('800,800,400,400','1100,1100,440,440')
s=s.replace('let y=raw(x,z);','let y=raw(x,z);if(z<=0&&z>=-110)y*=Math.min(1,Math.max(0,(Math.abs(x)-5)/18));').replace('return y*f+raw(a,b)*(1-f)','return y*f+(a===0?0:raw(a,b))*(1-f)').replace('return y}\nfunction path','return y}\nfunction path')
s=s.replace('7200','13300').replace('650-325','1040-520').replace('abs(x)<9&&z>0&&z<33','abs(x)<9&&z>0&&z<18').replace('trees.push([x,z])','trees.push([x,z,l])').replace("add('shade',0x234165,x,y+.06,z,w*1.4,.02,w*1.4)","")
s=s.replace('of sites){let y=h(x,z);walls','of sites){if(!x&&!z)z=8;let y=h(x,z);walls').replace('if(x==0||x==94)','if(z==8||x==94)').replace('new T.PointLight(0xff962b,48,10)','new T.PointLight(0xff962b,32,9)').replace('S.add(lamp);','if(!x)S.add(lamp);')
s=s.replace("let arr=batches[type]??=[]","let arr=batches[type+'_'+Math.floor(x/70)+'_'+Math.floor(z/70)]??=[]").replace('for(let type in batches){let data=batches[type]',"for(let key in batches){let type=key.split('_')[0],data=batches[key]").replace('S.add(m)}','m.computeBoundingSphere();chunks.push(m);S.add(m)}')
s=s.replace('for(let key in batches)',Path('src/details').read_text()+'\nlet chunks=[];for(let key in batches)')
Path('dist/world.js').write_text(s)
s=s.replace('max(0,max(abs(x),abs(z))-465)*(.41+.13*sin(x*.063)+.11*cos(z*.09))','T.MathUtils.smoothstep(Math.pow(x**8+z**8,.125),402,545)*(35+10*sin(x*.025)+9*cos(z*.028))')
s=s.replace('flatShading:true','flatShading:false').replace('S.add(sky);','S.add(sky);').replace('1050,36,32','1210,64,48')
s=s.replace('let batches=',Path('src/ridge.js').read_text()+'\nlet batches=')
s=s.replace('0x9cb3c8','0xb6c7da').replace('0xa7bfd3,.008','0xb6c6d7,.006')
s=s.replace('0xcbe4ff,0x636588,1.64','0xc4d8f7,0x726461,1.45').replace('0xffdfc2,1.85','0xffdeb7,2.15')
s=s.replace('let g=new T.PlaneGeometry','let g=new T.PlaneGeometry')
s=s.replace('1.2));(onresize','2));(onresize').replace('1.8));(onresize','2));(onresize')
Path('dist/world.js').write_text(s)
s=s.replace("let chunks=[];", """
// Soft scalloped tiers and irregular hanging branch tips.
function boughs(){
 let verts=[],tri=[],rows=5,N=32
 for(let j=0;j<=rows;j++){
  for(let k=0;k<N;k++){
   let t=j/rows,a=k*Math.PI*2/N,flute=.1*cos(8*a)+.073*sin(5*a)+.08*cos(13*a),
   r=.018+Math.pow(t,1.18)*(1+flute),u=.5-t*(.91+flute*.34+.045*sin(k*2))
   verts.push(r*cos(a+.1*t),u,r*sin(a+.1*t))
   if(j){let v=j*N+k,w=j*N+(k+1)%N;tri.push(v-N,w-N,v,w-N,w,v)}
  }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(tri);geo.computeVertexNormals();return geo
}
let pine=boughs(),chunks=[];
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-45,right:45,bottom:-45,top:45,near:1,far:180});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00018;sun.shadow.normalBias=.045
S.add(sun.target)
for(let item of S.children)if(item.geometry===g)item.receiveShadow=true
""")
s=s.replace("new T.ConeGeometry(1,1,7)","pine").replace("new T.CylinderGeometry(1,1,1,7)","new T.CylinderGeometry(.72,1,1,16)").replace("new T.MeshLambertMaterial({flatShading:false})","new T.MeshLambertMaterial({side:type=='fir'?T.DoubleSide:T.FrontSide})").replace("m.computeBoundingSphere();","m.castShadow=m.receiveShadow=type!=='lit';m.computeBoundingSphere();")
s=s.replace('o.rotation.z=angle','o.rotation.set(0,type==="fir"?x*17+z*3:0,angle)')
s=s.replace('box(0x38282a,x,y+.25*j+.25,z,8.07,.04,6.06);',"""{
 for(let sign of [-1,1]){
 add('log',0x684232,x,y+.25*j+.22,z+sign*2.92,.13,8.42,.13,Math.PI/2)
 add('side',0x603926,x+sign*3.93,y+.25*j+.22,z,.13,6.48,.13)
 }}""").replace("type=='fir'?pine:", "type=='log'?new T.CylinderGeometry(1,1,1,16):type=='side'?new T.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2):type=='fir'?pine:").replace("z,.13,6.48,.13","z,.13,.13,6.48")
s=s.replace("z+q*3.06","z+q*3.09").replace("s*4.06","s*4.09").replace("z+3.05","z+3.12")
Path('dist/world.js').write_text(s)
s=s.replace('sectors=640,rings=60','sectors=164,rings=20').replace('vertexColors:true,fog:false','vertexColors:true,fog:false,flatShading:true').replace('flatShading:false','flatShading:true').replace('rows=5,N=32','rows=3,N=16').replace('new T.MeshLambertMaterial({side:type','new T.MeshLambertMaterial({flatShading:true,side:type')
s=s.replace("let pine=boughs()", """for(let i=0;i<1500;i++){
let u=(rnd()-.5)*980,v=(rnd()-.5)*980
if(i<44){u=(i%2?1:-1)*(3.6+2*rnd());v=-rnd()*100}
if(path(u,v)<3.3||sites.some(([a,b])=>hypot(a-u,b-v)<6))continue
let b=h(u,v),w=.2+rnd()*.74
add('stone',i%2?0x536782:0x405569,u,b+.12*w,v,w,w*.78,w*.9,.25)
add('stone',0xd5eaff,u,b+w*.44,v,w*.91,w*.53,w*.86,.2)
}
let pine=boughs()""").replace("geo=type=='log'","geo=type=='stone'?new T.DodecahedronGeometry(1,0):type=='log'").replace('0x19383d','0x165452').replace('0x102b32','0x103d48').replace('0x13313a','0x124551')
Path('dist/world.js').write_text(s)
# Nightfall: original faceted landscape with larger, fixed world and tiled terrain.
s=s.replace(',.07,1300',',.07,4700').replace('1210,64,48','4200,64,48')
s=s.replace('S.background=new T.Color(0xa7bfd3);S.fog=new T.FogExp2(0xa7bfd3,.008);','S.background=new T.Color(0x101a2b);S.fog=new T.FogExp2(0x101a2b,.009);')
s=s.replace('0xb6c6d7,.006','0x101a2b,.008')
s=s.replace('0xc4d8f7,0x726461,1.45','0x9ebdf8,0x212331,.52').replace('0xffdeb7,2.15','0xa5c8ff,.65')
s=s.replace('vec3(.39,.52,.65),vec3(.016,.054,.135)','vec3(.014,.026,.047),vec3(.002,.004,.015)').replace('vec3(-.52,.2,-1.)','vec3(-.52,.34,-1.)').replace('vec3(1.,.55,.26)*(.48*exp(-4.*r)+1.5*(1.-smoothstep(.031,.033,r)))','vec3(.49,.68,1.)*(.04*exp(-10.*r)+.9*(1.-smoothstep(.020,.022,r)))')
s=s.replace('[[0,0],[0,-110],[94,-86],[-135,-104],[173,126],[-128,155],[19,-221]]','[[0,0],[0,-110],[94,-86],[-135,-104],[173,126],[-128,155],[19,-221],[-440,280],[520,-390],[-740,-610],[680,740],[100,-980],[-1120,390],[1180,-860],[-1000,1100],[1020,1100]]')
s=s.replace('T.MathUtils.smoothstep(Math.pow(x**8+z**8,.125),402,545)*(35+10*sin(x*.025)+9*cos(z*.028))','T.MathUtils.smoothstep(hypot(x,z),100,220)*(18*sin(x*.004)*cos(z*.006)+14*cos((x+z)*.003)) + T.MathUtils.smoothstep(Math.pow(x**8+z**8,.125),1250,1570)*(50+18*sin(x*.008)+12*cos(z*.009))')
start=s.index('let g=new T.PlaneGeometry')
end=s.index('const horizons=',start)
s=s[:start]+'const terrainMaterial=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});\n'+Path('src/terrain.js').read_text()+s[end:]
s=s.replace('base=layer?552:874','base=layer?1850:2450').replace('off*104','off*200').replace('tall=layer?122:187','tall=layer?165:230')
s=s.replace('13300','58500').replace('1040-520','2980-1490').replace("Math.floor(x/70)","Math.floor(x/100)").replace("Math.floor(z/70)","Math.floor(z/100)")
s=s.replace('for(let item of S.children)if(item.geometry===g)item.receiveShadow=true','')
s=s.replace('let u=(rnd()-.5)*980,v=(rnd()-.5)*980','let u=(rnd()-.5)*2980,v=(rnd()-.5)*2980').replace('i<1500','i<5600')
# denser original geometry near trails, capped shared geometry per mesh kind
s=s.replace('rows=3,N=16','rows=3,N=10').replace('new T.CylinderGeometry(.72,1,1,16)','new T.CylinderGeometry(.72,1,1,8)')
s=s.replace("if(!x)S.add(lamp);","S.add(lamp);lamp.visible=false; cabinLights.push(lamp);").replace('function box(...a)','const cabinLights=[];\nfunction box(...a)')
s=s.replace('m.computeBoundingSphere();chunks.push(m);S.add(m)','m.computeBoundingSphere();chunks.push(m);S.add(m);delete batches[key]')
# Cache geometry per type; avoid thousands of duplicate geometry buffers.
s=s.replace('for(let key in batches){','const geoCache={},matCache={};for(let key in batches){')
s=s.replace("geo=type=='stone'","geo=geoCache[type]??=(type=='stone'").replace('new T.BoxGeometry(),m=new T.InstancedMesh(geo,type==','new T.BoxGeometry()),m=new T.InstancedMesh(geo,matCache[type]??=(type==').replace("T.FrontSide}),data.length)","T.FrontSide})),data.length)")
Path('dist/world.js').write_text(s)
# Overcast low sun, layered cloud silhouettes and cold atmospheric scattering.
start=s.index('fragmentShader:`')
end=s.index('`}));S.add(sky)',start)
shader="""fragmentShader:`varying vec3 p;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 d=normalize(p);vec3 sd=normalize(vec3(-.52,.29,-1.));float r=distance(d,sd);
 vec2 uv=d.xz/(max(.06,d.y)+.23);
 float cloud=noise(uv*2.4)*.55+noise(uv*5.8)*.28+noise(uv*12.)*.17;
 float veil=smoothstep(.27,.63,cloud);
 vec3 col=mix(vec3(.055,.082,.12),vec3(.012,.021,.039),smoothstep(.0,.8,d.y));
 col=mix(col,vec3(.025,.038,.057),veil*.8);
 float glow=exp(-r*r*18.)*(.28+.4*(1.-veil));
 col+=vec3(.67,.43,.25)*glow;
 col+=vec3(1.,.76,.48)*(.21*(1.-veil))*(1.-smoothstep(.028,.065,r));
 col=mix(col,vec3(.04,.06,.09),smoothstep(.23,-.03,d.y)*.65);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}
"""
s=s[:start]+shader+s[end:]
s=s.replace('new T.Color(0xa7bfd3)','new T.Color(0x162235)').replace('0x101a2b,.008','0x162235,.008').replace('0x9ebdf8,0x212331,.52','0x9ebdf8,0x212331,.72').replace('0xa5c8ff,.65','0xffd2a0,.74')
s=s.replace('smoothstep(.23,-.03,d.y)','(1.-smoothstep(-.03,.23,d.y))')
Path('dist/world.js').write_text(s)

# Mark successful world initialization for the WebGL error fallback.
s += "\nwindow.taigaWorldReady=true;\n"
Path("dist/world.js").write_text(s)
# Dynamic overcast day/night cycle: the visible glow and shadow light use one direction.
s=s.replace('new T.ShaderMaterial({side:T.BackSide,','new T.ShaderMaterial({uniforms:{sunDir:{value:new T.Vector3(-.52,.29,-1).normalize()},daylight:{value:.6},cloudTime:{value:0}},side:T.BackSide,')
s=s.replace('varying vec3 p;\nfloat hash','varying vec3 p;\nuniform vec3 sunDir; uniform float daylight; uniform float cloudTime;\nfloat hash')
s=s.replace('vec3 sd=normalize(vec3(-.52,.29,-1.))','vec3 sd=normalize(sunDir)')
s=s.replace('vec2 uv=d.xz/(max(.06,d.y)+.23);','vec2 uv=d.xz/(max(.06,d.y)+.23)+vec2(cloudTime*.006,cloudTime*.003);')
s=s.replace('gl_FragColor=vec4(col,1.);','col=mix(col*vec3(.20,.35,.64),col,daylight); gl_FragColor=vec4(col,1.);')
s=s.replace('window.taigaWorldReady=true;', '''const ambient=S.children.find(o=>o.isHemisphereLight);
const spawnGlow=new T.SpotLight(0xffcc8e,500,75,Math.PI/8,.85,1.4);
spawnGlow.position.set(-20,36,-25);spawnGlow.target.position.set(0,0,0);S.add(spawnGlow,spawnGlow.target);
let worldTime=0;const sunDirection=new T.Vector3(),fogNight=new T.Color(0x0b1423),fogDay=new T.Color(0x354659);
function updateAtmosphere(dt,x,y,z){
 worldTime+=dt;
 const phase=.32+worldTime/1200*Math.PI*2;
 sunDirection.set(-.52*Math.cos(phase),Math.sin(phase),-Math.cos(phase)).normalize();
 const daylight=T.MathUtils.smoothstep(sunDirection.y,-.12,.24);
 sky.material.uniforms.sunDir.value.copy(sunDirection);sky.material.uniforms.daylight.value=daylight;sky.material.uniforms.cloudTime.value=worldTime;
 S.fog.color.copy(fogNight).lerp(fogDay,daylight*.55);S.background.copy(S.fog.color);
 ambient.intensity=.23+daylight*.49;sun.intensity=.12+daylight*.62;
 sun.color.set(daylight>.15?0xffd2a0:0x7799c8);spawnGlow.intensity=500*daylight;
 sun.target.position.set(x,y,z);sun.position.copy(sun.target.position).addScaledVector(sunDirection.y>0?sunDirection:new T.Vector3(.4,.65,.4).normalize(),112);
}
window.taigaWorldReady=true;''')
Path('dist/world.js').write_text(s)
# Survival 11: taller mature spruce stands, layered irregular canopy and exposed earth.
start=s.index('for(let k=0;k<58500;k++)')
end=s.index('const cabinLights=',start)
s=s[:start]+'''function tallPine(x,z,preset=0){
 const y=h(x,z),l=preset||16+rnd()*15,w=l*(.125+.055*rnd()),radius=.28+l*.009;
 trees.push([x,z,l,radius]);
 add('pole',0x4c382b,x,y+l*.35,z,radius,l*.72,radius);
 const snowy=rnd()>.25;
 for(let t=0;t<5;t++){
  const a=w*(1-t*.16),b=l*(.275+.142*t),col=t%2?0x294b49:0x1c3734;
  add('fir',col,x,y+b,z,a,l*.41,a);
  if(snowy&&((t+Math.floor(rnd()*3))%3!==0))add('fir',t%2?0x91aeb9:0xb5c6cb,x,y+b+.038*l,z,a*.82,l*.32,a*.82);
 }
}
for(let k=0;k<58500;k++){
 let x=rnd()*2980-1490,z=rnd()*2980-1490;
 if(path(x,z)<4||sites.some(([a,b])=>hypot(x-a,z-b)<14)||abs(x)<9&&z>0&&z<18)continue;
 tallPine(x,z);
}
''' +s[end:]
start=s.index('if(i%10===0&&i>=10){')
end=s.index('\n }',start)
s=s[:start]+'''if(i%10===0&&i>=10){let x=d*(5.2+rnd()*1.8),z=-i;tallPine(x,z,18+rnd()*8)}'''+s[end:]
# Avoid a snow-only rock landscape: snow caps are only placed in snow patches.
s=s.replace("add('stone',0xd5eaff,u,b+w*.44,v,w*.91,w*.53,w*.86,.2)","if(groundSnow(u,v)>.48)add('stone',0xd5eaff,u,b+w*.44,v,w*.91,w*.53,w*.86,.2)")
# Longer trees provide a canopy; fog obscures the far forest but not the near terrain.
s=s.replace('FogExp2(0x162235,.008)','FogExp2(0x162235,.009)')
Path('dist/world.js').write_text(s)
# Survival 13: use real species-specific, vertex-colored, instanced tree assets.
s=s.replace('function h(x,z){let y=raw(x,z);','function h(x,z){let y=raw(x,z);let baseDist=hypot(x,z);if(baseDist<25)return 0;if(baseDist<37)y*=T.MathUtils.smoothstep(baseDist,25,37);')
start=s.index('function tallPine(')
end=s.index('const cabinLights=',start)
s=s[:start]+'''const treeFactory=TaigaTrees.create(T),forestGrid=new Map(),forestCount={pine:0,redwood:0,banyan:0};
const gridKey=(x,z)=>Math.floor(x/15)+','+Math.floor(z/15);
function treePlace(x,z,species='pine',preset=0,force=false){
 const cfg=treeFactory.config[species],height=preset||(species==='pine'?24+rnd()*8:species==='redwood'?43+rnd()*10:11+rnd()*4),scale=height/cfg.height,widthScale=scale*(.88+rnd()*.24),radius=cfg.radius*widthScale;
 if(!force){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of forestGrid.get(gridKey(x+i*15,z+j*15))||[])if(hypot(x-t[0],z-t[1])<radius+t[3]+.9)return false}
 const variant=rnd()>.5?1:0,type='tree'+species+variant,y=h(x,z),k=type+'_'+Math.floor(x/100)+'_'+Math.floor(z/100),arr=batches[k]??=[];
 o.position.set(x,y-.09,z);o.rotation.set(0,rnd()*Math.PI*2,0);o.scale.set(widthScale,scale,widthScale);o.updateMatrix();
 arr.push([o.matrix.clone(),new T.Color().setScalar(.88+rnd()*.19)]);
 let t=[x,z,height,radius,species];trees.push(t);let g=gridKey(x,z);if(!forestGrid.has(g))forestGrid.set(g,[]);forestGrid.get(g).push(t);forestCount[species]++;return true;
}
// A few intentional landmarks are visible around the starting clearing.
const treeLandmarks=[[-28,-29,'pine',28],[36,-33,'redwood',48],[-41,30,'banyan',13],[45,42,'redwood',46]];
for(const [x,z,t,h] of treeLandmarks)treePlace(x,z,t,h,true);
for(let k=0;k<58500;k++){
 let x=rnd()*2980-1490,z=rnd()*2980-1490,b=rnd(),species=b<.015?'banyan':b<.08?'redwood':'pine';
 let space=species==='banyan'?11:species==='redwood'?7:3;
 if(path(x,z)<4+space*.46||hypot(x,z)<31+space||sites.some(([a,b])=>hypot(x-a,z-b)<14+space)||treeLandmarks.some(([a,b,t])=>hypot(x-a,z-b)<(t==='banyan'?14:t==='redwood'?10:6)))continue;
 treePlace(x,z,species);
}
function tallPine(x,z,preset=0){if(hypot(x,z)>31)treePlace(x,z,'pine',preset||28);}
''' +s[end:]
# main watchtower replaces only the cabin at site zero, radio remains separate.
s=s.replace('for(let [x,z] of sites){if(!x&&!z)z=8;','for(let [x,z] of sites.slice(1)){')
s=s.replace('if(z==8||x==94)','if(x==94)')
insert=s.index('for(let i=0;i<=100;i+=5)')
s=s[:insert]+'''const watch=TaigaWatchtower,watchLayout=watch.layout;
function rodBatch(col,a,b,radius){
 const aa=new V(...a),bb=new V(...b),delta=bb.clone().sub(aa),mid=aa.clone().add(bb).multiplyScalar(.5),key='pole_'+Math.floor(mid.x/100)+'_'+Math.floor(mid.z/100);
 o.position.copy(mid);o.quaternion.setFromUnitVectors(new V(0,1,0),delta.clone().normalize());o.scale.set(radius,delta.length(),radius);o.updateMatrix();(batches[key]??=[]).push([o.matrix.clone(),new T.Color(col)])
}
function watchLight(color,intensity,range,x,y,z){let l=new T.PointLight(color,intensity,range);l.position.set(x,y,z);S.add(l);l.visible=false;cabinLights.push(l)}
watch.build({box,rod:rodBatch,lit:(...a)=>add('lit',...a),light:watchLight,wallBox:()=>{}});
const rx=watchLayout.radioX,rz=watchLayout.radioZ;
walls.push([rx,rz,1.82,1.82]);
box(0x676a69,rx,.13,rz,4.1,.26,4.1);
for(let i=0;i<10;i++){
 const y=.26+i*3,c=i%2?0xa6aeb2:0x8e3d37,w0=1.6-i*.062,w1=w0-.062;
 for(const a of [-1,1])for(const b of [-1,1])rodBatch(c,[rx+a*w0,y,rz+b*w0],[rx+a*w1,y+3,rz+b*w1],.082);
 for(const a of [-1,1]){
  rodBatch(c,[rx-w0,y,rz+a*w0],[rx+w1,y+3,rz+a*w1],.052);rodBatch(c,[rx+w0,y,rz+a*w0],[rx-w1,y+3,rz+a*w1],.052);
  rodBatch(c,[rx+a*w0,y,rz-w0],[rx+a*w1,y+3,rz+w1],.052);rodBatch(c,[rx+a*w0,y,rz+w0],[rx+a*w1,y+3,rz-w1],.052);
  rodBatch(c,[rx-w0,y,rz+a*w0],[rx+w0,y,rz+a*w0],.06);rodBatch(c,[rx+a*w0,y,rz-w0],[rx+a*w0,y,rz+w0],.06);
 }
}
box(0x44474b,rx,30.35,rz,3.0,.19,3.0);rodBatch(0xb4baba,[rx,30.3,rz],[rx,34,rz],.064);
for(let s of [-1,1])rodBatch(0xa6b1b1,[rx+s*1.1,31.1,rz],[rx+s*1.1,32.9,rz],.065);
add('lit',0xff3e2d,rx,34.1,rz,.26,.36,.26);
box(0x676d70,watchLayout.generatorX,.09,watchLayout.generatorZ,2.05,.18,1.35);
rodBatch(0x22292b,[watchLayout.generatorX,.22,watchLayout.generatorZ+.3],[rx-1.5,.14,rz-1.3],.045);
function walkHeight(x,z){return h(x,z)+watch.elevation(x,z)}
''' +s[insert:]
# Custom tree geometries share only six mesh buffers. LOD swaps at chunk distance.
s=s.replace("geo=geoCache[type]??=(type=='stone'","treeKind=type.startsWith('tree')?type.slice(4,-1):null,variant=treeKind?Number(type.at(-1)):0,geo=geoCache[type]??=(treeKind?treeFactory.geometry(treeKind,variant):type=='stone'")
s=s.replace("matCache[type]??=(type=='lit'","matCache[type]??=(treeKind?treeFactory.material:type=='lit'")
s=s.replace("m.computeBoundingSphere();chunks.push(m);","m.computeBoundingSphere();if(treeKind){m.userData.treeFull=geo;m.userData.treeFar=treeFactory.geometry(treeKind,variant,true)}chunks.push(m);")
Path('dist/world.js').write_text(s)

# Survival 14: black distance fog, tighter 500 m camera, desaturated overcast sky.
s=s.replace(",.07,4700",",.07,500").replace("4200,64,48","490,64,48").replace("FogExp2(0x162235,.009)","FogExp2(0x0a0b0d,.0095)")
s=s.replace("fogNight=new T.Color(0x0b1423),fogDay=new T.Color(0x354659)","fogNight=new T.Color(0x050607),fogDay=new T.Color(0x16191b)")
s=s.replace("ambient.intensity=.23+daylight*.49;sun.intensity=.12+daylight*.62;","ambient.color.set(0xa4a9ad);ambient.groundColor.set(0x252525);ambient.intensity=.26+daylight*.47;sun.intensity=.10+daylight*.52;")
s=s.replace("sun.color.set(daylight>.15?0xffd2a0:0x7799c8)","sun.color.set(daylight>.15?0xc6c6c3:0x8e9399)")
s=s.replace("col=mix(col*vec3(.20,.35,.64),col,daylight);","float grey=dot(col,vec3(.299,.587,.114));col=mix(vec3(grey*.55),vec3(grey*1.55),daylight);col=mix(vec3(.008,.010,.012),col,smoothstep(-.12,.32,d.y));")
s=s.replace("function add(type,col,x,y,z,w,l,d,angle=0)","function add(type,col,x,y,z,w,l,d,angle=0,yawAngle=0)").replace('type==="fir"?x*17+z*3:0,angle','type==="fir"?x*17+z*3:yawAngle,angle')
s=s.replace("function walkHeight(x,z){return h(x,z)+watch.elevation(x,z)}","function walkHeight(x,z,level=0){return h(x,z)+level}")
Path('dist/world.js').write_text(s)

# Survival 16: seven enterable cabin designs with doors, and a branching river across the whole map.
def cut(a,b,new):
    global s
    i=s.index(a);s=s[:i]+new+s[s.index(b,i):]
def swap(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
cut('let sites=[','trees=[],walls=[];','const sites=TaigaCabins.sites;let ')
cut('function h(x,z){','function path(',"""function h(x,z){
 const baseDist=hypot(x,z);if(baseDist<25)return 0;
 const river=TaigaRiver.sample(x,z);let y=TaigaRiver.carve(river,raw(x,z));
 if(baseDist<37)y*=T.MathUtils.smoothstep(baseDist,25,37);
 if(z<=0&&z>=-110)y*=min(1,max(0,(abs(x)-5)/18));
 for(const s of TaigaCabins.padsAt(x,z)){if(!s.id)continue;const f=min(1,max(0,(hypot(x-s[0],z-s[1])-s.flat)/16));if(f<1){y=y*f+s.y*(1-f);break}}
 return river&&river.edge<TaigaRiver.BANK?min(y,TaigaRiver.channel(river)):y}
for(const s of TaigaCabins.all)if(s.id){const river=TaigaRiver.sample(s[0],s[1]);s.y=s[0]===0?0:s.type==='lake'?river.y+TaigaRiver.BANK_HEIGHT:TaigaRiver.carve(river,raw(s[0],s[1]))}
const riverEdge=(x,z)=>TaigaRiver.sample(x,z)?.edge??1e4;
""")
# Trails lead only to the cabins on the map, never to a false one.
swap('for(let [a,b] of sites.slice(1)){let t=','for(let [a,b] of trails){let t=')
swap('let trees=[],walls=[];','let trees=[],walls=[];const trails=sites.slice(1).filter(s=>s.type!=="false");')
# Pebbles and gravel show through beside the water.
swap('+(q-.5)*.10>.48,choices','+(q-.5)*.10-(riverEdge(x,z)<3?.4:0)>.48,choices')
swap('sites.some(([a,b])=>hypot(x-a,z-b)<14+space)','TaigaCabins.padsAt(x,z).some(s=>hypot(x-s[0],z-s[1])<s.clear+space)||riverEdge(x,z)<3+space*.5')
swap('if(path(u,v)<3.3||sites.some(([a,b])=>hypot(a-u,b-v)<6))continue','if(path(u,v)<3.3||TaigaCabins.padsAt(u,v).some(s=>hypot(u-s[0],v-s[1])<s.radius-2)||riverEdge(u,v)<1)continue')
cut('for(let [x,z] of sites.slice(1)){let y=h(x,z);walls','const watch=TaigaWatchtower',"""// Cabin parts are recorded in local space; compose them with the site transform and batch as instances.
const partMatrix=new T.Matrix4(),siteMatrix=new T.Matrix4(),siteTurn=new T.Quaternion(),UP=new V(0,1,0),pa=new V(),pb=new V();
function partAt(kind,p){
 if(kind==='rod'){const [,a,b,r]=p;pa.set(...a);pb.set(...b).sub(pa);o.position.copy(pa).addScaledVector(pb,.5);const l=pb.length();o.quaternion.setFromUnitVectors(UP,pb.normalize());o.scale.set(r,l,r)}
 else{const [,x,y,z,w,q,l,rx,ry,rz]=p;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,q,l)}
 o.updateMatrix();return o.matrix;
}
function cabinLight([c,power,range,x,y,z]){const l=new T.PointLight(c,power,range);l.position.set(x,y,z);l.visible=false;S.add(l);cabinLights.push(l);return l}
function cabinPart(site,kind,p){
 if(kind==='light'){cabinLight(p).position.applyMatrix4(siteMatrix);return}
 partMatrix.multiplyMatrices(siteMatrix,partAt(kind,p));
 const key=(kind==='rod'?'pole':kind)+'_'+Math.floor(site[0]/100)+'_'+Math.floor(site[1]/100);(batches[key]??=[]).push([partMatrix.clone(),new T.Color(p[0])]);
}
// False cabins move between rounds, so each is one movable group; all copies share the same instance buffers.
let falseMeshes=null;
function falseCabinModel(){
 if(!falseMeshes){const kinds={};for(const [kind,...p] of TaigaCabins.designs.false.parts)if(kind!=='light')(kinds[kind==='rod'?'pole':kind]??=[]).push([partAt(kind,p).clone(),new T.Color(p[0])]);
  falseMeshes=Object.entries(kinds).map(([type,list])=>{const m=new T.InstancedMesh(geoCache[type],matCache[type],list.length);list.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});m.computeBoundingSphere();m.castShadow=!['lit','glass'].includes(type);return m})}
 const g=new T.Group();for(const a of falseMeshes){const m=new T.InstancedMesh(a.geometry,a.material,0);m.count=a.count;m.instanceMatrix=a.instanceMatrix;m.instanceColor=a.instanceColor;m.boundingSphere=a.boundingSphere;m.castShadow=a.castShadow;m.receiveShadow=a.castShadow;g.add(m)}
 g.visible=false;S.add(g);return g;
}
for(const site of sites){if(site.type==='false')continue;siteTurn.setFromAxisAngle(UP,site.yaw);siteMatrix.compose(new V(site[0],site.y,site[1]),siteTurn,new V(1,1,1));TaigaCabins.build(site,(kind,p)=>cabinPart(site,kind,p))}
""")
swap("type=='lit'?new T.MeshBasicMaterial()","type=='lit'?new T.MeshBasicMaterial():type=='glass'?new T.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false})")
swap("type!=='lit'","type!=='lit'&&type!=='glass'")
swap('let pine=boughs()',Path('src/water.js').read_text()+'let pine=boughs()')
swap('sky.material.uniforms.cloudTime.value=worldTime;','sky.material.uniforms.cloudTime.value=worldTime;waterMap.offset.y=-(worldTime*.045)%1;')
# Global events: a red sky, and cabin windows that a blackout can switch off.
swap('cloudTime:{value:0}','cloudTime:{value:0},redEvent:{value:0},blueWorld:{value:0}')
swap('uniform float cloudTime;','uniform float cloudTime;\n uniform float redEvent; uniform float blueWorld;')
# SCP-860: the other world has the same clouds under a clear blue sky, day and night.
swap(' gl_FragColor=vec4(col,1.);',""" col=mix(col,vec3(col.r*1.55+glow*.4,col.g*.19,col.b*.12)+vec3(.14,.012,.008)+vec3(.95,.055,.012)*(1.-smoothstep(.025,.080,r)),redEvent);
 col=mix(col,mix(vec3(.10,.30,.66),vec3(.015,.10,.46),smoothstep(0.,.75,d.y))+vec3(.20,.34,.50)*veil*smoothstep(.02,.3,d.y)*.55,blueWorld);
 gl_FragColor=vec4(col,1.);""")
swap('m.castShadow=m.receiveShadow=',"m.userData.cabinLightSurface=type==='lit'||type==='glass';m.castShadow=m.receiveShadow=")
Path('dist/world.js').write_text(s)

# Survival 16.13: original midnight snowstorm atmosphere, layered steel-blue clouds
# and a bright southeast full moon. Keep the event sky overrides and day/night cycle.
swap('daylight:{value:.6}', 'daylight:{value:0},moonDir:{value:new T.Vector3(1,.72,1).normalize()}')
swap('uniform vec3 sunDir; uniform float daylight;', 'uniform vec3 sunDir; uniform vec3 moonDir; uniform float daylight;')
start=s.index(' vec3 col=mix(vec3(.055,.082,.12)')
end=s.index(' col=mix(col,vec3(col.r*1.55',start)
s=s[:start]+""" // Original five-color midnight palette in linear-light space.
 vec3 ink=pow(vec3(5.,8.,16.)/255.,vec3(2.2));
 vec3 navy=pow(vec3(16.,24.,43.)/255.,vec3(2.2));
 vec3 steel=pow(vec3(35.,54.,77.)/255.,vec3(2.2));
 vec3 slate=pow(vec3(73.,100.,124.)/255.,vec3(2.2));
 vec3 ice=pow(vec3(156.,182.,205.)/255.,vec3(2.2));
 float night=1.-daylight;
 // Two differently moving cloud decks and a dense snow veil hide the open sky.
 vec2 wind=vec2(cloudTime*.011,-cloudTime*.003);
 float highCloud=noise(uv*3.7-wind)*.62+noise(uv*9.2+wind)*.38;
 float deck=smoothstep(.20,.68,cloud*.73+highCloud*.27);
 float wisps=smoothstep(.30,.74,highCloud);
 float horizon=1.-smoothstep(.03,.43,d.y);
 vec3 col=mix(ink,navy,horizon);
 col=mix(col,mix(navy,steel,deck*.85),.40+.53*deck);
 col=mix(col,steel,wisps*.17);
 col+=ice*(.070*daylight);
 float glow=exp(-r*r*18.)*(.12+.12*(1.-deck))*daylight;
 col+=slate*glow;
 // Sun remains diffused by the winter clouds throughout the daytime.
 col+=ice*(.08*daylight)*(1.-smoothstep(.028,.12,r));
 vec3 md=normalize(moonDir);float mr=distance(d,md);
 vec3 mx=normalize(cross(vec3(0.,1.,0.),md));vec3 my=cross(md,mx);
 vec2 mUv=vec2(dot(d,mx),dot(d,my))/.048;
 float disc=1.-smoothstep(.047,.049,mr);
 float lunar=noise(mUv*4.7+vec2(7.3,1.4))*.75+noise(mUv*12.)*.25;
 float moonMask=night*(1.-redEvent)*(1.-blueWorld);
 // Bright cool lunar halo lights the edges of clouds, even behind falling snow.
 float broad=exp(-mr*mr*17.);
 float halo=exp(-mr*mr*95.);
 col+=(slate*(broad*.42+halo*.65)+ice*halo*(.08+.22*deck))*moonMask;
 col+=ice*broad*wisps*.13*moonMask;
 col+=mix(ice,vec3(.97,.985,1.),.87)*disc*(.82+.18*lunar)*(1.-deck*.24)*moonMask;
 col=mix(navy,col,smoothstep(-.08,.17,d.y));"""+s[end:]
swap('const phase=.32+worldTime/1200*Math.PI*2;', 'const phase=-Math.PI/2+worldTime/1200*Math.PI*2;')
swap('smoothstep(sunDirection.y,-.12,.24)', 'smoothstep(sunDirection.y,.15,.83)')
swap('ambient.color.set(0xa4a9ad);ambient.groundColor.set(0x252525);ambient.intensity=.26+daylight*.47;sun.intensity=.10+daylight*.52;', 'ambient.color.set(0x9cb6cd);ambient.groundColor.set(0x23364d);ambient.intensity=.17+daylight*.27;sun.intensity=.31+daylight*.17;')
swap('sun.color.set(daylight>.15?0xc6c6c3:0x8e9399);spawnGlow.intensity=500*daylight;', 'sun.color.set(daylight>.15?0x9cb6cd:0xc2dcf4);spawnGlow.intensity=250*daylight;')
swap('sunDirection.y>0?sunDirection:new T.Vector3(.4,.65,.4).normalize()', 'daylight>.15?sunDirection:sky.material.uniforms.moonDir.value')
swap('fogNight=new T.Color(0x050607),fogDay=new T.Color(0x16191b)', 'fogNight=new T.Color(0x10182b),fogDay=new T.Color(0x23364d)')
Path('dist/world.js').write_text(s)

# Road geometry, vegetation corridors, and disused infrastructure.
exec(Path('src/road-world.py').read_text())

# Seven Devils Taiga: permanent SAR-07 landing site and clear approach.
exec(Path('src/helipad-world.py').read_text())
