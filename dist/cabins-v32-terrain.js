// Seven cabin designs from the TAIGA ADAM concept sheets. Geometry, collision, doors, rooms and item
// spots come from the same recorded layout, so what the player sees is what blocks movement.
// Local space: +z is the front (door side), y=0 is the ground of the site. Pure data, no Three.js needed.
(function(root){
const river=root.TaigaRiver||require('./river.js');
const {sin,cos,abs,min,max,hypot,atan2,PI}=Math,clamp=(v,a,b)=>max(a,min(b,v));
const WOOD=[0x5a4635,0x634d3a,0x503e30],GREEN=[0x4a4f42,0x545846,0x434839],BROWN=[0x5f4433,0x6b4d39,0x533b2d],OLD=[0x4a433c,0x554c43,0x3f3933];
const DARK=0x3a2f27,TRIM=0x735a42,SNOW=0xaebcc6,STONE=0x666b6d,STEEL=0x525a5e,STEEL2=0x444c50,RUST=0x6e4a39,IRON=0x33383b,WARM=0xffc06b,GLASS=0xd89a4a,ROOT=0x211b18,CANVAS=0x4d5546;

function design(floor,cover){
 const def={floor,cover,parts:[],walls:[],props:[],doors:[],plats:[],rooms:[],spots:[]};
 let seed=71;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const d={def,r,
 box(c,x,y,z,w,h,l,rx=0,ry=0,rz=0){def.parts.push(['box',c,x,y,z,w,h,l,rx,ry,rz])},
 lit(c,x,y,z,w,h,l,rx=0,ry=0,rz=0){def.parts.push(['lit',c,x,y,z,w,h,l,rx,ry,rz])},
 glass(c,x,y,z,w,h,l,rx=0,ry=0,rz=0){def.parts.push(['glass',c,x,y,z,w,h,l,rx,ry,rz])},
 rod(c,a,b,radius){def.parts.push(['rod',c,a,b,radius])},
 light(c,power,range,x,y,z){def.parts.push(['light',c,power,range,x,y,z])},
 solid(x,z,hx,hz){def.props.push([x,z,hx,hz])},
 spot(x,y,z){def.spots.push([x,y,z])},
 plat(x,z,hx,hz,y){def.plats.push([x,z,hx,hz,y])},
 room(x0,x1,z0,z1,level=0){def.rooms.push({x0,x1,z0,z1,level})},
 door(o){def.doors.push({y:floor,h:2.15,leaves:1,kind:'wood',swing:-1,open:1.75,level:0,...o})},
 // Paint on a wall: u runs along the wall, off is the outward offset.
 on(axis,fixed,c,u,y,off,wu,h,t,tilt=0,kind='box'){if(axis==='x')d[kind](c,u,y,fixed+off,wu,h,t,0,0,tilt);else d[kind](c,fixed+off,y,u,t,h,wu,tilt,0,0)},
 // One wall of individual boards with real holes for windows and doors.
 wall(axis,fixed,a,b,top,holes=[],o={}){
  const {cols=WOOD,dir='v',step=.29,thick=.14,y0=floor-.12,wave=0,peak=null}=o,mid=(a+b)/2,half=(b-a)/2;
  const limit=u=>peak?peak(u):top;
  if(dir==='v'){const n=Math.round((b-a)/step),w=(b-a)/n;
   for(let i=0;i<n;i++){const u=a+(i+.5)*w;let from=y0;const c=cols[Math.floor(r()*cols.length)],t=thick*(.85+r()*.3),end=limit(u);
    const cut=holes.filter(k=>abs(u-k.u)<k.w/2).sort((p,q)=>p.y0-q.y0);
    for(const k of [...cut,null]){const to=k?k.y0:end;if(to-from>.03)d.on(axis,fixed,c,u,(from+to)/2,0,w*.97,to-from,t);if(k)from=k.y1}}
  }else{let highest=top;if(peak)for(let u=a;u<=b;u+=.1)highest=max(highest,peak(u));
   const n=Math.round((highest-y0)/step),w=(highest-y0)/n;
   for(let i=0;i<n;i++){const y=y0+(i+.5)*w,c=cols[Math.floor(r()*cols.length)],t=thick*(.85+r()*.35);let lo=a,hi=b;
    if(peak&&y>top-.01){while(lo<hi&&peak(lo)<y)lo+=.05;while(hi>lo&&peak(hi)<y)hi-=.05}
    let from=lo;for(const k of [...holes.filter(k=>y>k.y0&&y<k.y1).sort((p,q)=>p.u-q.u),null]){const to=k?k.u-k.w/2:hi;
     if(to-from>.05)d.on(axis,fixed,c,(from+to)/2,y+wave*sin(i*1.7),wave*sin(i*2.3)*.6,to-from,w*1.02,t,wave*.35*sin(i*1.3+a));if(k)from=k.u+k.w/2}}
  }
  // Collision keeps only door openings free; windows stay solid.
  let from=a;for(const k of [...holes.filter(k=>k.door).sort((p,q)=>p.u-q.u),null]){const to=k?k.u-k.w/2:b;if(to-from>.02)def.walls.push(axis==='x'?[(from+to)/2,fixed,(to-from)/2,.12,0]:[fixed,(from+to)/2,.12,(to-from)/2,0]);if(k)from=k.u+k.w/2}
 },
 window(axis,fixed,k,o={}){const {frame=TRIM,bars=false,tilt=0,glow=GLASS}=o,u=k.u,y=(k.y0+k.y1)/2,w=k.w,h=k.y1-k.y0;
  d.on(axis,fixed,glow,u,y,0,w,h,.03,tilt,'glass');
  for(const s of [-1,1]){const cu=cos(tilt),su=sin(tilt)*(axis==='x'?1:-1);
   d.on(axis,fixed,frame,u-su*s*(h/2+.05),y+cu*s*(h/2+.05),0,w+.34,.13,.27,tilt);d.on(axis,fixed,frame,u+cu*s*(w/2+.05),y+su*s*(w/2+.05),0,.13,h+.1,.25,tilt)}
  if(bars)for(let i=1;i<5;i++)d.on(axis,fixed,IRON,u-w/2+i*w/5,y,.05*Math.sign(fixed||1),.035,h,.035);
  else{d.on(axis,fixed,frame,u,y,0,.055,h,.07,tilt)}
  d.on(axis,fixed,bars?IRON:frame,u,y,0,w,.055,.07,tilt)},
 frame(axis,fixed,u,w,h,c=TRIM){for(const s of [-1,1])d.on(axis,fixed,c,u+s*(w/2+.07),floor+h/2,0,.15,h+.05,.30);d.on(axis,fixed,c,u,floor+h+.08,0,w+.36,.18,.32)},
 // Gable roof with the ridge along z. ridge shifts the ridge sideways for the crooked false cabin.
 roof(hw,hd,top,rise,o={}){const {over=.55,front=.5,cols=OLD,ridge=0,snow=.45,strip=.42,thick=.1,zc=0,metal=false}=o,len=2*(hd+front),n=Math.round(len/strip),w=len/n;
  for(const s of [-1,1]){const run=hw-s*ridge,span=run+over,slope=atan2(rise,run),L=span/cos(slope),at=(t,lift=0)=>[ridge+s*(span*t+lift*sin(slope)),top+rise-span*t*rise/run+lift*cos(slope)];
   for(let i=0;i<n;i++){const z=zc-hd-front+(i+.5)*w,c=cols[Math.floor(r()*cols.length)];
    const rows=metal?1:3;for(let k=0;k<rows;k++){const [x,y]=at((k+.5)/rows,metal?(i%2)*.03:.03*(rows-k)+r()*.025);d.box(c,x,y,z,L/rows+.12,thick,w*.99,0,0,-s*slope)}
    if(r()<snow){const t=.15+r()*.7,l=min(.32,.12+r()*.25),[x,y]=at(t,.13);d.box(SNOW,x,y,z,L*l*2*min(1,t+.2),.07,w*1.02,0,0,-s*slope)}}
   for(const e of [-1,1])d.rod(DARK,[...at(0,-.1),zc+e*(hd+front-.05)],[...at(1,-.1),zc+e*(hd+front-.05)],.09);
   for(let z=zc-hd+.8;z<zc+hd;z+=1.5)d.rod(DARK,[...at(0,-.12),z],[...at(.9,-.12),z],.055);
  }
  d.box(metal?STEEL:DARK,ridge,top+rise+.07,zc,.3,.12,len);},
 lantern(x,y,z,power=26){d.box(IRON,x,y+.2,z,.22,.06,.22);d.lit(WARM,x,y,z,.15,.28,.15);d.box(IRON,x,y-.17,z,.2,.05,.2);d.box(IRON,x,y+.24,z-.15,.06,.06,.42);d.light(0xffa54c,power,11,x,y,z+.3)},
 table(x,z,w,l,h=.82){d.box(TRIM,x,floor+h-.05,z,w,.09,l);for(const a of [-1,1])for(const b of [-1,1])d.box(DARK,x+a*(w/2-.07),floor+h/2-.05,z+b*(l/2-.07),.09,h-.08,.09);d.solid(x,z,w/2,l/2);return floor+h},
 bench(x,z,w,l){d.box(TRIM,x,floor+.42,z,w,.08,l);for(const s of [-1,1])d.box(DARK,x+(w>l?s*(w/2-.1):0),floor+.2,z+(w>l?0:s*(l/2-.1)),w>l?.1:w*.8,.4,w>l?l*.8:.1)},
 bed(x,z,s=1){d.box(DARK,x,floor+.2,z,1.05,.42,2);d.box(0x8b9088,x,floor+.48,z,1,.16,1.92);d.box(0x58665a,x,floor+.57,z+s*.25,1.03,.1,1.35);d.box(0xa9aea2,x,floor+.6,z-s*.72,.8,.14,.4);d.solid(x,z,.54,1.02);return floor+.63},
 shelf(axis,x,z,w,levels=[.45,1.05,1.65],o={}){const {deep=.45,c=TRIM,post=DARK,top=.35}=o,W=axis==='x'?w:deep,L=axis==='x'?deep:w,h=levels.at(-1)+top;
  for(const a of [-1,1])for(const b of [-1,1])d.box(post,x+a*(W/2-.04),floor+h/2,z+b*(L/2-.04),.08,h,.08);for(const y of levels)d.box(c,x,floor+y-.03,z,W,.06,L);d.solid(x,z,W/2,L/2)},
 stove(x,z,top){d.box(IRON,x,floor+.45,z,.7,.7,.6);d.box(0x24282a,x,floor+.84,z,.8,.08,.7);d.lit(0xff7a2c,x,floor+.42,z+.31,.3,.16,.03);d.rod(IRON,[x,floor+.85,z],[x,top,z],.1);d.solid(x,z,.4,.35)},
 crate(x,z,s=.9,y=0,c=TRIM,yaw=0,solid=true){d.box(c,x,y+s/2,z,s,s,s,0,yaw,0);for(const e of [.07,.93])for(const q of [-1,1]){d.box(DARK,x+q*s/2*cos(yaw),y+s*e,z-q*s/2*sin(yaw),.05,s*.13,s*1.03,0,yaw,0);d.box(DARK,x+q*s/2*sin(yaw),y+s*e,z+q*s/2*cos(yaw),s*1.03,s*.13,.05,0,yaw,0)}
  if(solid)d.solid(x,z,s*.56,s*.56)},
 barrel(x,z,c=STEEL,y=0){d.rod(c,[x,y,z],[x,y+.92,z],.34);for(const q of [.05,.46,.9])d.rod(IRON,[x,y+q-.025,z],[x,y+q+.025,z],.36);d.solid(x,z,.33,.33)},
 pallet(x,z,w,l,h,tarp=false){d.box(DARK,x,.09,z,w+.2,.16,l+.2);if(tarp){d.box(CANVAS,x,.17+h/2,z,w,h,l);d.box(0x5b6353,x,.19+h,z,w*1.02,.07,l*1.02);for(const s of [-1,1])d.box(0x3f463a,x+s*w*.25,.2+h/2,z,.05,h+.09,l*1.03)}
  else for(const s of [-1,1])for(const q of [-1,1]){d.box(q*s>0?TRIM:0x68523d,x+s*w/4,.17+h/2*(q>0?1:.8),z+q*l/4,w/2*.95,h*(q>0?1:.8),l/2*.95);d.box(DARK,x+s*w/4,.17+h*.3,z+q*l/4,w/2,.07,l/2)}
  d.solid(x,z,w/2+.1,l/2+.1)},
 logs(x,z,rows,n,axis='x'){for(let j=0;j<rows;j++)for(let i=0;i<n-j%2;i++){const o=(i-(n-1)/2+(j%2)*.5)*.27,y=.16+j*.23,a=axis==='x'?[x-.45,y,z+o]:[x+o,y,z-.45],b=axis==='x'?[x+.45,y,z+o]:[x+o,y,z+.45];d.rod(j*i%3?0x70513a:0x5d4331,a,b,.13);for(const e of [a,b])d.rod(0xb08c5e,axis==='x'?[e[0]-.01,y,e[2]]:[e[0],y,e[2]-.01],axis==='x'?[e[0]+.01,y,e[2]]:[e[0],y,e[2]+.01],.105)}},
 rocks(list){for(const [x,z,s] of list){def.parts.push(['stone',0x565d61,x,s*.25,z,s,s*.75,s*.85,.2,x,.1]);def.parts.push(['stone',SNOW,x,s*.62,z,s*.7,s*.4,s*.6,.1,x,.1])}},
 floorBoards(hw,hd,zc=0,y=floor){const n=Math.round(2*hw/.34);for(let i=0;i<n;i++){d.box(WOOD[i%3],-hw+(i+.5)*2*hw/n,y-.06,zc,2*hw/n-.02,.12,2*hd)}d.box(DARK,0,(y-.12)/2-.1,zc,2*hw-.1,max(.08,y-.1),2*hd-.1)},
 rug(x,z,w,l,c){d.box(c,x,floor+.012,z,w,.02,l)}
 };return d}
const gable=(hw,top,rise,ridge=0)=>u=>top+rise*(1-abs(u-ridge)/(u<ridge?hw+ridge:hw-ridge))-.06;

// 01 Main cabin: the watchtower and radio mast are built by watchtower.js; this adds the balcony door,
// the room, the item spots and the yard dressing shown on the concept sheet.
function main(){const d=design(6.2,true),D=6.2,Z=8;
 d.door({x:2.5,z:Z,axis:'z',w:1.42,h:2.5,y:D,level:D,swing:1,open:1.6});
 for(const s of [-1,1]){d.def.walls.push([0,Z+s*2.5,2.6,.12,D]);d.def.walls.push([2.5,Z+s*1.65,.12,.9,D])}d.def.walls.push([-2.5,Z,.12,2.6,D]);
 d.room(-2.5,2.5,Z-2.5,Z+2.5,D);
 // Desk, chest, bed and floor inside the tower room.
 for(const p of [[-1.0,D+.91,Z-1.6],[-1.85,D+.91,Z-1.55],[1.42,D+.73,Z+1.6],[-1.35,D+.7,Z+1.2],[-1.35,D+.7,Z+1.85],[.15,D,Z+1.95],[-2.05,D,Z-.35],[-.75,D,Z-.55]])d.spot(...p);
 d.rod(IRON,[-1.9,D+3.5,Z+1.7],[-1.9,D+5.1,Z+1.7],.17);d.box(IRON,-1.9,D+5.15,Z+1.7,.5,.1,.5);
 // Woodshed, supply crates and chopping block in the clearing.
 for(const x of [7.1,9.9])for(const z of [2.7,4.5])d.rod(DARK,[x,0,z],[x,z<3?1.95:2.35,z],.09);
 for(let i=0;i<8;i++)d.box(i%3===1?SNOW:OLD[i%3],7+i*.43,2.25,3.6,.42,.09,2.5,-.2,0,0);
 for(let k=0;k<3;k++)d.logs(7.6+k*.93,3.6,5,6);d.solid(8.5,3.6,1.55,1.05);
 d.crate(5.1,11.2,1);d.crate(5.2,12.2,.7);d.crate(5.15,11.25,.6,1,0x68523d,.4,false);
 d.box(0x4c573f,-5.4,.32,12.4,1.3,.6,.7,0,.2,0);d.box(IRON,-5.4,.63,12.4,1.34,.06,.74,0,.2,0);d.solid(-5.4,12.4,.75,.5);
 d.rod(0x70513a,[6.2,0,6.7],[6.2,.5,6.7],.3);d.rod(0xb08c5e,[6.2,.5,6.7],[6.2,.52,6.7],.27);d.rod(TRIM,[6.2,.55,6.7],[6.75,.95,6.9],.03);d.box(STEEL,6.17,.58,6.69,.24,.16,.05,0,0,.6);d.solid(6.2,6.7,.3,.3);
 // Dishes, whip antennas and the feed cable of the main radio tower.
 for(const [y,s] of [[24,1],[18.5,-1]]){d.rod(0xaeb5b6,[-8+s*1.3,y,8.4],[-8+s*1.3,y,8.75],.75);d.rod(IRON,[-8+s*.9,y,8.2],[-8+s*1.3,y,8.4],.07)}
 d.rod(IRON,[-9.6,.3,7],[-9.2,28,7.4],.045);
 return d.def}

// 03 Basic cabin, two finishes with mirrored interiors.
function basic(cols,m){const d=design(.45,true),hw=4,hd=3.2,top=3.35,rise=2.15;
 const side=[-1.5,1.5].map(u=>({u,w:.95,y0:1.35,y1:2.4})),front=[{u:0,w:1.3,y0:.45,y1:2.62,door:1},{u:-2.35,w:1.05,y0:1.35,y1:2.4},{u:2.35,w:1.05,y0:1.35,y1:2.4}],back=[{u:m*1.6,w:1.05,y0:1.35,y1:2.4}];
 d.floorBoards(hw,hd);d.wall('x',hd,-hw,hw,top,front,{cols,peak:gable(hw,top,rise)});d.wall('x',-hd,-hw,hw,top,back,{cols,peak:gable(hw,top,rise)});
 for(const s of [-1,1]){d.wall('z',s*hw,-hd,hd,top,side,{cols});for(const k of side)d.window('z',s*hw,k);for(const e of [-1,1])d.box(TRIM,s*hw,1.75,e*hd,.3,3.4,.3)}
 for(const k of front)if(!k.door)d.window('x',hd,k);d.window('x',-hd,back[0]);
 d.box(TRIM,0,top-.02,hd+.06,2*hw+.2,.2,.16);d.frame('x',hd,0,1.3,2.17);d.roof(hw,hd,top,rise);
 for(let i=0;i<3;i++)d.box(WOOD[i],0,.36-i*.14,hd+.35+i*.33,1.9,.09,.34);for(const s of [-1,1])d.box(DARK,s*.98,.17,hd+.62,.1,.34,1);d.plat(0,hd+.5,.95,.55,.3);
 d.lantern(0,2.95,hd+.28);d.box(STONE,m*2.3,5.17,-2.55,.62,2.1,.62);d.box(IRON,m*2.3,6.25,-2.55,.75,.12,.75);
 d.door({x:0,z:hd,axis:'x',w:1.3});d.room(-hw,hw,-hd,hd);d.plat(0,0,hw,hd+.1,.45);
 const by=d.bed(m*-3.25,-1.95),ty=d.table(m*-.6,-2.6,1.7,.75);d.stove(m*2.3,-2.55,4.3);d.shelf('z',m*3.65,.2,2.2);d.bench(m*-.6,-1.75,1.3,.35);d.rug(0,.6,2.4,1.7,0x5c3a33);
 d.crate(m*-3.3,2.3,.8,.45,TRIM,.1);
 for(const [x,y,z] of [[-.2,ty,-2.6],[-1.05,ty,-2.55],[-3.25,by,-1.5],[-3.3,1.25,2.3],[3.65,1.5,.75],[3.65,1.5,-.35],[3.65,.9,.75],[3.65,.9,-.35],[-3.2,.45,.6],[2.4,.45,2.3],[-1.9,.45,2.4]])d.spot(m*x,y,z);
 d.light(0xffae5a,20,9,0,2.6,-.4);d.rod(IRON,[0,2.85,-.4],[0,5.52,-.4],.02);d.lit(WARM,0,2.7,-.4,.16,.24,.16);
 d.rocks([[-hw-.4,hd,.6],[hw+.4,hd+.1,.55],[-hw-.3,-hd,.5],[hw+.3,-hd,.65]]);return d.def}

// 02 Ruined cabin: frame, beams and roof debris. Not a hiding place, but the front door still swings.
function ruined(){const d=design(.45,false),hw=4,hd=3.2;
 for(let i=0;i<24;i++){const x=-hw+(i+.5)/3;if([5,16,17].includes(i))continue;const cut=i%7===3?1.4:0;d.box(WOOD[i%3],x,.39,-cut/2,.31,.12,2*hd-cut,0,(d.r()-.5)*.03,0)}
 for(const z of [-hd+.2,0,hd-.2])d.box(DARK,0,.2,z,2*hw,.24,.2);d.plat(0,0,hw,hd+.1,.45);
 for(const [x,z,h] of [[-4,3.2,2.1],[-1.4,3.2,3],[4,3.2,3],[-4,-3.2,3.2],[0,-3.2,5.4],[4,-3.2,3.3],[4,0,3.2],[-4,0,1.4],[1.4,3.2,3]]){d.box(OLD[abs(x*z|0)%3],x,h/2,z,.26,h,.26,0,.2,(d.r()-.5)*.08);d.box(DARK,x+.03,h+.05,z,.12,.35,.1,0,0,.5);d.def.walls.push([x,z,.16,.16,0])}
 for(let u=-3.8;u<4;u+=.3){const h=.6+d.r()*1.9*(u<1?1:.35);d.box(OLD[Math.floor(d.r()*3)],u,.4+h/2,-hd,.27,h,.12,0,0,(d.r()-.5)*.06)}d.def.walls.push([-1.6,-hd,2.4,.12,0]);
 for(let u=-3;u<.2;u+=.3){const h=.5+d.r()*1.5;d.box(OLD[Math.floor(d.r()*3)],-hw,.4+h/2,u,.12,h,.27)}d.def.walls.push([-hw,-1.4,.12,1.7,0]);
 for(let u=1.7;u<3.9;u+=.3){const h=.5+d.r()*1.3;d.box(OLD[Math.floor(d.r()*3)],u,.4+h/2,hd,.27,h,.12)}d.def.walls.push([2.75,hd,1.25,.12,0]);
 for(const s of [-1,1])d.box(OLD[1],s*.76,1.55,hd,.16,2.3,.26,0,0,.02);d.box(OLD[2],0,2.72,hd,1.9,.18,.28,0,0,.05);
 d.door({x:0,z:hd,axis:'x',w:1.3,kind:'broken',open:1.35});
 d.rod(TRIM,[-4,3.1,-3.2],[4.2,3.25,-3.2],.12);d.rod(TRIM,[4,3.2,-3.3],[4,3,3.2],.12);d.rod(OLD[1],[0,5.4,-3.2],[4.3,3.1,-3.2],.12);d.rod(OLD[1],[0,5.4,-3.2],[-3.2,3.3,-3.2],.12);d.rod(OLD[0],[0,5.35,-3.2],[.4,4.7,-.6],.12);d.rod(OLD[1],[.4,4.7,-.6],[4.2,3,-.7],.1);
 for(let i=0;i<9;i++){const z=-3.4+i*.36;d.box(i%3?OLD[i%3]:SNOW,1.95+i*.07,4.45-i*.05,z,3.6-i*.34,.09,.35,0,0,-.52)}
 // Collapsed left roof slab leaning from the west wall to the floor.
 for(let i=0;i<8;i++){const z=-2.9+i*.42;d.box(i%3===1?SNOW:OLD[i%3],-4.7,1.3,z,3.1-(i%3)*.4,.1,.4,0,0,.72)}d.solid(-5.1,-1.4,.9,1.8);
 for(let i=0;i<20;i++){const x=(d.r()-.5)*8.6,z=-2.9+d.r()*2.2,a=d.r()*PI;d.box(OLD[i%3],x,.55+d.r()*.3,z,1.3+d.r()*1.6,.12,.2,0,a,(d.r()-.5)*.5)}
 for(let i=0;i<9;i++)d.box(i%2?OLD[1]:SNOW,(d.r()-.5)*11,.1+d.r()*.12,hd+1.2+d.r()*2,1.2+d.r(),.08,.26,0,d.r()*PI,.1);
 for(const [x,z] of [[-2.6,2.3],[-2.6,.9],[-1.2,-.2],[1.9,2.3],[3.2,2.2],[3.1,.8],[1.7,.7],[2.6,-.4],[-3.2,1.6],[.3,.2]])d.spot(x,.45,z);
 for(let i=0;i<3;i++)d.box(OLD[i],0,.36-i*.14,hd+.35+i*.33,1.7,.09,.34,0,0,i===1?.05:0);d.plat(0,hd+.5,.9,.55,.3);
 d.rocks([[-4.6,3.4,.7],[4.7,3.2,.6],[4.6,-3.3,.8],[-1.9,4.6,.45]]);return d.def}

// Shared anti-climb steel perimeter and operable gate.
function fencedYard(d,fx,fz){
 // Anti-climb steel fence: close mesh, posts and an angled wire top.
 const fence=(axis,fixed,a,b)=>{const n=Math.round((b-a)/2.4),w=(b-a)/n,sg=Math.sign(fixed),L=b-a,m=(a+b)/2;for(let i=0;i<=n;i++){const u=a+i*w;d.on(axis,fixed,IRON,u,1.6,0,.13,3.2,.13);const p=axis==='x'?[u,3.15,fixed]:[fixed,3.15,u],q=axis==='x'?[u,3.6,fixed+sg*.45]:[fixed+sg*.45,3.6,u];d.rod(IRON,p,q,.035)}
  for(let k=0;k<3;k++)d.on(axis,fixed,0x8b9294,m,3.27+k*.14,sg*(.12+k*.14),L,.018,.018);
  for(let k=0;k<11;k++)d.on(axis,fixed,k%5?0x5d666a:STEEL,m,.15+k*.29,0,L,k%5?.022:.07,.03);for(let u=a+.15;u<b;u+=.2)d.on(axis,fixed,0x5d666a,u,1.6,0,.02,3,.02);
  d.on(axis,fixed,0x15191b,m,1.6,0,L,3,.012,0,'glass');d.def.walls.push(axis==='x'?[m,fixed,L/2,.12,0]:[fixed,m,.12,L/2,0])};
 fence('x',-fz,-fx,fx);fence('z',-fx,-fz,fz);fence('z',fx,-fz,fz);fence('x',fz,-fx,-2.6);fence('x',fz,2.6,fx);
 for(const s of [-1,1]){d.box(STEEL,s*2.6,1.75,fz,.34,3.5,.34);d.box(SNOW,s*2.6,3.53,fz,.36,.07,.36)}
 d.door({x:0,z:fz,axis:'x',w:4.9,h:3.05,leaves:2,kind:'gate',swing:-1,open:1.6,y:.05});
}

// 04 Supply cabin: large warehouse in a fenced yard with a double gate.
function supply(){const d=design(.14,true),hw=9,hd=6.5,zc=-3,top=4.9,rise=3,fx=18,fz=14.5;
 const F=zc+hd,B=zc-hd,mix=[0x5a4a3c,0x55606a,0x634d3a,0x4b565d,0x6e4a39];
 d.box(0x565552,0,.02,zc,2*hw+.4,.24,2*hd+.4);d.plat(0,zc,hw+.1,hd+.1,.14);
 const doorHole={u:0,w:3.8,y0:.1,y1:3.55,door:1},sideHoles=[-3.6,3.2].map(u=>({u:zc+u,w:2,y0:3.3,y1:4.1}));
 const P=gable(hw,top,rise);d.wall('x',F,-hw,hw,top,[doorHole],{cols:mix,step:.36,peak:P});d.wall('x',B,-hw,hw,top,[],{cols:mix,step:.36,peak:P});
 for(const s of [-1,1]){d.wall('z',s*hw,B,F,top,sideHoles,{cols:mix,step:.36});for(const k of sideHoles){d.window('z',s*hw,k);for(let i=-1;i<2;i++)d.on('z',s*hw,TRIM,k.u+i*.5,3.7,0,.05,.8,.09)}
  for(let i=0;i<=4;i++)d.box(TRIM,s*(hw+.08),top/2,B+i*2*hd/4,.24,top,.28);d.box(TRIM,s*(hw+.08),2.75,zc,.2,.2,2*hd);
  d.rod(TRIM,[s*2.4,top,F+.14],[s*.2,top+rise-.6,F+.14],.1);d.box(TRIM,s*2.05,1.85,F+.05,.26,3.6,.3);d.box(TRIM,s*5.5,top/2,F+.08,.26,top,.24);d.box(TRIM,s*hw,top/2,F+.08,.3,top,.3)}
 d.box(TRIM,0,3.7,F+.06,4.4,.26,.32);d.box(TRIM,0,top,F+.08,2*hw,.24,.24);
 d.roof(hw,hd,top,rise,{cols:[0x5d5552,RUST,0x5e666b,0x6b5148,0x505a60],metal:true,snow:.4,strip:.5,zc,over:.7,front:.7});
 for(const s of [-1,1]){d.box(DARK,s*.95,top+rise+.2,zc,.12,.9,2*hd-1.6);d.box(0x5e666b,s*.62,top+rise+.68,zc,1.45,.1,2*hd-.9,0,0,-s*.38);d.box(SNOW,s*.6,top+rise+.76,zc-s*1.6,1.2,.06,5,0,0,-s*.38)}
 for(let i=0;i<4;i++)d.rod(DARK,[-hw,top-.1,B+1.6+i*3.2],[hw,top-.1,B+1.6+i*3.2],.13);
 d.door({x:0,z:F,axis:'x',w:3.8,h:3.4,leaves:2,kind:'barn',swing:1,open:1.7,y:.14});
 fencedYard(d,fx,fz);
 d.room(-fx,fx,-fz,fz);d.room(-hw,hw,B,F);d.def.rooms[0].yard=true;
 // Yard boxes, tarps and barrels along both sides, as on the concept sheet.
 d.pallet(12.4,1.5,2.6,2,1.4,true);d.pallet(12.6,-3.2,2.2,1.8,1.5);d.pallet(12.2,-8.6,2.4,2,1.6);d.pallet(-13,-9.8,2.4,2,1.5,true);d.pallet(-14.8,2,2,2,1.5);d.pallet(-14.8,5.4,2.2,1.8,1.2);d.pallet(8.8,11,2.2,2,1.4);d.pallet(-9.5,11.6,2.4,1.6,1,true);
 for(const [x,z,s] of [[-12.8,2.1,.9],[-12.9,5.3,.8],[11,11.6,1],[14.9,-3,.9],[15.4,5.6,1],[15.3,6.8,.8],[-15.8,-6,1],[-14.6,-6.1,.8]])d.crate(x,z,s,0,TRIM,.1);
 for(const [x,z,c] of [[10.6,3.9,RUST],[11.4,4.2,STEEL],[10.9,4.75,STEEL2],[15.6,1.2,RUST],[16.2,1.8,STEEL],[-13.2,9,STEEL],[-12.5,9.4,RUST],[-6.6,4.3,STEEL],[-7.4,4.3,STEEL2],[-16.4,-2,RUST],[-15.7,-1.6,STEEL]])d.barrel(x,z,c);
 // Interior: two rack rows and central pallets.
 for(const s of [-1,1])for(const z of [-7,-3.2,.6]){d.shelf('z',s*7.9,z,3.3,[.5,1.25,2.1],{deep:1,c:0x6d5a45,post:STEEL,top:.6});d.box(TRIM,s*7.9,.95,z-1,.7,.6,.8);d.box(CANVAS,s*7.9,1.75,z+.9,.7,.7,1);d.box(0x68523d,s*7.9,2.65,z-.3,.75,.8,1.3);
  d.spot(s*7.65,.64,z+.9);d.spot(s*7.65,1.39,z-.6)}
 d.pallet(-3.2,-7.5,2.2,2,1.1);d.pallet(3.2,-7.5,2.2,2,1.1,true);d.pallet(-3.6,-2.6,1.8,1.6,.8);d.pallet(3.6,-2.6,1.8,1.6,.8);
 const ty=d.table(0,-8.7,2.4,.8);d.spot(-.6,ty,-8.7);d.spot(.6,ty,-8.7);d.spot(-3.6,.98,-2.6);d.spot(3.6,.98,-2.6);
 for(const [x,y,z] of [[0,3.95,F+.35],[-hw-.35,3.1,-3],[hw+.35,3.1,-3]]){if(x)d.box(IRON,x-Math.sign(x)*.17,y+.2,z,.45,.06,.06);else d.box(IRON,x,y+.2,z-.17,.06,.06,.45);d.box(IRON,x,y+.12,z,.42,.1,.42);d.lit(WARM,x,y,z,.24,.13,.24)}
 d.def.doors.reverse(); // door i leads into room i: gate, then warehouse
 d.light(0xffa54c,60,16,0,3.6,F+1.2);d.light(0xffb465,70,18,0,4.3,-3);d.lit(WARM,0,4.6,-3,.7,.08,.22);for(const x of [-.25,.25])d.rod(IRON,[x,4.6,-3],[x,7.75,-3],.025);d.light(0xffa54c,34,14,3.2,3.3,fz-.6);d.box(IRON,2.6,3.65,fz,.3,.12,.3);d.lit(WARM,2.6,3.56,fz-.05,.2,.08,.2);
 return d.def}

// Compact green observation post: narrower than the main tower, but taller (11 m deck).
const armoryPost={x:9,z:-3,deck:11,half:2.25,radius:1.45,width:1.15,start:PI/2,sweep:PI*3.5};
function postHatch(x,z){return x>.25&&abs(z)<1.15}
function postHeights(x,z){
 const L=armoryPost,u=x-L.x,v=z-L.z,r=hypot(u,v),a=(atan2(v,u)-L.start+PI*4)%(PI*2),out=[];
 if(abs(u)<=L.half&&abs(v)<=L.half&&!postHatch(u,v))out.push(L.deck);
 if(abs(r-L.radius)<=L.width/2)for(let t=a;t<=L.sweep+.02;t+=PI*2)out.push(min(1,t/L.sweep)*L.deck);
 return out;
}
function armoryTower(d){
 const L=armoryPost,{x,z,deck,half,radius,width,start,sweep}=L,green=0x43644a,edge=0x678565,dark=0x283c31,roof=0x344b3a;
 const b=(c,u,y,v,w,h,l,rx=0,ry=0,rz=0)=>d.box(c,x+u,y,z+v,w,h,l,rx,ry,rz);
 const rod=(c,a,q,r)=>d.rod(c,[x+a[0],a[1],z+a[2]],[x+q[0],q[1],z+q[2]],r);
 for(const u of [-2,2])for(const v of [-2,2]){
  b(STONE,u,.17,v,.68,.34,.68);b(green,u,deck/2+.1,v,.26,deck-.2,.26);d.solid(x+u,z+v,.18,.18);
 }
 for(const sign of [-1,1]){
  for(let y=0;y<deck;y+=3.5){let a=max(.3,y),q=min(deck-.18,y+3.5);
   rod(dark,[-2,a,sign*2],[2,q,sign*2],.10);rod(dark,[2,a,sign*2],[-2,q,sign*2],.10);
   rod(dark,[sign*2,a,-2],[sign*2,q,2],.10);rod(dark,[sign*2,a,2],[sign*2,q,-2],.10);
  }
  b(dark,sign*2,deck-.18,0,.24,.36,4.3);b(dark,0,deck-.18,sign*2,4.3,.36,.24);
  b(edge,0,deck-.09,sign*(half+1.15)/2,half*2,.18,half-1.15);
  b(green,0,deck+.52,sign*(half-.1),4.5,1.04,.16);
  b(edge,0,deck+1.06,sign*(half-.1),4.5,.12,.20);
 }
 b(edge,(-half+.25)/2,deck-.09,0,half+.25,.18,2.3);
 for(const sign of [-1,1]){
  b(green,-half+.1,deck+.52,0,.16,1.04,4.5);
  b(green,half-.1,deck+.52,sign*(half+1.15)/2,.16,1.04,half-1.15);
  for(const v of [-2,2])b(green,sign*2,deck+1.35,v,.18,2.7,.18);
  b(roof,sign*1.14,deck+2.82,0,2.48,.15,4.8,0,0,-sign*.25);
  b(SNOW,sign*1.14,deck+2.91,-.65,2.38,.055,1.8,0,0,-sign*.25);
 }
 b(roof,0,deck+3.12,0,.18,.18,4.85);
 // Spiral stairs and handrail inside the support posts, with two levels of clearance.
 rod(dark,[0,0,0],[0,deck,0],.16);
 const point=(r,a,y)=>[r*cos(a),y,r*sin(a)],n=64;
 for(let i=0;i<n;i++){
  const a=start+(i+.5)*sweep/n,y=(i+.5)*deck/n,da=sweep/n;
  b(i%3?green:edge,...point(radius,a,y-.075),width,.15,2*radius*sin(da/2)+.10,0,-a,0);
  rod(dark,[0,y-.08,0],point(radius+width/2,a,y-.08),.065);
  const a0=start+i*da,a1=a0+da,rr=radius+width/2;
  if(i%3===0)rod(edge,point(rr,a,y),point(rr,a,y+.88),.035);
  rod(edge,point(rr,a0,i*deck/n+.88),point(rr,a1,(i+1)*deck/n+.88),.045);
 }
 // Small covered lookout with shielded amber marker light.
 b(dark,0,deck+2.35,-2,4.15,.12,.14);b(IRON,0,deck+2.2,-2,.24,.18,.24);b(WARM,0,deck+2.08,-2,.16,.10,.16);
 d.light(0xffb465,13,8,x,deck+2.1,z-1.8);
}
// 05 Armory cabin: steel-reinforced walls, iron door, barred windows and storage racks.
// Racks stay empty until the weapon system is designed.
function armory(){const d=design(.5,true),hw=4.3,hd=3.4,top=3.5,rise=1.75,cols=[0x4d443c,0x585047,0x444045];
 d.box(STONE,0,.2,0,2*hw+.5,.5,2*hd+.5);d.box(0x74736d,0,.44,0,2*hw,.12,2*hd);d.plat(0,0,hw+.25,hd+.25,.5);
 d.box(0x7a7a75,0,.24,hd+1.35,6.4,.5,2.3);d.plat(0,hd+1.3,3.2,1.2,.5);for(let i=0;i<2;i++){d.box(0x74736d,0,.16-i*.08,hd+2.7+i*.35,2.6,.34-i*.16,.4)}d.plat(0,hd+2.85,1.3,.4,.27);
 const wF=[{u:0,w:1.35,y0:.5,y1:2.7,door:1},{u:-2.6,w:1,y0:1.5,y1:2.4},{u:2.6,w:1,y0:1.5,y1:2.4}],wS=[-1.6,1.4].map(u=>({u,w:.95,y0:1.5,y1:2.4}));
 const P=gable(hw,top,rise);d.wall('x',hd,-hw,hw,top,wF,{cols,peak:P,thick:.18});d.wall('x',-hd,-hw,hw,top,[],{cols,peak:P,thick:.18});
 for(const k of wF)if(!k.door)d.window('x',hd,k,{bars:true,frame:STEEL,glow:0x59636a});
 for(const s of [-1,1]){d.wall('z',s*hw,-hd,hd,top,wS,{cols,thick:.18});for(const k of wS)d.window('z',s*hw,k,{bars:true,frame:STEEL,glow:0x59636a});
  // Steel skirts, corner angles and rivets.
  for(const e of [-1,1]){d.box(STEEL2,s*(hw+.06),2,e*(hd+.02),.2,3.1,.5);d.box(STEEL2,s*(hw-.12),2,e*(hd+.07),.5,3.1,.16);for(let y=.7;y<3.5;y+=.42){d.box(0x7c8486,s*(hw+.17),y,e*(hd-.1),.05,.07,.07);d.box(0x7c8486,s*(hw-.25),y,e*(hd+.16),.07,.07,.05)}}
  for(const z of [-2.55,-.1,2.35])d.box(z<0&&z>-1?STEEL:STEEL2,s*(hw+.1),.95,z,.08,.85,1.55);d.box(STEEL,s*(hw+.1),2,-.1,.1,2.9,.22);d.box(STEEL2,s*2.05,.95,hd+.11,2.2,.85,.07);d.box(STEEL,s*(hw+.09),3.3,0,.1,.22,2*hd)}
 d.box(STEEL,0,3.38,hd+.1,2*hw,.24,.1);d.box(STEEL2,0,1.6,-hd-.11,2*hw,2,.07);d.frame('x',hd,0,1.35,2.2,STEEL);
 d.roof(hw,hd,top,rise,{cols:[0x5d5552,RUST,0x5e666b,0x505a60],metal:true,snow:.4});
 for(let i=0;i<14;i++)d.box(i%4===1?SNOW:[RUST,0x5e666b,0x5d5552][i%3],-3.25+i*.5,3.13,hd+1.35,.49,.08,2.75,.17,0,0);for(const s of [-1,1]){d.box(DARK,s*3,1.75,hd+2.35,.24,2.6,.24);d.rod(DARK,[s*3,2.2,hd+2.35],[s*2.2,2.9,hd+2.35],.08);d.solid(s*3,hd+2.35,.14,.14)}d.box(DARK,0,2.95,hd+2.4,6.5,.2,.2);
 for(const x of [-2.7,-2.15]){d.box(0x4d5747,x,1.45,hd+.55,.52,1.9,.55);d.box(IRON,x+.16,1.5,hd+.84,.04,.18,.04);for(let i=0;i<3;i++)d.box(0x3a4236,x,2.1-i*.08,hd+.83,.3,.03,.02)}d.solid(-2.42,hd+.5,.56,.32);d.crate(-1.45,hd+.75,.72,.5,TRIM,.05);
 d.box(STONE,-1.9,5.23,-1.2,.6,1.74,.6);d.box(IRON,-1.9,6.15,-1.2,.72,.1,.72);d.lantern(0,3.0,hd+.35,24);
 d.door({x:0,z:hd,axis:'x',w:1.35,kind:'steel',h:2.2});d.room(-hw,hw,-hd,hd);
 // Workbench, ammunition boxes, lockers and empty weapon racks.
 const ty=d.table(0,-2.85,2.8,.8,.9);for(const x of [-.95,.0,.95])d.spot(x,ty,-2.85);
 for(const s of [-1,1]){d.box(0x5d4c3b,s*4.08,1.9,-.1,.1,1.7,3.6);for(const y of [1.25,2.2])d.box(IRON,s*3.98,y,-.1,.16,.09,3.5);for(let i=0;i<8;i++)d.box(IRON,s*3.9,2.27,-1.6+i*.43,.2,.12,.05);d.box(0x4c573f,s*3.75,.72,-.1,.7,.42,3.2);d.box(IRON,s*3.75,.94,-.1,.73,.04,3.24);d.solid(s*3.75,-.1,.37,1.62);for(const z of [-1.2,0,1])d.spot(s*3.7,.97,z)}
 for(const s of [-1,1]){for(let i=0;i<2;i++)d.box(0x4d5747,s*(3.3+i*.56),1.45,-3,.53,1.9,.55);d.solid(s*3.58,-3,.56,.3)}
 d.crate(-2.9,2.6,.7,.5,0x4c573f,0);d.crate(2.9,2.6,.7,.5,0x4c573f,0);d.spot(-2.9,1.2,2.6);d.spot(2.9,1.2,2.6);
 d.light(0xffd9a0,20,9,0,2.9,-.4);d.box(IRON,0,3.1,-.4,1.1,.08,.2);for(const x of [-.4,.4])d.rod(IRON,[x,3.1,-.4],[x,5.05,-.4],.02);d.lit(0xffe0b0,0,3.04,-.4,.95,.05,.12);
 fencedYard(d,14,11);d.def.rooms.unshift({x0:-14,x1:14,z0:-11,z1:11,level:0,yard:true});armoryTower(d);return d.def}

// 06 False cabin: ordinary from afar, wrong up close. Leaning windows, bowed walls, off-centre ridge and roots.
// Its SCP rules live in survival-core.js; which copies stand in a round is decided there too.
function falseCabin(){const d=design(.45,true),hw=3.9,hd=3.1,top=3.15,rise=2.1,ridge=.75,cols=OLD;
 const P=gable(hw,top,rise,ridge),front=[{u:-.75,w:1.3,y0:.45,y1:2.62,door:1},{u:2,w:1.35,y0:1.3,y1:2.5}],left=[{u:.7,w:.9,y0:1.15,y1:2.3}],right=[{u:-1.1,w:.95,y0:1.6,y1:2.6}],o={cols,dir:'h',step:.3,wave:.045};
 d.floorBoards(hw,hd);d.wall('x',hd,-hw,hw,top,front,{...o,peak:P});d.wall('x',-hd,-hw,hw,top,[],{...o,peak:P});d.wall('z',-hw,-hd,hd,top,left,o);d.wall('z',hw,-hd,hd,top,right,o);
 d.window('x',hd,front[1],{tilt:-.07});d.window('z',-hw,left[0],{tilt:.17,glow:0x59636a});d.window('z',hw,right[0],{tilt:-.12});
 for(let i=0;i<5;i++){const x=1.5+i*.25;d.rod(ROOT,[x,1.3,hd-.12],[x+.12*sin(i*2),2.1+.12*(i%3),hd-.12],.018)}
 for(const a of [-1,1])for(const b of [-1,1])d.box(TRIM,a*hw,1.6,b*hd,.28,3.2,.28,0,0,a*.03);
 d.frame('x',hd,-.75,1.3,2.17);d.roof(hw,hd,top,rise,{ridge,snow:.35});d.box(0x6b4a40,-2,4.9,-.9,.75,1.94,.7,0,0,.05);d.box(STONE,-2,5.88,-.9,.9,.14,.85,0,0,.05);
 for(let i=0;i<2;i++)d.box(STONE,-.75,.3-i*.16,hd+.42+i*.42,1.7-i*.1,.2,.46);d.plat(-.75,hd+.55,.85,.5,.3);d.lantern(-.75,2.98,hd+.3);
 d.door({x:-.75,z:hd,axis:'x',w:1.3});d.room(-hw,hw,-hd,hd);d.plat(0,0,hw,hd+.1,.45);
 // Roots grip the walls and the underside of the floor.
 const vine=(pts,rad)=>{for(let i=1;i<pts.length;i++)d.rod(ROOT,pts[i-1],pts[i],rad*(1-i/pts.length*.7))};
 const f=hd+.13,L=-hw-.13,E=hw+.13;
 vine([[3.9,0,f],[3.3,.8,f],[2.9,1,f],[1.1,1.1,f],[.4,.7,f]],.1);vine([[3.8,2.4,f],[3,2.95,f],[1.6,3.05,f],[.9,3.7,f],[.7,4.5,f]],.1);vine([[1.6,3.05,f],[.5,3.3,f],[-.3,3.35,f],[-1.6,3.1,f]],.07);vine([[1,3.6,f],[1.6,4.1,f],[1.4,4.5,f]],.05);
 vine([[L,0,2.6],[L,.9,1.9],[L,1.0,-.2],[L,1.7,-1],[L,2.5,-.9],[L,3.1,-1.6]],.13);vine([[L,1.7,-1],[L,2,-1.9],[L,2.7,-2.4]],.08);vine([[L,1,.1],[L,.7,-1.6],[L,.2,-2.8]],.09);
 vine([[E,0,-2.6],[E,1,-1.8],[E,1.2,.2],[E,2.2,1.2],[E,2.6,2.6]],.13);vine([[E,1.2,.2],[E,.7,1.6],[E,0,2.7]],.09);vine([[E,2.2,1.2],[E,3,.6]],.07);
 for(let i=0;i<26;i++){const a=i*2*PI/26+d.r()*.15,x=clamp(cos(a)*5.6,-hw,hw),z=clamp(sin(a)*4.6,-hd,hd);if(z>hd-.1&&abs(x+.75)<1.2)continue;vine([[x*.9,.42,z*.9],[x*1.1,.2,z*1.12],[x*(1.2+d.r()*.18),-.1,z*(1.25+d.r()*.22)]],.12)}
 // The room looks lived-in, except for the roots in the corner.
 const by=d.bed(-3.15,-1.95),ty=d.table(.9,-2.55,1.8,.75);d.shelf('z',3.55,.7,2.2);d.rug(-.4,.5,2.2,1.6,0x3f3431);d.crate(-3.2,2.2,.8,.45,TRIM,.2);
 vine([[3.7,.45,-2.9],[3.2,1.2,-2.7],[3.4,2.2,-2.8],[2.6,3,-2.6],[1.6,3.6,-1.6],[1,4.1,.2]],.12);vine([[3.2,1.2,-2.7],[2.2,.55,-2.3],[1.6,.48,-1.4]],.07);
 for(const [x,y,z] of [[.4,ty,-2.55],[1.3,ty,-2.55],[-3.15,by,-1.5],[-3.2,1.25,2.2],[3.55,1.5,1.2],[3.55,1.5,.15],[3.55,.9,1.2],[3.55,.9,.15],[-3.1,.45,.5],[2.2,.45,2.4],[-1.5,.45,-2.3]])d.spot(x,y,z);
 d.light(0xffa04a,17,9,-.4,2.5,-.6);d.lit(WARM,-.4,2.55,-.6,.15,.22,.15);d.rod(IRON,[-.4,2.65,-.6],[-.4,4.75,-.6],.02);d.rocks([[-4.4,3.2,.6],[4.3,3.3,.5],[-.2,-3.7,.55]]);return d.def}

// 07 Lake cabin: porch on stilts above the bank, stairs and a small dock into the river.
function lake(){const d=design(.55,true),hw=3.5,hd=3,top=3.3,rise=2.35,F=.55,pz=5.6,dy=-.5;
 const front=[{u:-.6,w:1.3,y0:F,y1:2.72,door:1},{u:-2.4,w:.9,y0:1.45,y1:2.4},{u:2,w:1.1,y0:1.4,y1:2.4}],side=[{u:.7,w:1.05,y0:1.4,y1:2.45}],P=gable(hw,top,rise);
 d.floorBoards(hw,hd);d.plat(0,0,hw,hd+.1,F);d.wall('x',hd,-hw,hw,top,front,{cols:BROWN,peak:P});d.wall('x',-hd,-hw,hw,top,side,{cols:BROWN,peak:P});
 for(const k of front)if(!k.door)d.window('x',hd,k);d.window('x',-hd,side[0]);
 for(const s of [-1,1]){d.wall('z',s*hw,-hd,hd,top,side,{cols:BROWN});d.window('z',s*hw,side[0]);for(const e of [-1,1])d.box(TRIM,s*hw,1.8,e*hd,.28,3.3,.28)}
 d.frame('x',hd,-.6,1.3,2.17);d.roof(hw,hd,top,rise,{snow:.55});d.stove(2.6,-2.35,6.2);d.box(IRON,2.6,6.25,-2.35,.42,.08,.42);
 // Porch, lean-to roof and stilts reaching down the bank.
 const px=4.1;for(let i=0;i<10;i++)d.box(WOOD[i%3],0,F-.06,hd+.2+i*.262,2*px,.12,.25);d.plat(0,(hd+pz)/2+.05,px,(pz-hd)/2+.05,F);
 for(const x of [-px+.12,-1.4,1.35,px-.12]){d.box(TRIM,x,1.65,pz-.12,.2,2.25,.2);d.rod(DARK,[x,-2,pz-.12],[x,F,pz-.12],.15);d.rod(DARK,[x,-1.4,hd+.6],[x,F,hd+.6],.13);d.solid(x,pz-.12,.1,.1)}d.box(DARK,0,F-.2,pz-.12,2*px,.2,.2);d.box(DARK,0,2.78,pz-.12,2*px+.2,.18,.2);
 for(let i=0;i<17;i++)d.box(i%3===1?SNOW:OLD[i%3],-4.2+i*.525,3.12,(hd+pz)/2+.1,.51,.08,3.2,.22,0,0);
 const rail=(ax,az,bx,bz)=>{const l=hypot(bx-ax,bz-az),n=Math.max(2,Math.round(l/.42));d.rod(TRIM,[ax,F+1,az],[bx,F+1,bz],.055);d.rod(DARK,[ax,F+.2,az],[bx,F+.2,bz],.04);for(let i=0;i<=n;i++)d.rod(DARK,[ax+(bx-ax)*i/n,F,az+(bz-az)*i/n],[ax+(bx-ax)*i/n,F+1,az+(bz-az)*i/n],.035);d.solid((ax+bx)/2,(az+bz)/2,abs(bx-ax)/2+.03,abs(bz-az)/2+.03)};
 rail(-px+.1,pz-.1,1.35,pz-.1);rail(3.35,pz-.1,px-.1,pz-.1);rail(px-.1,hd+.2,px-.1,pz-.1);rail(-px+.1,4.6,-px+.1,pz-.1);
 // Land-side steps on the west end of the porch.
 for(let i=0;i<2;i++)d.box(WOOD[i],-px-.2-i*.36,.34-i*.2,3.75,.38,.1,1.5);d.plat(-px-.3,3.75,.45,.75,.28);
 // Stairs down to the dock.
 const n=5;for(let i=0;i<n;i++){const y=F-(i+1)*(F-dy)/(n+1),z=pz+.18+i*.34;d.box(WOOD[i%3],2.35,y-.05,z,1.7,.1,.36);d.plat(2.35,z,.85,.19,y)}
 for(const x of [1.45,3.25]){d.rod(TRIM,[x,F+1,pz],[x,dy+.9,pz+1.95],.055);d.rod(DARK,[x,F-.15,pz],[x,dy-.15,pz+1.95],.09);for(const t of [.5,1])d.rod(DARK,[x,F-.1+(dy-F)*t,pz+1.95*t],[x,F+1+(dy-.1-F)*t,pz+1.95*t],.06)}
 const z0=pz+1.85,z1=z0+7.2;for(let i=0;i<20;i++)d.box(i%4===1?SNOW:WOOD[i%3],2.35,dy-.05,z0+(i+.5)*.36,2.5+.12*(d.r()-.5),.1,.34);d.plat(2.35,(z0+z1)/2,1.25,(z1-z0)/2,dy);
 for(const x of [1.2,3.5])for(const z of [z0+.5,z0+3.8,z1-.2]){d.rod(TRIM,[x,-3.4,z],[x,dy+.85,z],.14);d.rod(SNOW,[x,dy+.85,z],[x,dy+.9,z],.13);d.solid(x,z,.12,.12)}for(const x of [1.35,3.35])d.box(DARK,x,dy-.18,(z0+z1)/2,.16,.16,z1-z0);
 for(let i=0;i<4;i++)d.rod(0xa08a66,[1.2,dy+.35+i*.06,z1-.2],[1.2,dy+.4+i*.06,z1-.2],.18);d.crate(3,z1-1.4,.6,dy,TRIM,.2);
 // Fishing net, bucket and firewood.
 for(let i=0;i<9;i++)d.rod(0x7d7360,[-2.9+i*.17,F+1.03,pz-.02],[-2.85+i*.16,F+.1+.14*abs(i-4)*.6,pz+.04],.012);for(let i=0;i<5;i++)d.rod(0x7d7360,[-2.9,F+.95-i*.16,pz],[-1.5,F+.93-i*.16,pz+.03],.012);
 d.rod(0x7e878a,[.8,F,pz-.55],[.8,F+.34,pz-.55],.17);d.logs(hw+.6,-1.3,6,7);d.box(OLD[0],hw+.65,1.75,-1.3,1.3,.08,2.3,0,0,-.2);d.solid(hw+.6,-1.3,.5,1.05);
 d.lantern(.45,2.45,hd+.25,24);d.door({x:-.6,z:hd,axis:'x',w:1.3});d.room(-hw,hw,-hd,hd);
 const by=d.bed(-2.8,-1.9),ty=d.table(-.3,-2.45,1.7,.75);d.shelf('z',3.15,1.1,2);d.crate(-2.85,2.2,.75,F,TRIM,.1);d.rug(-.3,.4,2.2,1.5,0x35505a);
 for(const [x,y,z] of [[.2,ty,-2.45],[-.75,ty,-2.45],[-2.8,by,-1.45],[-2.85,1.3,2.2],[3.15,1.6,1.55],[3.15,1.6,.65],[3.15,1,1.55],[3.15,1,.65],[-2.8,F,.4],[1.5,F,2.35],[1.3,F,-1.2]])d.spot(x,y,z);
 d.light(0xffae5a,19,9,0,2.7,-.3);d.lit(WARM,0,2.75,-.3,.15,.22,.15);d.rod(IRON,[0,2.85,-.3],[0,5.68,-.3],.02);
 d.rocks([[-3.8,6.6,1],[-2.2,6.9,1.2],[-.6,6.8,1],[.5,7.4,.8],[4.4,6.8,1.1],[5.4,6.1,.9],[-5.2,6.2,.9]]);return d.def}

const designs={main:main(),basic:basic(GREEN,1),basic2:basic(BROWN,-1),ruined:ruined(),supply:supply(),armory:armory(),false:falseCabin(),lake:lake()};
const label={main:'Menara utama',basic:'Kabin',basic2:'Kabin',ruined:'Kabin rusak',supply:'Gudang',armory:'Armory',false:'Kabin',lake:'Kabin sungai'};
// [x, z, design, yaw, flat radius]. Everything faces the clearing except the lake cabins, which face the river.
const face=(x,z)=>atan2(-x,-z);
const place=(x,z,type,flat=14,yaw=face(x,z))=>Object.assign([x,z],{type,yaw,flat,y:0});
const sites=[place(0,0,'main',25,0),place(0,-110,'basic',14,0),place(173,126,'basic2'),place(-128,155,'ruined'),place(-440,280,'supply',27),place(680,740,'supply',27),place(520,-390,'armory',20),place(-135,-104,'false'),place(43,-232.3,'lake',10,-2.571),place(-6,-858.2,'lake',10,-1.632),place(-611.6,891.9,'lake',10,-1.010)];
// False cabins move every round. The forest and the ground are built once per page load, so the map keeps a pool of
// small clearings and each round puts a cabin on some of them (arrange). The first one is the old fixed place.
// Moving or renumbering these breaks saved rounds: bump SAVE_VERSION in save.js when you do.
const slots=[sites[7]];
{let seed=8606;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const trail=(x,z)=>min(...sites.slice(1).filter(s=>s.type!=='false').map(([a,b])=>{const t=clamp((x*a+z*b)/(a*a+b*b),0,1);return hypot(x-a*t,z-b*t)}));
 for(let i=0;i<20000&&slots.length<72;i++){const x=Math.round(r()*2460-1230),z=Math.round(r()*2460-1230),yaw=r()*2*PI;
  if(hypot(x,z)<140||trail(x,z)<16||(river.sample(x,z)?.edge??1e4)<26||[...sites,...slots].some(s=>hypot(x-s[0],z-s[1])<150))continue;
  slots.push(Object.assign(place(x,z,'false',9,yaw),{slot:true}))}}
// Preserve the original slot/door IDs while shifting only two sites off the new highway.
const shiftedSlots=[];
for(const [ox,oz,nx,nz] of [[857,-1101,857,-1191],[-1079,-1111,-1079,-1191]]){
 const slot=slots.find(s=>s[0]===ox&&s[1]===oz);if(slot){slot[0]=nx;slot[1]=nz;shiftedSlots.push({slot,ox,oz,nx,nz})}
}
const all=[...sites,...slots.slice(1)];
all.forEach((s,i)=>{s.id=i;s.def=designs[s.type];s.c=cos(s.yaw);s.s=sin(s.yaw);s.radius=s.type==='supply'?26:s.type==='armory'?21:s.type==='main'?16:17;s.clear=s.slot?11:max(14,s.flat+1);s.live=i<sites.length});
// Buildings that stand in the current round. Everything below only sees these.
let live=all.filter(s=>s.live),placed='';
function arrange(ids){const key=ids.join();if(key===placed)return false;placed=key;for(const s of slots)s.live=ids.includes(s.id);live=all.filter(s=>s.live);return true}
const site=id=>all[id];
// Every levelled clearing near a point, used or not: terrain and forest are shaped around all of them.
const pads=new Map(),PAD=64;
for(const s of all){const m=s.flat+32,q=v=>Math.floor(v/PAD);for(let a=q(s[0]-m);a<=q(s[0]+m);a++)for(let b=q(s[1]-m);b<=q(s[1]+m);b++){const k=a+','+b;if(!pads.has(k))pads.set(k,[]);pads.get(k).push(s)}}
const padsAt=(x,z)=>pads.get(Math.floor(x/PAD)+','+Math.floor(z/PAD))||[];
const toWorld=(s,x,z)=>[s[0]+x*s.c+z*s.s,s[1]-x*s.s+z*s.c],toLocal=(s,x,z)=>{x-=s[0];z-=s[1];return [x*s.c-z*s.s,x*s.s+z*s.c]};
const near=(x,z,pad=0)=>live.filter(s=>hypot(x-s[0],z-s[1])<s.radius+pad);
const doors=[];function addDoor(s,d){const [x,z]=toWorld(s,d.x,d.z),o={...d,id:doors.length,site:s,lx:d.x,lz:d.z,x,z};doors.push(o);return o}
for(const s of all)s.doors=s.def.doors.filter(d=>!(s.type==='armory'&&d.kind==='gate')).map(d=>addDoor(s,d));
// Add the gate last globally, preserving every existing saved door ID; room routing uses gate first.
for(const s of all)if(s.type==='armory')s.doors.unshift(addDoor(s,s.def.doors.find(d=>d.kind==='gate')));
const doorBox=d=>d.axis==='x'?[d.lx,d.lz,d.w/2,.1]:[d.lx,d.lz,.1,d.w/2];
const isOpen=(state,d)=>!!(state&&state[d.id]);
// Is a circle at x,z inside a wall, closed door or (for people) furniture?
function blocked(x,z,r,state,level=0,props=true){
 for(const s of near(x,z,2)){const [a,b]=toLocal(s,x,z),hit=w=>abs(a-w[0])<w[2]+r&&abs(b-w[1])<w[3]+r;
  if(s.def.walls.some(w=>(w[4]?level>w[4]-.3:level<4)&&hit(w)))return true;
  if(s.doors.some(d=>!isOpen(state,d)&&(d.level?level>d.level-.3:level<4)&&hit(doorBox(d))))return true;
  if(props&&level<4&&s.def.props.some(hit))return true}
 return false}
// Straight line between two points: do walls or closed doors separate them?
function separated(ax,az,bx,bz,state,level=0){
 const list=new Set([...near(ax,az,2),...near(bx,bz,2),...live.filter(s=>{const l=hypot(bx-ax,bz-az);if(l<30)return false;const t=clamp(((s[0]-ax)*(bx-ax)+(s[1]-az)*(bz-az))/(l*l),0,1);return hypot(ax+(bx-ax)*t-s[0],az+(bz-az)*t-s[1])<s.radius})]);
 for(const s of list){const p=toLocal(s,ax,az),q=toLocal(s,bx,bz),u=q[0]-p[0],v=q[1]-p[1];
  const cross=(w,pad=0)=>{let lo=0,hi=1;for(const [o,d,c,e] of [[p[0],u,w[0],w[2]+pad],[p[1],v,w[1],w[3]+pad]]){if(abs(d)<1e-9){if(abs(o-c)>e)return false}else{const t1=(c-e-o)/d,t2=(c+e-o)/d;lo=max(lo,min(t1,t2));hi=min(hi,max(t1,t2));if(lo>hi)return false}}return true};
  if(s.def.walls.some(w=>(w[4]?level>w[4]-.3:level<4)&&cross(w)))return true;
  if(s.doors.some(d=>!isOpen(state,d)&&(d.level?level>d.level-.3:level<4)&&cross(doorBox(d))))return true}
 return false}
// Highest floor within one step of the current level. ground(x,z) is the terrain height; null blocks the move.
function resolve(x,z,level,ground){
 let best=abs(level)<=.6?0:null;const y=ground(x,z),stand=[0];
 for(const s of near(x,z)){if(s.type==='main')continue;const [a,b]=toLocal(s,x,z);for(const p of s.def.plats)if(abs(a-p[0])<=p[2]&&abs(b-p[1])<=p[3])stand.push(s.y+p[4]-y);if(s.type==='armory')for(const h of postHeights(a,b))stand.push(s.y+h-y)}
 let pick=null;for(const v of stand)if(v>=-.05&&abs(v-level)<=.6&&(pick===null||v>pick))pick=v;
 return pick===null?best:max(0,pick)}
function floorAt(x,z,ground){let top=0;const y=ground(x,z);for(const s of near(x,z)){if(s.type==='main')continue;const [a,b]=toLocal(s,x,z);for(const p of s.def.plats)if(abs(a-p[0])<=p[2]&&abs(b-p[1])<=p[3])top=max(top,s.y+p[4]-y)}return top}
// Innermost enclosed room at a point. depth -1 = outdoors, 0 = first room (or fenced yard), 1 = warehouse.
function roomAt(x,z,level=0){for(const s of near(x,z,2)){if(!s.def.cover)continue;const [a,b]=toLocal(s,x,z);for(let i=s.def.rooms.length-1;i>=0;i--){const m=s.def.rooms[i];if((m.level?level>m.level-.3:level<4)&&a>m.x0&&a<m.x1&&b>m.z0&&b<m.z1)return {site:s,depth:i,yard:!!m.yard}}}return {site:null,depth:-1,yard:false}}
function sheltered(x,z,level=0){const r=roomAt(x,z,level);return !!r.site&&!r.yard}
// Item spots in world space; level is the height above the site ground.
const spots=s=>s.def.spots.map(p=>{const [x,z]=toWorld(s,p[0],p[2]);return {x,z,level:p[1]}});
// Ground-level steering for a large creature: around buildings and only through open doors.
function route(e,t,state){
 const A=roomAt(e.x,e.z),B=roomAt(t.x,t.z,t.level||0),tower=q=>q.site&&q.site.type==='main'?{site:null,depth:-1}:q,a=tower(A),b=tower(B);
 const around=(goal,s,room,inside)=>{const p=toLocal(s,e.x,e.z),q=toLocal(s,goal.x,goal.z),R=(m)=>[room.x0-m,room.x1+m,room.z0-m,room.z1+m];
  const cuts=(p,q,m)=>{const [x0,x1,z0,z1]=R(m);let lo=0,hi=1;for(const [o,d,l,h] of [[p[0],q[0]-p[0],x0,x1],[p[1],q[1]-p[1],z0,z1]]){if(abs(d)<1e-9){if(o<=l||o>=h)return false}else{const t1=(l-o)/d,t2=(h-o)/d;lo=max(lo,min(t1,t2));hi=min(hi,max(t1,t2));if(lo>=hi)return false}}return true};
  if(!cuts(p,q,.5))return null;const [x0,x1,z0,z1]=R(1),c=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];let best=null;
  // Walk the four corners in both directions and take the shorter way round.
  for(let i=0;i<4;i++){if(cuts(p,c[i],.5)||hypot(p[0]-c[i][0],p[1]-c[i][1])<.3)continue;for(const dir of [1,3]){let l=hypot(p[0]-c[i][0],p[1]-c[i][1]),k=i,n=0;while(cuts(c[k],q,.5)&&n<4){const m=(k+dir)%4;l+=hypot(c[k][0]-c[m][0],c[k][1]-c[m][1]);k=m;n++}l+=hypot(c[k][0]-q[0],c[k][1]-q[1]);if(!best||l<best.l)best={l,c:c[i]}}}
  if(!best)return null;const [x,z]=toWorld(s,...best.c);return {x,z}};
 const detour=goal=>{if(a.site){if(a.yard){const r=a.site.def.rooms[1];return around(goal,a.site,r)||goal}return goal}
  let first=null;for(const s of live){if(!s.def.cover||s.type==='main')continue;const l=hypot(goal.x-e.x,goal.z-e.z)||1,k=clamp(((s[0]-e.x)*(goal.x-e.x)+(s[1]-e.z)*(goal.z-e.z))/(l*l),0,1);if(hypot(e.x+(goal.x-e.x)*k-s[0],e.z+(goal.z-e.z)*k-s[1])>s.radius+3)continue;const w=around(goal,s,s.def.rooms[0]);if(w&&(!first||hypot(s[0]-e.x,s[1]-e.z)<first.d))first={w,d:hypot(s[0]-e.x,s[1]-e.z)}}return first?first.w:goal};
 const through=(d,side)=>{const s=d.site,[lx,lz]=toLocal(s,e.x,e.z),alongX=d.axis==='x',lat=alongX?lx-d.lx:lz-d.lz,n=alongX?lz-d.lz:lx-d.lx,at=(u,v)=>{const [x,z]=toWorld(s,alongX?d.lx+u:d.lx+v,alongX?d.lz+v:d.lz+u);return {x,z}};
  if(isOpen(state,d)&&abs(lat)<max(.22,d.w/2-.8)&&n*side>-.3&&n*side<2.4)return at(lat*.5,-side*1.6);
  const wait=at(0,side*1.6);if(!isOpen(state,d)&&hypot(wait.x-e.x,wait.z-e.z)<.6)return {x:e.x,z:e.z};return detour(wait)};
 if(a.site===b.site&&a.depth===b.depth)return detour(t);
 if(a.site&&(a.site!==b.site||a.depth>b.depth))return through(a.site.doors[a.depth],-1);
 return through(b.site.doors[a.site?a.depth+1:0],1)}
// Move with wall sliding; a creature already overlapping a wall may always walk out.
function step(e,dx,dz,state,r=.35){const ok=(x,z)=>!blocked(x,z,r,state,0,false),n=max(1,Math.ceil(hypot(dx,dz)/.25)),stuck=!ok(e.x,e.z);for(let i=0;i<n;i++){if(stuck||ok(e.x+dx/n,e.z+dz/n)){e.x+=dx/n;e.z+=dz/n}else if(ok(e.x+dx/n,e.z))e.x+=dx/n;else if(ok(e.x,e.z+dz/n))e.z+=dz/n}}
function doorDistance(d,p){const [a,b]=toLocal(d.site,p.x,p.z),w=doorBox(d);return hypot(max(0,abs(a-w[0])-w[2]),max(0,abs(b-w[1])-w[3]))}
// World placement for renderers: emit(kind, part) with the site transform applied by the caller.
function build(site,emit){for(const p of site.def.parts)emit(p[0],p.slice(1))}
// Animated door leaves. Returns a group; call set(0..1) to swing.
function doorModel(T,d,material){
 const g=new T.Group(),geo=doorModel.geo??=new T.BoxGeometry(1,1,1),leaves=[],w=d.w/d.leaves,b=(p,c,x,y,z,sx,sy,sz,rz=0)=>{const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.z=rz;m.castShadow=m.receiveShadow=true;p.add(m)};
 for(let i=0;i<d.leaves;i++){const s=i?-1:1,pivot=new T.Group();pivot.position.set(-s*d.w/2,0,0);g.add(pivot);leaves.push([pivot,s]);const x=u=>s*u*w,h=d.h,diag=Math.hypot(w,h)*.9,ang=Math.atan2(h*.84,w*.84);
  if(d.kind==='gate'){for(const y of [.08,.5,.95])b(pivot,STEEL,x(.5),y*h,0,w*.98,.09,.09);for(const u of [.03,.97])b(pivot,STEEL,x(u),h/2,0,.1,h,.1);for(let u=.1;u<.95;u+=.08)b(pivot,0x5d666a,x(u),h/2,0,.02,h*.92,.02);for(let k=1;k<9;k++)b(pivot,0x5d666a,x(.5),h*k/9,0,w*.95,.02,.02);for(const a of [ang,-ang])b(pivot,STEEL2,x(.5),h/2,.03,diag,.07,.04,a);b(pivot,IRON,x(.93),h*.46,.09,.3,.14,.1)}
  else if(d.kind==='steel'){b(pivot,0x565c58,x(.5),h/2,0,w*.97,h*.985,.12);for(const y of [.06,.36,.66,.95])b(pivot,STEEL2,x(.5),y*h,0,w*.98,.12,.17);for(const y of [.18,.82])b(pivot,IRON,x(.1),y*h,.05,.3,.16,.14);for(const f of [-1,1]){b(pivot,IRON,x(.78),h*.5,f*.1,.4,.1,.08);b(pivot,0x8a9294,x(.9),h*.5,f*.13,.07,.24,.07)}for(let k=0;k<7;k++)for(const u of [.05,.95])b(pivot,0x7c8486,x(u),h*(k+.5)/7,0,.05,.05,.19)}
  else{const n=Math.round(w/.22);for(let k=0;k<n;k++){if(d.kind==='broken'&&k===2)continue;const cut=d.kind==='broken'?[.02,.3,0,.12,.45,.06][k%6]:0;b(pivot,(d.kind==='barn'?[0x6a4c36,0x5f4431,0x745540]:[0x6b4b36,0x60432f,0x755440])[k%3],x((k+.5)/n),h*(1-cut)/2,0,w/n*.96,h*(1-cut)*.985,.07)}
   for(const f of [-1,1]){for(const y of d.kind==='barn'?[.06,.94]:[.16,.8])b(pivot,DARK,x(.5),y*h,f*.05,w*.96,d.kind==='barn'?.18:.13,.05);if(d.kind==='barn'){for(const a of [ang,-ang])b(pivot,DARK,x(.5),h/2,f*.05,diag,.15,.04,a)}b(pivot,0x8b7a55,x(.88),h*.47,f*.1,.05,.18,.08)}}
 }
 if(d.axis==='z')g.rotation.y=PI/2;
 g.position.set(d.lx,d.y+.01,d.lz);const outer=new T.Group();outer.rotation.y=d.site.yaw;outer.position.set(d.site[0],d.site.y,d.site[1]);outer.add(g);
 return {g:outer,set(t){for(const [p,s] of leaves)p.rotation.y=-s*d.swing*d.open*t}}}
// Migrate entities/items in an old selected false cabin without changing IDs or door states.
function migrateTerrainSave(w){
 if(w.terrainRevision===32)return w;
 const moves=shiftedSlots.filter(m=>w.falseCabins?.some(f=>f.id===m.slot.id));
 function visit(o){if(!o||typeof o!=='object')return;if(Number.isFinite(o.x)&&Number.isFinite(o.z)&&!o.blue){const m=moves.find(m=>hypot(o.x-m.ox,o.z-m.oz)<15);if(m){o.x+=m.nx-m.ox;o.z+=m.nz-m.oz}}for(const v of Object.values(o))if(v&&typeof v==='object')visit(v)}
 visit(w);w.terrainRevision=32;return w
}
root.TaigaCabins={sites,slots,all,site,migrateTerrainSave,shiftedSlots,arrange,padsAt,doors,designs,label,build,doorModel,blocked,separated,resolve,floorAt,roomAt,sheltered,spots,route,step,doorDistance,toWorld,toLocal,near};if(typeof module!=='undefined')module.exports=root.TaigaCabins;
})(typeof window!=='undefined'?window:globalThis);
