// Main clearing layout in metres; pure movement helpers and geometry share the same dimensions.
(function(root){
const layout={x:0,z:8,deck:6.2,half:3.65,stairRadius:1.88,stairWidth:1.40,stairStart:Math.PI/2,stairSweep:Math.PI*1.5,radioX:-8,radioZ:8,generatorX:-10.55,generatorZ:5.85};
const TAU=Math.PI*2;
function inDeck(x,z){return Math.abs(x)<=layout.half&&Math.abs(z-layout.z)<=layout.half}
function landing(x,z){return x>1.10&&x<2.73&&z-layout.z>=-.13&&z-layout.z<=.66}
function hatch(x,z){return !landing(x,z)&&x>-.22&&x<2.72&&z-layout.z> -2.72&&z-layout.z<.48}
function progress(x,z){const r=Math.hypot(x,z-layout.z),a=(Math.atan2(z-layout.z,x)-layout.stairStart+TAU)%TAU;if(r<layout.stairRadius-layout.stairWidth/2||r>layout.stairRadius+layout.stairWidth/2||a>layout.stairSweep+.015)return null;return Math.min(1,a/layout.stairSweep)}
function inStair(x,z){return progress(x,z)!==null}
function elevation(x,z,level=0){return resolve(x,z,level)??level}
function wall(x,z,elevated){if(!elevated)return false;const zz=z-layout.z;return ((Math.abs(Math.abs(zz)-2.5)<.23&&Math.abs(x)<2.71)||(Math.abs(x+2.5)<.23&&Math.abs(zz)<2.71)||(Math.abs(x-2.5)<.23&&Math.abs(zz)<2.71&&Math.abs(zz)>.76))}
function resolve(x,z,level=0){
 const candidates=[0],t=progress(x,z);if(t!==null){const stair=t*layout.deck;if(level<.05&&stair<=.58)return stair;if(level>.05&&level<layout.deck-.12&&Math.abs(stair-level)<=.60)return stair;candidates.unshift(stair);}
 if(inDeck(x,z)&&!hatch(x,z)&&!wall(x,z,true))candidates.unshift(layout.deck);
 let v=candidates.sort((a,b)=>Math.abs(a-level)-Math.abs(b-level))[0];
 return Math.abs(v-level)<=.60?v:null;
}
function permits(ax,az,bx,bz,level=0){return resolve(bx,bz,level)!==null}
function build({box,rod,lit,light,wallBox}){
 const d=layout.deck,z=layout.z,half=layout.half,wood=0x644e3b,dark=0x3e342b,edge=0x806a51,metal=0x4d5454,snow=0x9fb2be,warm=0xffc781;
 const b=(c,x,y,zz,w,h,l)=>box(c,x,y,zz,w,h,l);
 // Four structural legs, stone footings, beams and X-braces.
 for(const x of [-2.95,2.95])for(const dz of [-2.95,2.95]){
  b(0x666968,x,.17,z+dz,.85,.34,.85);
  rod(wood,[x,.25,z+dz],[x*.92,d,z+dz*.92],.22);
  wallBox(x,z+dz,.27,.27);
 }
 for(const s of [-1,1]){
  const a=s*2.8;
  rod(dark,[-2.8,.65,z+a],[2.8,d-.4,z+a],.11);rod(dark,[2.8,.65,z+a],[-2.8,d-.4,z+a],.11);
  rod(dark,[a,.65,z-2.8],[a,d-.4,z+2.8],.11);rod(dark,[a,.65,z+2.8],[a,d-.4,z-2.8],.11);
  b(dark,a,d-.28,z,.26,.35,6.15);b(dark,0,d-.28,z+a,6.15,.35,.26);
 }
 // Walkable deck with a hatch above the upper spiral flight.
 for(let i=0;i<30;i++){let zz=z-half+(i+.5)*(2*half/30),th=2*half/30-.014;
  if(zz-z> -2.72&&zz-z<.48){b(i%3?wood:edge,(-half-.22)/2,d-.12,zz,half-.22,.24,th);b(i%3?wood:edge,(half+2.72)/2,d-.12,zz,half-2.72,.24,th);}
  else b(i%3?wood:edge,0,d-.12,zz,2*half,.24,th);
 }
 b(edge,1.915,d-.12,z+.265,1.63,.24,.79);
 // Cabin with clear window openings on all four sides.
 const base=d,roofY=d+3.15;
 for(const s of [-1,1]){
  const zz=z+s*2.5;
  b(wood,0,base+.52,zz,5.15,1.04,.19);b(wood,0,base+2.68,zz,5.15,.66,.19);
  for(const x of [-2.35,-.82,.82,2.35])b(dark,x,base+1.72,zz,.18,1.45,.25);
  b(edge,0,base+1.1,zz,5.10,.11,.31);
  for(let j=0;j<4;j++)b(dark,0,base+.16+j*.22,zz,5.18,.027,.215);
 }
 // West full wall, east interrupted by an open doorway.
 b(wood,-2.5,base+.52,z,.19,1.04,5.15);b(wood,-2.5,base+2.68,z,.19,.66,5.15);
 for(const zz of [-2.35,-.82,.82,2.35])b(dark,-2.5,base+1.72,z+zz,.25,1.45,.18);
 for(const s of [-1,1]){b(wood,2.5,base+.52,z+s*1.67,.19,1.04,1.66);b(wood,2.5,base+2.68,z+s*1.67,.19,.66,1.66);for(const zz of [.78,2.35])b(dark,2.5,base+1.52,z+s*zz,.25,2.76,.17)}
 b(dark,2.5,base+2.82,z,.22,.37,1.55);
 for(let s of [-1,1]){for(const zz of [-2.5,2.5])b(dark,s*2.5,base+1.5,z+zz,.22,3,.22)}
 // Gabled roof with visible rafters, metal panels and snow.
 for(let s of [-1,1]){
  rod(dark,[0,roofY+1.25,z-2.95],[s*2.94,roofY,z-2.95],.12);
  rod(dark,[0,roofY+1.25,z+2.95],[s*2.94,roofY,z+2.95],.12);
  for(let k=0;k<16;k++){let zz=z-3+(k+.5)*.375;box(metal,s*1.46,roofY+.63,zz,3.24,.17,.39,-s*.40);if(k%3!==1)box(snow,s*1.46,roofY+.74,zz,3.12,.085,.34,-s*.40)}
 }
 b(metal,0,roofY+1.25,z,.16,.18,6.18);
 // Balcony rail; gap on the east for stairs.
 for(let s of [-1,1]){let zz=z+s*(half-.13);for(let x=-3.45;x<=3.46;x+=1.15)b(dark,x,d+.52,zz,.12,1.05,.12);b(edge,0,d+1.05,zz,7.20,.13,.15);b(dark,0,d+.52,zz,7.10,.09,.10)}
 for(let x of [-half+.13,half-.13])for(let s of [-1,1]){let zz=z+s*2.15;for(let off of [-1.20,0,1.20])b(dark,x,d+.52,zz+off,.12,1.05,.12);b(edge,x,d+1.05,zz,.15,.13,2.65);b(dark,x,d+.52,zz,.10,.09,2.65)}
 // Spiral staircase entirely inside the support columns, climbing 270 degrees.
 const n=32,rr=layout.stairRadius,width=layout.stairWidth,stepAngle=layout.stairSweep/n;
 rod(dark,[0,.05,z],[0,d-.05,z],.25);
 const point=(r,a,y)=>[r*Math.cos(a),y,z+r*Math.sin(a)];
 for(let i=0;i<n;i++){let a=layout.stairStart+(i+.5)*stepAngle,y=(i+.5)*d/n;
  // Rotated treads follow the radial geometry instead of a straight external flight.
  const p=point(rr,a,y-.095);box(i%3?wood:edge,...p,width,.19,2*rr*Math.sin(stepAngle/2)+.06,0,-a);
  const inner=point(rr-width*.49,a,y-.09),outer=point(rr+width*.51,a,y-.09);rod(dark,inner,outer,.087);rod(dark,[0,y-.12,z],inner,.09);
  if(i%3===0){let k=point(rr+width*.49,a,y);rod(dark,k,point(rr+width*.49,a,y+1.02),.047);}
  let a0=layout.stairStart+i*stepAngle,a1=a0+stepAngle;
  rod(edge,point(rr+width*.49,a0,i*d/n+1.02),point(rr+width*.49,a1,(i+1)*d/n+1.02),.060);
 }
 // Rail around the floor opening, leaving the end landing connected to the room.
 rod(edge,[-.22,d+.94,z-2.72],[-.22,d+.94,z+.48],.055);
 rod(edge,[-.22,d+.94,z-2.72],[2.72,d+.94,z-2.72],.055);
 for(let zz of [-2.72,-1.35,.48])rod(dark,[-.22,d,z+zz],[-.22,d+.94,z+zz],.055);
 // Mark entrance and top exit with amber strips.
 lit(warm,0,.13,z+2.65,.24,.13,.14);lit(warm,2.10,d+.22,z+.51,.21,.18,.14);
 // Simple functional-looking bed, desk, storage and lantern inside.
 b(dark,-1.35,d+.26,z+1.35,1.08,.35,1.95);b(0x8f9890,-1.35,d+.49,z+1.35,1.03,.17,1.86);b(0x566858,-1.35,d+.59,z+1.58,1.02,.09,1.30);b(0xaab0a3,-1.35,d+.62,z+.69,.88,.15,.47);
 b(wood,-1.38,d+.83,z-1.60,1.42,.13,.68);for(let x of [-1.95,-.82])for(let zz of [z-1.85,z-1.35])b(dark,x,d+.40,zz,.095,.80,.095);
 b(dark,-1.42,d+1.03,z-1.59,.29,.26,.23);lit(warm,-1.42,d+1.07,z-1.73,.18,.14,.03);
 b(wood,1.42,d+.35,z+1.6,.82,.6,.72);b(dark,1.42,d+.68,z+1.6,.84,.08,.75);
 light(0xffad55,36,11,0,d+2.3,z);
 lit(warm,2.64,d+2.4,z,.17,.24,.19);light(0xffb569,24,12,3.2,d+2.4,z);
}
root.TaigaWatchtower={layout,elevation,inDeck,inStair,progress,resolve,permits,hatch,build};if(typeof module!=='undefined')module.exports=root.TaigaWatchtower;
})(typeof window!=='undefined'?window:globalThis);
