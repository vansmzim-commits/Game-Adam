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
