# Apply SAR landing clearing to the current terrain generation, including forced landmarks and props.
from pathlib import Path
p=Path('dist/world.js')
s=p.read_text()
def swap(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
swap('y=TaigaRoads.ravineHeight(x,z,y,raw);','y=TaigaRoads.ravineHeight(x,z,y,raw);\n y=TaigaRescue.grade(x,z,y);')
swap('if(!force){for(let i=-1;', 'if(TaigaRescue.cleared(x,z,radius+3))return false;\n if(!force){for(let i=-1;')
swap('if(TaigaRoads.ravineSample(u,v)?.edge<1||','if(TaigaRescue.distance(u,v)<19||TaigaRoads.ravineSample(u,v)?.edge<1||')
swap("add('lit',0xff3e2d,rx,34.1,rz,.26,.36,.26);","box(0x4c3432,rx,34.1,rz,.26,.36,.26);")
swap('const horizons=[]', '''// A permanent level landing zone with painted H, skid-safe slab and low marker lights.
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
const horizons=[]''')
p.write_text(s)
