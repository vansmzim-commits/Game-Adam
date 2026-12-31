# Apply the current roads pass after the legacy world generator, preserving its earlier assets.
from pathlib import Path
p=Path('dist/world.js')
s=p.read_text()
def swap(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
swap('return river&&river.edge<TaigaRiver.BANK?min(y,TaigaRiver.channel(river)):y}', '''// Grade the road cross-section into the natural landscape; preserve river and cabin terrain.
 const road=TaigaRoads.sample(x,z);
 if(road&&road.edge<7&&(!river||river.edge>20)&&!TaigaCabins.padsAt(x,z).length){
  const grade=raw(road.cx,road.cz),f=T.MathUtils.smoothstep(road.edge,0,7);
  y=grade*(1-f)+y*f;
 }
 return river&&river.edge<TaigaRiver.BANK?min(y,TaigaRiver.channel(river)):y}''')
swap('const horizons=[]',Path('src/road-render.js').read_text()+'\nconst horizons=[]')
swap('for(let k=0;k<58500;k++){','''// Densely planted shoulders with safe separation from asphalt and power-line poles.
for(const r of TaigaRoads.roads)for(let s=16;s<r.length-9;s+=11)for(const side of [-1,1]){
 const p=TaigaRoads.at(r,s),offset=side*(r.width+(r.id==='highroad'?8:4.7)+2.4*rnd()),x=p.x+p.nx*offset,z=p.z+p.nz*offset;
 if(hypot(x,z)>38&&riverEdge(x,z)>8&&!TaigaCabins.padsAt(x,z).some(c=>hypot(x-c[0],z-c[1])<c.clear+5))treePlace(x,z,'pine',26+rnd()*6);
}
for(let k=0;k<58500;k++){''')
swap('if(path(x,z)<4+space*.46||','if(TaigaRoads.edge(x,z)<space+(TaigaRoads.sample(x,z)?.r.id==="highroad"?4:1)||path(x,z)<4+space*.46||')
swap('if(path(u,v)<3.3||','if(TaigaRoads.edge(u,v)<1||path(u,v)<3.3||')
swap('function watchLight(',Path('src/roadside.js').read_text()+'\nfunction watchLight(')
p.write_text(s)
