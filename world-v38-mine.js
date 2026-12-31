const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(70,1,.07,500),R=new T.WebGLRenderer({canvas:can,antialias:true}),V=T.Vector3;
R.setPixelRatio(Math.min(devicePixelRatio,2));(onresize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()})();
S.background=new T.Color(0x162235);S.fog=new T.FogExp2(0x0a0b0d,.0095);
S.add(new T.HemisphereLight(0x9ebdf8,0x212331,.72));let sun=new T.DirectionalLight(0xffd2a0,.74);sun.position.set(-60,48,-35);S.add(sun);
let sky=new T.Mesh(new T.SphereGeometry(490,64,48),new T.ShaderMaterial({uniforms:{sunDir:{value:new T.Vector3(-.52,.29,-1).normalize()},daylight:{value:0},moonDir:{value:new T.Vector3(1,.72,1).normalize()},cloudTime:{value:0},redEvent:{value:0},blueWorld:{value:0}},side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
uniform vec3 sunDir; uniform vec3 moonDir; uniform float daylight; uniform float cloudTime;
 uniform float redEvent; uniform float blueWorld;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 d=normalize(p);vec3 sd=normalize(sunDir);float r=distance(d,sd);
 vec2 uv=d.xz/(max(.06,d.y)+.23)+vec2(cloudTime*.006,cloudTime*.003);
 float cloud=noise(uv*2.4)*.55+noise(uv*5.8)*.28+noise(uv*12.)*.17;
 float veil=smoothstep(.27,.63,cloud);
 // Original five-color midnight palette in linear-light space.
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
 col=mix(navy,col,smoothstep(-.08,.17,d.y)); col=mix(col,vec3(col.r*1.55+glow*.4,col.g*.19,col.b*.12)+vec3(.14,.012,.008)+vec3(.95,.055,.012)*(1.-smoothstep(.025,.080,r)),redEvent);
 col=mix(col,mix(vec3(.10,.30,.66),vec3(.015,.10,.46),smoothstep(0.,.75,d.y))+vec3(.20,.34,.50)*veil*smoothstep(.02,.3,d.y)*.55,blueWorld);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}
`}));S.add(sky);
let seed=193,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),{sin,cos,hypot,abs,max,min,exp}=Math;
const sites=TaigaCabins.sites;let trees=[],walls=[];const trails=sites.slice(1).filter(s=>s.type!=="false");
function raw(x,z){return -12+ 6*sin(x*.021)*cos(z*.029)+3*cos((x+z)*.043)+1.2*sin(z*.095+x*.04)+9*exp(-(x*x+z*z)/3900)+T.MathUtils.smoothstep(hypot(x,z),100,220)*(18*sin(x*.004)*cos(z*.006)+14*cos((x+z)*.003)) + T.MathUtils.smoothstep(Math.pow(x**8+z**8,.125),1250,1570)*(50+18*sin(x*.008)+12*cos(z*.009))}
const mineFloor=raw(TaigaMine.X,TaigaMine.Z);
function h(x,z){
 const baseDist=hypot(x,z);if(baseDist<25)return 0;
 const river=TaigaRiver.sample(x,z);let y=TaigaRiver.carve(river,raw(x,z));
 if(baseDist<37)y*=T.MathUtils.smoothstep(baseDist,25,37);
 if(z<=0&&z>=-110)y*=min(1,max(0,(abs(x)-5)/18));
 for(const s of TaigaCabins.padsAt(x,z)){if(!s.id)continue;const f=min(1,max(0,(hypot(x-s[0],z-s[1])-s.flat)/16));if(f<1){y=y*f+s.y*(1-f);break}}
 // Grade the road cross-section into the natural landscape; preserve river and cabin terrain.
 const road=TaigaRoads.sample(x,z);
 if(road&&!TaigaCabins.padsAt(x,z).some(s=>hypot(x-s[0],z-s[1])<s.flat+16)){
  const high=road.r.id==='highroad',shoulder=high?60:7,riverFade=high?T.MathUtils.smoothstep(river?.edge??999,6,12):T.MathUtils.smoothstep(river?.edge??999,20,27);
  const grade=high?-8+road.cx*.0015:raw(road.cx,road.cz),weight=(1-T.MathUtils.smoothstep(road.edge,0,shoulder))*riverFade;
  y=grade*weight+y*(1-weight);
 }
 y=TaigaRoads.ravineHeight(x,z,y,raw);
 y=TaigaRescue.grade(x,z,y);
 y=TaigaMine.grade(x,z,y,mineFloor);
 return river&&river.edge<TaigaRiver.BANK?min(y,TaigaRiver.channel(river)):y}
for(const s of TaigaCabins.all)if(s.id){const river=TaigaRiver.sample(s[0],s[1]);s.y=s[0]===0?0:s.type==='lake'?river.y+TaigaRiver.BANK_HEIGHT:TaigaRiver.carve(river,raw(s[0],s[1]))}
const riverEdge=(x,z)=>TaigaRiver.sample(x,z)?.edge??1e4;
function path(x,z){let d=1e4;for(let [a,b] of trails){let t=max(0,min(1,(x*a+z*b)/(a*a+b*b)));d=min(d,hypot(x-a*t,z-b*t))}return d}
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
  const trench=TaigaRoads.ravineSample(x,z),q=groundHash(x,z),snow=groundSnow(x,z)+(q-.5)*.10-(riverEdge(x,z)<3?.4:0)>.48,choices=trench&&trench.cut>.20?[0x38434b,0x46515a,0x535c63,0x41454a]:snow?snowColors:earthColors,c=new T.Color(choices[Math.floor(q*choices.length)%choices.length]);
  c.multiplyScalar(.91+.15*groundHash(z+17,x-24));
  for(let k=0;k<3;k++){const i=(j+k)*3;colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b}
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,terrainMaterial);mesh.position.set(tx+50,0,tz+50);mesh.receiveShadow=true;terrainChunks.push(mesh);S.add(mesh);
}
// Road surface follows the actual 24x24 terrain triangles, not a floating flat sheet.
function roadGround(x,z){
 const step=100/24,ix=Math.floor((x+1600)/step),iz=Math.floor((z+1600)/step),ax=-1600+ix*step,az=-1600+iz*step,u=(x-ax)/step,v=(z-az)/step;
 const a=h(ax,az),b=h(ax,az+step),d=h(ax+step,az),c=h(ax+step,az+step);
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
}
function roadTexture(high){
 const cv=document.createElement('canvas');cv.width=512;cv.height=1024;const g=cv.getContext('2d');let state=high?678:413;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 g.fillStyle='#494b50';g.fillRect(0,0,512,1024);
 for(let i=0;i<5200;i++){let v=37+Math.floor(rand()*94);g.fillStyle='rgba('+v+','+(v+1)+','+(v+4)+',.32)';g.fillRect(rand()*512,rand()*1024,2+rand()*12,2+rand()*15)}
 // Broken asphalt has non-uniform connected fissures, with light fractured lips.
 for(let i=0;i<41;i++){let x=rand()*512,y=rand()*1024;g.beginPath();g.moveTo(x,y);
  for(let j=0;j<3+Math.floor(rand()*5);j++){x+=(rand()-.5)*115;y+=(rand()-.5)*165;g.lineTo(x,y)}
  g.strokeStyle='#747476';g.lineWidth=4.5;g.stroke();g.strokeStyle='#21252a';g.lineWidth=2+rand()*2;g.stroke()}
 // Snow and exposed soil invade the broken edges, leaving the centre walkable.
 for(const side of [0,1])for(let i=0;i<50;i++){let y=rand()*1024,x=side?512:0,w=8+rand()*65,depth=10+rand()*80;g.beginPath();g.moveTo(x,y-depth);g.lineTo(x+(side?-1:1)*w,y-depth*.42);g.lineTo(x+(side?-1:1)*w*.64,y+depth*.6);g.lineTo(x,y+depth);g.closePath();g.fillStyle=rand()<.59?'#9daeb9':'#635549';g.fill()}
 if(high){for(let y=40;y<1024;y+=256){g.fillStyle='#9c9a87';g.fillRect(252,y,8,110);for(let i=0;i<28;i++){g.fillStyle='#494b50';g.fillRect(251+rand()*9,y+rand()*110,2+rand()*4,2+rand()*9)}}}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function roadSurface(){
 const materials={highroad:new T.MeshStandardMaterial({map:roadTexture(true),roughness:1,side:T.DoubleSide}),oar:new T.MeshStandardMaterial({map:roadTexture(false),roughness:1,side:T.DoubleSide})};
 for(const r of TaigaRoads.roads){
  const rows=r.line.map(([x,z,s],i)=>{const p=TaigaRoads.at(r,s),w=r.width*(1+.035*sin(s*.16)+.025*cos(s*.43));return [-1,-.5,0,.5,1].map(u=>{const X=x+p.nx*w*u,Z=z+p.nz*w*u;return [X,roadGround(X,Z)+.18,Z,(u+1)/2,s/20]})});
  for(let k=0;k<rows.length-1;k+=36){const row=rows.slice(k,k+37),pos=[],uv=[],idx=[],cx=row[0][2][0],cz=row[0][2][2];
   row.forEach((a,j)=>{a.forEach(p=>{pos.push(p[0]-cx,p[1],p[2]-cz);uv.push(p[3],p[4])});if(j&&TaigaRoads.open(r,a[2][0],a[2][2],TaigaRiver)&&TaigaRoads.open(r,row[j-1][2][0],row[j-1][2][2],TaigaRiver))for(let i=0;i<4;i++){let n=j*5+i;idx.push(n-5,n,n-4,n-4,n,n+1)}});
   if(!idx.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
   const m=new T.Mesh(g,materials[r.id==='highroad'?'highroad':'oar']);m.position.set(cx,0,cz);m.receiveShadow=true;terrainChunks.push(m);S.add(m)
  }
 }
}
roadSurface();

// A permanent level landing zone with painted H, skid-safe slab and low marker lights.
const helipad=new T.Group(),hp=TaigaRescue.PAD;helipad.position.set(hp.x,hp.y,hp.z);
const hpPart=(w,d,y,c,x=0,z=0,th=.055)=>{const m=new T.Mesh(new T.BoxGeometry(w,th,d),new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));m.position.set(x,y,z);m.receiveShadow=true;helipad.add(m);return m};
hpPart(24,24,-.24,0x484d51,0,0,.48);
const steel=0x38464b;
const strut=(a,b,w=.22)=>{const v=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(v);const m=new T.Mesh(new T.BoxGeometry(w,delta.length(),w),new T.MeshStandardMaterial({color:steel,roughness:.85,flatShading:true}));m.position.copy(v.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());helipad.add(m)};
const foot=(x,z)=>h(hp.x+x,hp.z+z)-hp.y-.15;
for(const x of [-10,10])for(const z of [-10,10]){const y=foot(x,z);hpPart(1.6,1.6,y+.1,0x666a69,x,z,.4);strut([x,y,z],[x,-.45,z],.70)}
for(const k of [-10,10]){strut([-10,foot(-10,k)+.6,k],[10,-.55,k]);strut([10,foot(10,k)+.6,k],[-10,-.55,k]);strut([k,foot(k,-10)+.6,-10],[k,-.55,10]);strut([k,foot(k,10)+.6,10],[k,-.55,-10]);hpPart(21,.45,-.65,steel,0,k,.42);hpPart(.45,21,-.65,steel,k,0,.42)}
// Four square-wrap flights with flat 90-degree landings and a north bridge.
const rw=TaigaRescue.STAIR_WIDTH/2,localY=d=>TaigaRescue.heightAt(d,h)-hp.y;
for(const f of TaigaRescue.FLIGHTS){const [a,b]=f.a,[u,v]=f.b,dx=(u-a)/f.len,dz=(v-b)/f.len,lo=f.start===0?0:rw,hi=f.len-rw,n=Math.ceil((hi-lo)/.68),step=(hi-lo)/n;
 for(let i=0;i<n;i++){const t=lo+(i+.5)*step,x=a+dx*t,z=b+dz*t,y=localY(f.start+f.len*(t-lo)/(hi-lo));hpPart(dx?step+.02:2*rw,dz?step+.02:2*rw,y-.11,0x5b6568,x,z,.22);if(i%5===0)for(const side of [-1,1]){const xx=x-dz*rw*side,zz=z+dx*rw*side;strut([xx,foot(xx,zz),zz],[xx,y+1,zz],.12)}}
 for(const side of [-1,1]){const xx=a+dx*lo-dz*rw*side,zz=b+dz*lo+dx*rw*side;strut([xx,localY(f.start)+1,zz],[a+dx*hi-dz*rw*side,localY(f.end)+1,b+dz*hi+dx*rw*side],.12)}
}
for(let i=1;i<TaigaRescue.PATH.length-1;i++){const [x,z]=TaigaRescue.PATH[i],y=localY(TaigaRescue.FLIGHTS[i-1].end);hpPart(2*rw,2*rw,y-.13,0x616d70,x,z,.26);for(const a of [-1,1])for(const b of [-1,1])strut([x+a*rw,foot(x+a*rw,z+b*rw),z+b*rw],[x+a*rw,y+1,z+b*rw],.12);
 // Rail only on landing sides that do not connect to a flight or bridge.
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const prev=TaigaRescue.PATH[i-1],next=TaigaRescue.PATH[i+1];if((Math.sign(prev[0]-x)===dx&&Math.sign(prev[1]-z)===dz)||(Math.sign(next[0]-x)===dx&&Math.sign(next[1]-z)===dz))continue;hpPart(dx?.1:2*rw,dz?.1:2*rw,y+1,steel,x+dx*rw,z+dz*rw,.1)}
}
hpPart(2*rw,2,-.13,0x616d70,0,-13,.26);for(const x of [-rw,rw])strut([x,1,-14],[x,1,-12],.12);
for(const z of [11.85]){hpPart(24,.10,1,steel,0,z,.10);for(let x=-11.9;x<=12;x+=2)hpPart(.11,.11,.5,steel,x,z,1)}
for(const x of [-6.65,6.65])hpPart(10.7,.10,1,steel,x,-11.85,.10);
for(const x of [-11.85,11.85]){hpPart(.10,24,1,steel,x,0,.10);for(let z=-11.9;z<=12;z+=2)hpPart(.11,.11,.5,steel,x,z,1)}
for(let x=-11.9;x<=12;x+=2)if(Math.abs(x)>rw)hpPart(.11,.11,.5,steel,x,-11.85,1);
for(const k of [-1,1]){hpPart(.24,22,.016,0xb9b6a2,k*10.8,0,.025);hpPart(22,.24,.016,0xb9b6a2,0,k*10.8,.025);hpPart(.75,6.2,.025,0xd9dad2,k*1.65,0,.033)}
hpPart(3.3,.70,.025,0xd9dad2,0,0,.033);
// Uneven low-poly snow islands, thin enough to keep markings and skids visible.
const sv=[],sc=[],snowMat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});
let sr=811;const snowRnd=()=>((sr=Math.imul(sr,1664525)+1013904223>>>0)/4294967296);
for(let i=0;i<84;i++){const a=snowRnd()*Math.PI*2,r=3.8+snowRnd()*8.2,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)>11.45||Math.abs(z)>11.45)continue;
 const rad=.35+snowRnd()*1.22,n=5+Math.floor(snowRnd()*3),mid=.026+snowRnd()*.035,rim=[];for(let j=0;j<n;j++){const ang=j*Math.PI*2/n,rr=rad*(.62+.38*snowRnd());rim.push([Math.max(-11.65,Math.min(11.65,x+Math.cos(ang)*rr)),.008,Math.max(-11.65,Math.min(11.65,z+Math.sin(ang)*rr))])}
 for(let j=0;j<n;j++){sv.push(x,mid,z,...rim[(j+1)%n],...rim[j]);const c=new T.Color([0xb5c5d1,0xc5d1d7,0xa4b5c0][Math.floor(snowRnd()*3)]);for(let k=0;k<3;k++)sc.push(c.r,c.g,c.b)}
}
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sv,3));sg.setAttribute('color',new T.Float32BufferAttribute(sc,3));sg.computeVertexNormals();const snowDeck=new T.Mesh(sg,snowMat);snowDeck.name='Helipad windblown snow';snowDeck.receiveShadow=true;helipad.add(snowDeck);
const ring=new T.Mesh(new T.RingGeometry(7.25,7.50,48),new T.MeshBasicMaterial({color:0xe0a450,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;helipad.add(ring);
for(const x of [-11.5,0,11.5])for(const z of [-11.5,11.5]){const m=hpPart(.36,.36,.12,0x616660,x,z,.23);const a=new T.Mesh(new T.BoxGeometry(.2,.1,.2),new T.MeshBasicMaterial({color:0xfbb34c}));a.position.set(x,.29,z);helipad.add(a)}
S.add(helipad);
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
 if(TaigaMine.weight(x,z)>.08||TaigaRescue.cleared(x,z,radius+3))return false;
 if(!force){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of forestGrid.get(gridKey(x+i*15,z+j*15))||[])if(hypot(x-t[0],z-t[1])<radius+t[3]+.9)return false}
 const variant=rnd()>.5?1:0,type='tree'+species+variant,y=h(x,z),k=type+'_'+Math.floor(x/100)+'_'+Math.floor(z/100),arr=batches[k]??=[];
 o.position.set(x,y-.09,z);o.rotation.set(0,rnd()*Math.PI*2,0);o.scale.set(widthScale,scale,widthScale);o.updateMatrix();
 arr.push([o.matrix.clone(),new T.Color().setScalar(.88+rnd()*.19)]);
 let t=[x,z,height,radius,species];trees.push(t);let g=gridKey(x,z);if(!forestGrid.has(g))forestGrid.set(g,[]);forestGrid.get(g).push(t);forestCount[species]++;return true;
}
// A few intentional landmarks are visible around the starting clearing.
const treeLandmarks=[[-28,-29,'pine',28],[36,-33,'redwood',48],[-41,30,'banyan',13],[45,42,'redwood',46]];
for(const [x,z,t,h] of treeLandmarks)treePlace(x,z,t,h,true);
// Densely planted shoulders with safe separation from asphalt and power-line poles.
for(const r of TaigaRoads.roads)for(let s=16;s<r.length-9;s+=11)for(const side of [-1,1]){
 const p=TaigaRoads.at(r,s),offset=side*(r.width+(r.id==='highroad'?8:4.7)+2.4*rnd()),x=p.x+p.nx*offset,z=p.z+p.nz*offset;
 if(TaigaRoads.open(r,p.x,p.z,TaigaRiver)&&!TaigaRoads.ravineSample(x,z)&&hypot(x,z)>38&&riverEdge(x,z)>8&&!TaigaCabins.padsAt(x,z).some(c=>hypot(x-c[0],z-c[1])<c.clear+5))treePlace(x,z,'pine',26+rnd()*6);
}
for(let k=0;k<58500;k++){
 let x=rnd()*2980-1490,z=rnd()*2980-1490,b=rnd(),species=b<.015?'banyan':b<.08?'redwood':'pine';
 let space=species==='banyan'?11:species==='redwood'?7:3;
 if(TaigaRoads.ravineSample(x,z)?.edge<space+3||TaigaRoads.edge(x,z)<space+(TaigaRoads.sample(x,z)?.r.id==="highroad"?4:1)||path(x,z)<4+space*.46||hypot(x,z)<31+space||TaigaCabins.padsAt(x,z).some(s=>hypot(x-s[0],z-s[1])<s.clear+space)||riverEdge(x,z)<3+space*.5||treeLandmarks.some(([a,b,t])=>hypot(x-a,z-b)<(t==='banyan'?14:t==='redwood'?10:6)))continue;
 treePlace(x,z,species);
}
function tallPine(x,z,preset=0){if(hypot(x,z)>31)treePlace(x,z,'pine',preset||28);}
const cabinLights=[];
function box(...a){add('box',...a)}
// Cabin parts are recorded in local space; compose them with the site transform and batch as instances.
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
const watch=TaigaWatchtower,watchLayout=watch.layout;
function rodBatch(col,a,b,radius){
 const aa=new V(...a),bb=new V(...b),delta=bb.clone().sub(aa),mid=aa.clone().add(bb).multiplyScalar(.5),key='pole_'+Math.floor(mid.x/100)+'_'+Math.floor(mid.z/100);
 o.position.copy(mid);o.quaternion.setFromUnitVectors(new V(0,1,0),delta.clone().normalize());o.scale.set(radius,delta.length(),radius);o.updateMatrix();(batches[key]??=[]).push([o.matrix.clone(),new T.Color(col)])
}
// Low-poly abandoned electricity line, roadside signs and a disused shelter.
function roadside(){
 const r=TaigaRoads.roads[0],posts=[],wood=0x504438,metal=0x44494c,cable=0x171b22;
 for(let s=23;s<r.length-10;s+=43){
  const p=TaigaRoads.at(r,s);if(!TaigaRoads.open(r,p.x,p.z,TaigaRiver))continue;const x=p.x+p.nx*(r.width+3.4),z=p.z+p.nz*(r.width+3.4),y=h(x,z),height=8.5+.5*sin(s*.07),lean=.21*sin(s*.23),top=[x+lean,y+height,z];
  rodBatch(wood,[x,y-.3,z],top,.22);rodBatch(wood,[x+lean,y+height-.46,z-1.6],[x+lean,y+height-.46,z+1.6],.12);
  const tips=[];for(const off of [-1.35,0,1.35]){box(0x8b959b,x+lean,y+height-.25,z+off,.23,.27,.23);tips.push([x+lean,y+height-.09,z+off])}
  posts.push({s,tips});walls.push([x,z,.32,.32]);
 }
 // Three sagging cables, subdivided into short rods and batched with other infrastructure.
 for(let i=1;i<posts.length;i++)for(let c=0;c<3;c++){if(posts[i].s-posts[i-1].s>44||!TaigaRoads.open(r,(posts[i-1].tips[1][0]+posts[i].tips[1][0])/2,r.points[0][1],TaigaRiver))continue;const a=posts[i-1].tips[c],b=posts[i].tips[c];let last=a;for(let j=1;j<=9;j++){let t=j/9,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-2.1*4*t*(1-t),a[2]+(b[2]-a[2])*t];rodBatch(cable,last,p,.037);last=p}}
 for(const s of [125,390,795,1100]){const p=TaigaRoads.at(r,s),x=p.x,z=p.z-(r.width+2.6),y=h(x,z);rodBatch(metal,[x,y,z],[x,y+2.7,z],.07);box(0x6a6760,x,y+2.5,z,.11,.68,1.1);box(0x78604b,x+.065,y+2.4,z+.15,.026,.20,.34);walls.push([x,z,.13,.13])}
 const p=TaigaRoads.at(r,620),x=p.x,z=p.z-(r.width+5.0),y=h(x,z);
 // Open, abandoned roadside bus shelter with an old concrete roof and bench.
 box(0x666863,x,y+.13,z,4.6,.26,2.8);box(0x4e565a,x,y+2.6,z,4.6,.20,2.8);
 box(0x535554,x,y+1.3,z-1.3,4.4,2.5,.16);walls.push([x,z-1.3,2.2,.16]);
 for(const i of [-2.05,2.05]){box(metal,x+i,y+1.3,z+1.25,.16,2.6,.16);walls.push([x+i,z+1.25,.12,.12])}
 box(wood,x,y+.48,z-.82,3.6,.15,.47);walls.push([x,z-.82,1.8,.24]);
}
roadside();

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
box(0x4c3432,rx,34.1,rz,.26,.36,.26);
box(0x676d70,watchLayout.generatorX,.09,watchLayout.generatorZ,2.05,.18,1.35);
rodBatch(0x22292b,[watchLayout.generatorX,.22,watchLayout.generatorZ+.3],[rx-1.5,.14,rz-1.3],.045);
function walkHeight(x,z,level=0){return (TaigaRoads.ravineSample(x,z)&&TaigaMine.weight(x,z)<.99?roadGround(x,z):h(x,z))+level}
for(let i=0;i<=100;i+=5){
 for(let d of [-1,1]){
 if(i%10===0&&i>=10){let x=d*(5.2+rnd()*1.8),z=-i;tallPine(x,z,18+rnd()*8)}
 }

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
if(TaigaRescue.distance(u,v)<19||TaigaRoads.ravineSample(u,v)?.edge<1||TaigaRoads.edge(u,v)<1||path(u,v)<3.3||TaigaCabins.padsAt(u,v).some(s=>hypot(u-s[0],v-s[1])<s.radius-2)||riverEdge(u,v)<1)continue
let b=h(u,v),w=.2+rnd()*.74
add('stone',i%2?0x536782:0x405569,u,b+.12*w,v,w,w*.78,w*.9,.25)
if(groundSnow(u,v)>.48)add('stone',0xd5eaff,u,b+w*.44,v,w*.91,w*.53,w*.86,.2)
}
// Dark river surface: one opaque ribbon per reach with drifting foam streaks along the current.
const waterCanvas=document.createElement('canvas');waterCanvas.width=128;waterCanvas.height=256;
{const g=waterCanvas.getContext('2d');g.fillStyle='#56666f';g.fillRect(0,0,128,256);
 for(let i=0;i<230;i++){const v=rnd(),px=rnd()*128,py=rnd()*256,l=8+rnd()*46;g.fillStyle=v<.5?'rgba(22,32,40,.42)':v<.9?'rgba(116,138,150,.30)':'rgba(214,226,232,.55)';for(const oy of [0,-256])g.fillRect(px,py+oy,1+rnd()*2,l)}}
const waterMap=new T.CanvasTexture(waterCanvas);waterMap.wrapS=waterMap.wrapT=T.RepeatWrapping;waterMap.colorSpace=T.SRGBColorSpace;
const waterMaterial=new T.MeshStandardMaterial({map:waterMap,color:0x9fb4c0,roughness:.32,metalness:.1,side:T.DoubleSide}),waterChunks=[];
for(const r of TaigaRiver.rivers){
 const L=r.line,down=L[0][2]>L.at(-1)[2]?-1:1,half=r.width+3.2;let along=0;const rows=[];
 for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(i)along+=hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
  rows.push([-1,-.33,.33,1].map(k=>[L[i][0]+nx*half*k,L[i][2],L[i][1]+nz*half*k,k*half/9,down*along/16]))}
 for(let s=0;s<rows.length-1;s+=10){const part=rows.slice(s,s+11),pos=[],uv=[],idx=[];
  part.forEach((row,j)=>{for(const p of row){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}if(j)for(let k=0;k<3;k++){const c=j*4+k;idx.push(c-4,c,c-3,c-3,c,c+1)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,waterMaterial);m.receiveShadow=true;waterChunks.push(m);S.add(m)}
}
// Boulders and ice shelves break up the shoreline.
for(const r of TaigaRiver.rivers)for(const [i,p] of r.line.entries()){if(!i)continue;const q=r.line[i-1],l=hypot(p[0]-q[0],p[1]-q[1])||1,nx=-(p[1]-q[1])/l,nz=(p[0]-q[0])/l;
 for(const s of [-1,1])for(let k=0;k<3;k++){const t=rnd(),off=r.width-.6+rnd()*3.4,x=q[0]+(p[0]-q[0])*t+nx*off*s,z=q[1]+(p[1]-q[1])*t+nz*off*s,w=.35+rnd()*rnd()*1.35,sm=TaigaRiver.sample(x,z);
  if(!sm||sm.edge<-1||TaigaCabins.near(x,z,-4).length)continue;const y=h(x,z);
  if(k===2){add('box',0xb9ccd6,x-nx*s*1.1,sm.y+.03,z-nz*s*1.1,1.1+w,.09,.8+w*.7,0,rnd()*3);continue}
  add('stone',i%2?0x565d61:0x464e53,x,y+.15*w,z,w,w*.8,w*.9,.25);if(rnd()>.4)add('stone',0xc2d2dc,x,y+w*.55,z,w*.8,w*.42,w*.78,.2)}}
let pine=boughs(),chunks=[];
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-45,right:45,bottom:-45,top:45,near:1,far:180});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00018;sun.shadow.normalBias=.045
S.add(sun.target)

const geoCache={},matCache={};for(let key in batches){let type=key.split('_')[0],data=batches[key],treeKind=type.startsWith('tree')?type.slice(4,-1):null,variant=treeKind?Number(type.at(-1)):0,geo=geoCache[type]??=(treeKind?treeFactory.geometry(treeKind,variant):type=='stone'?new T.DodecahedronGeometry(1,0):type=='log'?new T.CylinderGeometry(1,1,1,16):type=='side'?new T.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2):type=='fir'?pine:type=='pole'||type=='shade'?new T.CylinderGeometry(.72,1,1,8):new T.BoxGeometry()),m=new T.InstancedMesh(geo,matCache[type]??=(treeKind?treeFactory.material:type=='lit'?new T.MeshBasicMaterial():type=='glass'?new T.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false}):new T.MeshLambertMaterial({flatShading:true,side:type=='fir'?T.DoubleSide:T.FrontSide})),data.length);data.forEach(([mat,col],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,col)});m.userData.cabinLightSurface=type==='lit'||type==='glass';m.castShadow=m.receiveShadow=type!=='lit'&&type!=='glass';m.computeBoundingSphere();if(treeKind){m.userData.treeFull=geo;m.userData.treeFar=treeFactory.geometry(treeKind,variant,true)}chunks.push(m);S.add(m);delete batches[key]}

const ambient=S.children.find(o=>o.isHemisphereLight);
const spawnGlow=new T.SpotLight(0xffcc8e,500,75,Math.PI/8,.85,1.4);
spawnGlow.position.set(-20,36,-25);spawnGlow.target.position.set(0,0,0);S.add(spawnGlow,spawnGlow.target);
let worldTime=0;const sunDirection=new T.Vector3(),fogNight=new T.Color(0x10182b),fogDay=new T.Color(0x23364d);
function updateAtmosphere(dt,x,y,z){
 worldTime+=dt;
 const phase=-Math.PI/2+worldTime/1200*Math.PI*2;
 sunDirection.set(-.52*Math.cos(phase),Math.sin(phase),-Math.cos(phase)).normalize();
 const daylight=T.MathUtils.smoothstep(sunDirection.y,.15,.83);
 sky.material.uniforms.sunDir.value.copy(sunDirection);sky.material.uniforms.daylight.value=daylight;sky.material.uniforms.cloudTime.value=worldTime;waterMap.offset.y=-(worldTime*.045)%1;
 S.fog.color.copy(fogNight).lerp(fogDay,daylight*.55);S.background.copy(S.fog.color);
 ambient.color.set(0x9cb6cd);ambient.groundColor.set(0x23364d);ambient.intensity=.17+daylight*.27;sun.intensity=.31+daylight*.17;
 sun.color.set(daylight>.15?0x9cb6cd:0xc2dcf4);spawnGlow.intensity=250*daylight;
 sun.target.position.set(x,y,z);sun.position.copy(sun.target.position).addScaledVector(daylight>.15?sunDirection:sky.material.uniforms.moonDir.value,112);
}
window.taigaWorldReady=true;
