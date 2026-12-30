const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(70,1,.07,500),R=new T.WebGLRenderer({canvas:can,antialias:true}),V=T.Vector3;
R.setPixelRatio(Math.min(devicePixelRatio,2));(onresize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()})();
S.background=new T.Color(0x162235);S.fog=new T.FogExp2(0x0a0b0d,.0095);
S.add(new T.HemisphereLight(0x9ebdf8,0x212331,.72));let sun=new T.DirectionalLight(0xffd2a0,.74);sun.position.set(-60,48,-35);S.add(sun);
let sky=new T.Mesh(new T.SphereGeometry(490,64,48),new T.ShaderMaterial({uniforms:{sunDir:{value:new T.Vector3(-.52,.29,-1).normalize()},daylight:{value:.6},cloudTime:{value:0}},side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
uniform vec3 sunDir; uniform float daylight; uniform float cloudTime;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 d=normalize(p);vec3 sd=normalize(sunDir);float r=distance(d,sd);
 vec2 uv=d.xz/(max(.06,d.y)+.23)+vec2(cloudTime*.006,cloudTime*.003);
 float cloud=noise(uv*2.4)*.55+noise(uv*5.8)*.28+noise(uv*12.)*.17;
 float veil=smoothstep(.27,.63,cloud);
 vec3 col=mix(vec3(.055,.082,.12),vec3(.012,.021,.039),smoothstep(.0,.8,d.y));
 col=mix(col,vec3(.025,.038,.057),veil*.8);
 float glow=exp(-r*r*18.)*(.28+.4*(1.-veil));
 col+=vec3(.67,.43,.25)*glow;
 col+=vec3(1.,.76,.48)*(.21*(1.-veil))*(1.-smoothstep(.028,.065,r));
 col=mix(col,vec3(.04,.06,.09),(1.-smoothstep(-.03,.23,d.y))*.65);
 float grey=dot(col,vec3(.299,.587,.114));col=mix(vec3(grey*.55),vec3(grey*1.55),daylight);col=mix(vec3(.008,.010,.012),col,smoothstep(-.12,.32,d.y)); gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}
`}));S.add(sky);
let seed=193,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),{sin,cos,hypot,abs,max,min,exp}=Math;
let sites=[[0,0],[0,-110],[94,-86],[-135,-104],[173,126],[-128,155],[19,-221],[-440,280],[520,-390],[-740,-610],[680,740],[100,-980],[-1120,390],[1180,-860],[-1000,1100],[1020,1100]],trees=[],walls=[];
function raw(x,z){return -12+ 6*sin(x*.021)*cos(z*.029)+3*cos((x+z)*.043)+1.2*sin(z*.095+x*.04)+9*exp(-(x*x+z*z)/3900)+T.MathUtils.smoothstep(hypot(x,z),100,220)*(18*sin(x*.004)*cos(z*.006)+14*cos((x+z)*.003)) + T.MathUtils.smoothstep(Math.pow(x**8+z**8,.125),1250,1570)*(50+18*sin(x*.008)+12*cos(z*.009))}
function h(x,z){let y=raw(x,z);let baseDist=hypot(x,z);if(baseDist<25)return 0;if(baseDist<37)y*=T.MathUtils.smoothstep(baseDist,25,37);if(z<=0&&z>=-110)y*=Math.min(1,Math.max(0,(Math.abs(x)-5)/18));for(let [a,b] of sites){let f=min(1,max(0,(hypot(x-a,z-b)-14)/16));if(f<1)return y*f+(a===0?0:raw(a,b))*(1-f)}return y}
function path(x,z){let d=1e4;for(let [a,b] of sites.slice(1)){let t=max(0,min(1,(x*a+z*b)/(a*a+b*b)));d=min(d,hypot(x-a*t,z-b*t))}return d}
const terrainMaterial=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});
// Faceted snow/earth mosaic. Colour each triangle, rather than stretching a flat texture.
const terrainChunks=[],earthColors=[0x66513e,0x79604a,0x584635,0x8a6d51],snowColors=[0xb7c7d2,0xd0d9db,0x9cabb6,0xc1cdd6];
function groundHash(a,b){let n=Math.imul(Math.floor(a*13),374761393)+Math.imul(Math.floor(b*13),668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function groundSnow(x,z){let fields=.50+.21*sin(x*.047+z*.021)+.15*cos(z*.067-x*.019)+.13*sin((x+z)*.15)+.075*cos(x*.33-z*.28);let trail=exp(-(path(x,z)**2)/16);return fields-.38*trail;}
for(let tx=-1600;tx<1600;tx+=100)for(let tz=-1600;tz<1600;tz+=100){
 const indexed=new T.PlaneGeometry(100,100,24,24).rotateX(-Math.PI/2),p=indexed.attributes.position;
 for(let j=0;j<p.count;j++)p.setY(j,h(tx+50+p.getX(j),tz+50+p.getZ(j)));
 const g=indexed.toNonIndexed(),v=g.attributes.position,colors=new Float32Array(v.count*3);
 indexed.dispose();
 for(let j=0;j<v.count;j+=3){
  let x=tx+50+(v.getX(j)+v.getX(j+1)+v.getX(j+2))/3,z=tz+50+(v.getZ(j)+v.getZ(j+1)+v.getZ(j+2))/3;
  const q=groundHash(x,z),snow=groundSnow(x,z)+(q-.5)*.10>.48,choices=snow?snowColors:earthColors,c=new T.Color(choices[Math.floor(q*choices.length)%choices.length]);
  c.multiplyScalar(.91+.15*groundHash(z+17,x-24));
  for(let k=0;k<3;k++){const i=(j+k)*3;colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b}
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,terrainMaterial);mesh.position.set(tx+50,0,tz+50);mesh.receiveShadow=true;terrainChunks.push(mesh);S.add(mesh);
}
const horizons=[]
for(let layer=0;layer<2;layer++){
 const geometry=new T.BufferGeometry(),xyz=[],rgb=[],idx=[],sectors=164,rings=20
 for(let i=0;i<=sectors;i++){
  const a=i*2*Math.PI/sectors,q=a+.68*layer
  const tall=layer?165:230
  const elevation=tall+27*sin(4*q+.45)+19*cos(7*q)+10*sin(10*q-1)+4*cos(15*q+.5)
  for(let j=0;j<=rings;j++){
   let v=j/rings,off=(v-.6)*Math.PI,base=layer?1850:2450,
   r=base+off*200+18*cos(5*q)+12*sin(8*q)
   let y=-62+(elevation+62)*exp(-off*off*1.3)+sin(off*2)**2*(7*sin(a*18+v*6)+4*cos(a*27-v*8))
   xyz.push(r*sin(a),y,r*cos(a))
   const col=new T.Color(layer?0x8198b4:0xa5b7ce).lerp(new T.Color(0xf2f6ff),T.MathUtils.smoothstep(y/elevation,.33,1))
   rgb.push(col.r,col.g,col.b)
   if(j&&i){let b=i*(rings+1)+j;idx.push(b-rings-2,b-1,b,b-rings-2,b,b-rings-1)}
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geometry.setIndex(idx);geometry.computeVertexNormals()
 let mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,fog:false,flatShading:true}))
 horizons.push(mesh);S.add(mesh)
}

let batches={},o=new T.Object3D;
function add(type,col,x,y,z,w,l,d,angle=0,yawAngle=0){let arr=batches[type+'_'+Math.floor(x/100)+'_'+Math.floor(z/100)]??=[];o.position.set(x,y,z);o.rotation.set(0,type==="fir"?x*17+z*3:yawAngle,angle);o.scale.set(w,l,d);o.updateMatrix();arr.push([o.matrix.clone(),new T.Color(col)])}
const treeFactory=TaigaTrees.create(T),forestGrid=new Map(),forestCount={pine:0,redwood:0,banyan:0};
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
const cabinLights=[];
function box(...a){add('box',...a)}
for(let [x,z] of sites.slice(1)){let y=h(x,z);walls.push([x,z,4.2,3.3]);box(0x623e32,x,y+1.7,z,8,3.4,6);
for(let j=0;j<12;j++){
 for(let sign of [-1,1]){
 add('log',0x684232,x,y+.25*j+.22,z+sign*2.92,.13,8.42,.13,Math.PI/2)
 add('side',0x603926,x+sign*3.93,y+.25*j+.22,z,.13,.13,6.48)
 }}
for(let s of [-1,1]){box(0xf2faff,x+s*2.17,y+4.18,z,5.16,.38,7.4,-s*.42);box(0x563e39,x+s*1.92,y+3.56,z,4.65,1,6,-s*.42);
for(let u of [-1,1])for(let v of [-1,1])for(let q of [-1,1]){add('lit',0xffbc57,x+2.45*s+u*.38,y+1.84+v*.31,z+q*3.09,.68,.54,.08);add('lit',0xffba50,x+s*4.09,y+1.84+v*.31,z+q*1.5+u*.38,.08,.54,.68)}}
box(0x251e21,x,y+1.27,z+3.12,1.55,2.54,.12);box(0x40393c,x+2.6,y+4.88,z-1,.75,3,.8);
let lamp=new T.PointLight(0xff962b,32,9);lamp.position.set(x,y+2.6,z+4);S.add(lamp);lamp.visible=false; cabinLights.push(lamp);add('lit',0xffdd90,x,y+2.8,z+3.24,.46,.28,.4);
if(x==94){let a=x-8,n=x?4:10;walls.push([a,z,2,2]);for(let j=0;j<n;j++){let c=j%2?0x9b3434:0xcdd4d9;for(let s of [-1,1]){for(let v of [-1,1]){box(c,a+s*1.5,y+j*3+1.5,z+v*1.5,.18,3,.18);box(c,a,y+j*3+1.5,z+v*1.5,.12,4.25,.12,s*.785)}box(c,a,y+j*3,z+s*1.5,3,.18,.18);box(c,a+s*1.5,y+j*3,z,.18,.18,3)}}
box(0x393c46,a,y+n*3,z,4,.4,4);box(0x393c46,a,y+n*3+2,z,.17,4,.17);add('lit',0xff2711,a,y+n*3+4,z,.58,.7,.58)}}
const watch=TaigaWatchtower,watchLayout=watch.layout;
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
function walkHeight(x,z,level=0){return h(x,z)+level}
for(let i=0;i<=100;i+=5){
 for(let d of [-1,1]){
 let a=d*2.9;box(0x47332a,a,.54,-i,.14,1.12,.14);add('lit',0xff9c39,a,1,-i,.15,.19,.15);box(0xf1fcff,a,1.15,-i,.19,.1,.19)
 if(i%10===0&&i>=10){let x=d*(5.2+rnd()*1.8),z=-i;tallPine(x,z,18+rnd()*8)}
 }
 if([25,55,100].includes(i)){
 let t=document.createElement('canvas');t.width=512;t.height=192;let b=t.getContext('2d');b.fillStyle='#103342';b.fillRect(0,0,512,192);b.strokeStyle='#ffb453';b.lineWidth=10;b.strokeRect(6,6,500,180);b.fillStyle='white';b.font='bold 78px sans-serif';b.textAlign='center';b.fillText(i+' m',256,95);b.font='bold 38px sans-serif';b.fillText(i==25?'JALAN  ·  5 dtk':i==55?'LARI  ·  5 dtk':'KABIN UTARA',256,151)
 let tex=new T.CanvasTexture(t);tex.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(2.4,.9),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(-2.9,1.65,-i);S.add(m);box(0xe99b39,0,.026,-i,5.8,.034,.15)}
}
for(let j=0;j<260;j++){let x=(rnd()-.5)*5,z=-rnd()*104;box(0x849db2,x,.024,z,.03+rnd()*.09,.012,.04+rnd()*.24)}


// Soft scalloped tiers and irregular hanging branch tips.
function boughs(){
 let verts=[],tri=[],rows=3,N=10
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
for(let i=0;i<5600;i++){
let u=(rnd()-.5)*2980,v=(rnd()-.5)*2980
if(i<44){u=(i%2?1:-1)*(3.6+2*rnd());v=-rnd()*100}
if(path(u,v)<3.3||sites.some(([a,b])=>hypot(a-u,b-v)<6))continue
let b=h(u,v),w=.2+rnd()*.74
add('stone',i%2?0x536782:0x405569,u,b+.12*w,v,w,w*.78,w*.9,.25)
if(groundSnow(u,v)>.48)add('stone',0xd5eaff,u,b+w*.44,v,w*.91,w*.53,w*.86,.2)
}
let pine=boughs(),chunks=[];
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-45,right:45,bottom:-45,top:45,near:1,far:180});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00018;sun.shadow.normalBias=.045
S.add(sun.target)

const geoCache={},matCache={};for(let key in batches){let type=key.split('_')[0],data=batches[key],treeKind=type.startsWith('tree')?type.slice(4,-1):null,variant=treeKind?Number(type.at(-1)):0,geo=geoCache[type]??=(treeKind?treeFactory.geometry(treeKind,variant):type=='stone'?new T.DodecahedronGeometry(1,0):type=='log'?new T.CylinderGeometry(1,1,1,16):type=='side'?new T.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2):type=='fir'?pine:type=='pole'||type=='shade'?new T.CylinderGeometry(.72,1,1,8):new T.BoxGeometry()),m=new T.InstancedMesh(geo,matCache[type]??=(treeKind?treeFactory.material:type=='lit'?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:true,side:type=='fir'?T.DoubleSide:T.FrontSide})),data.length);data.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});m.castShadow=m.receiveShadow=type!=='lit';m.computeBoundingSphere();if(treeKind){m.userData.treeFull=geo;m.userData.treeFar=treeFactory.geometry(treeKind,variant,true)}chunks.push(m);S.add(m);delete batches[key]}

const ambient=S.children.find(o=>o.isHemisphereLight);
const spawnGlow=new T.SpotLight(0xffcc8e,500,75,Math.PI/8,.85,1.4);
spawnGlow.position.set(-20,36,-25);spawnGlow.target.position.set(0,0,0);S.add(spawnGlow,spawnGlow.target);
let worldTime=0;const sunDirection=new T.Vector3(),fogNight=new T.Color(0x050607),fogDay=new T.Color(0x16191b);
function updateAtmosphere(dt,x,y,z){
 worldTime+=dt;
 const phase=.32+worldTime/1200*Math.PI*2;
 sunDirection.set(-.52*Math.cos(phase),Math.sin(phase),-Math.cos(phase)).normalize();
 const daylight=T.MathUtils.smoothstep(sunDirection.y,-.12,.24);
 sky.material.uniforms.sunDir.value.copy(sunDirection);sky.material.uniforms.daylight.value=daylight;sky.material.uniforms.cloudTime.value=worldTime;
 S.fog.color.copy(fogNight).lerp(fogDay,daylight*.55);S.background.copy(S.fog.color);
 ambient.color.set(0xa4a9ad);ambient.groundColor.set(0x252525);ambient.intensity=.26+daylight*.47;sun.intensity=.10+daylight*.52;
 sun.color.set(daylight>.15?0xc6c6c3:0x8e9399);spawnGlow.intensity=500*daylight;
 sun.target.position.set(x,y,z);sun.position.copy(sun.target.position).addScaledVector(sunDirection.y>0?sunDirection:new T.Vector3(.4,.65,.4).normalize(),112);
}
window.taigaWorldReady=true;
