// Seven Devils Taiga: abandoned routes, shared by terrain, roadside assets and map.
(function(root){
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), {hypot}=Math;
const roads=[
 {id:'highroad',width:5.7,points:[[-1500,-1110],[1500,-1110]]},
 {id:'oar-south',width:2.35,points:[[-32,55],[-53,125],[-66,230],[-105,340],[-178,470],[-205,620],[-175,745]]},
 {id:'oar-east',width:2.35,points:[[55,36],[135,48],[240,78],[335,150],[455,216],[535,335],[550,465]]}
];
const cells=new Map(),cell=40,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
for(const r of roads){
 const p=r.points,line=[];
 for(let i=0;i<p.length-1;i++){
  const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],n=Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/2.5);
  for(let j=0;j<n;j++){const t=j/n,f=k=>r.id==='highroad'?b[k]+(c[k]-b[k])*t:.5*(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t);line.push([f(0),f(1)])}
 }
 line.push(p.at(-1));r.line=line;r.length=0;
 line.forEach((p,i)=>{if(i)r.length+=hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]);p.push(r.length)});
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],pad=r.width+(r.id==="highroad"?70:22);
  for(let x=Math.floor((Math.min(a[0],b[0])-pad)/cell);x<=Math.floor((Math.max(a[0],b[0])+pad)/cell);x++)
  for(let z=Math.floor((Math.min(a[1],b[1])-pad)/cell);z<=Math.floor((Math.max(a[1],b[1])+pad)/cell);z++){const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push({r,a,b})}
 }
}
function sample(x,z){
 let best=null;for(const {r,a,b} of cells.get(key(x,z))||[]){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),cx=a[0]+dx*t,cz=a[1]+dz*t,d=hypot(x-cx,z-cz),edge=d-r.width;if(!best||edge<best.edge)best={r,cx,cz,edge,d,along:a[2]+(b[2]-a[2])*t};}return best&&best.edge<(best.r.id==="highroad"?70:22)?best:null
}
function at(r,s){s=clamp(s,0,r.length);let i=1;while(i<r.line.length-1&&r.line[i][2]<s)i++;const a=r.line[i-1],b=r.line[i],d=b[2]-a[2],t=(s-a[2])/(d||1);return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,nx:-(b[1]-a[1])/(d||1),nz:(b[0]-a[0])/(d||1)}}
function edge(x,z){return sample(x,z)?.edge??1e4}
// River gaps are a shared decision for asphalt, map, and overhead infrastructure.
function open(r,x,z,river){return r.id!=='highroad'||(river.sample(x,z)?.edge??999)>r.width+12}
const ravine={start:345,end:1365,center:z=>290+24*Math.sin((z-345)/230)+9*Math.sin((z-345)/115),halfWidth:z=>13+1.4*Math.sin((z-345)/125),depth:z=>19+3*Math.cos((z-345)/170)};
ravine.line=Array.from({length:103},(_,i)=>{const z=ravine.start+i*10;return [ravine.center(z),z]});
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function ravineSample(x,z){
 if(z<ravine.start||z>ravine.end||x<235||x>350)return null;
 const cx=ravine.center(z),d=Math.abs(x-cx),outer=ravine.halfWidth(z),inner=outer-4.5;
 if(d>outer+8)return null;
 const ramp=smooth(Math.min(z-ravine.start,ravine.end-z)/65);
 return {cx,d,outer,inner,ramp,depth:ravine.depth(z),edge:d-outer,cut:ramp*(1-clamp((d-inner)/(outer-inner),0,1))};
}
function ravineHeight(x,z,natural,raw){const q=ravineSample(x,z);if(!q||q.cut<=0)return natural;
 const floor=(raw(q.cx,z-10)+raw(q.cx,z)+raw(q.cx,z+10))/3-q.depth;
 return Math.min(natural,natural+(floor-natural)*q.cut)
}
function ravineStep(x,z,a,b,height){const d=hypot(a-x,b-z);if(d>1||d<1e-5||!(ravineSample(x,z)?.cut||ravineSample(a,b)?.cut))return true;return height(a,b)-height(x,z)<=Math.max(.42,d*1.5)}
// Host-side impact accumulator: long steep descents hurt, gradual end ramps do not.
function impact(prev,p,y,dt){
 const q=ravineSample(p.x,p.z),state={x:p.x,z:p.z,y,near:!!q?.cut,warp:p.warp||0,drop:0,quiet:0};
 if(!prev||prev.warp!==state.warp||p.flying||p.blue||p.god||p.status!=='alive'||hypot(p.x-prev.x,p.z-prev.z)>8)return {state,damage:0};
 const travel=hypot(p.x-prev.x,p.z-prev.z),down=prev.y-y;
 state.drop=prev.drop||0;
 if((state.near||prev.near)&&travel>.01&&down>Math.max(.12,travel*1.4)){state.drop+=down;state.quiet=0}
 else state.quiet=(prev.quiet||0)+dt;
 if(state.quiet>.28&&state.drop>0){const damage=Math.min(80,Math.round(Math.max(0,state.drop-4)*4));state.drop=0;return {state,damage}}
 return {state,damage:0}
}
root.TaigaRoads={roads,sample,at,edge,open,ravine,ravineSample,ravineHeight,ravineStep,impact};if(typeof module!=='undefined')module.exports=root.TaigaRoads;
})(typeof window!=='undefined'?window:globalThis);
