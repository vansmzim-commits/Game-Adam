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
swap('const horizons=[]', '''// A permanent level landing zone with painted H, skid-safe slab and low marker lights.
const helipad=new T.Group(),hp=TaigaRescue.PAD;helipad.position.set(hp.x,hp.y,hp.z);
const hpPart=(w,d,y,c,x=0,z=0,th=.055)=>{const m=new T.Mesh(new T.BoxGeometry(w,th,d),new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));m.position.set(x,y,z);m.receiveShadow=true;helipad.add(m);return m};
hpPart(24,24,-.035,0x484d51,0,0,.07);
for(const k of [-1,1]){hpPart(.24,22,.016,0xb9b6a2,k*10.8,0,.025);hpPart(22,.24,.016,0xb9b6a2,0,k*10.8,.025);hpPart(.75,6.2,.025,0xd9dad2,k*1.65,0,.033)}
hpPart(3.3,.70,.025,0xd9dad2,0,0,.033);
const ring=new T.Mesh(new T.RingGeometry(7.25,7.50,48),new T.MeshBasicMaterial({color:0xe0a450,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;helipad.add(ring);
for(const x of [-11.5,0,11.5])for(const z of [-11.5,11.5]){const m=hpPart(.36,.36,.12,0x616660,x,z,.23);const a=new T.Mesh(new T.BoxGeometry(.2,.1,.2),new T.MeshBasicMaterial({color:0xfbb34c}));a.position.set(x,.29,z);helipad.add(a)}
S.add(helipad);
const horizons=[]''')
p.write_text(s)
