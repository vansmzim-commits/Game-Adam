// Main clearing layout in metres; pure movement helpers and geometry share the same dimensions.
(function(root){
const layout={x:0,z:8,deck:6.2,half:3.65,stairEnd:15.65,stairHalf:.92,radioX:-8,radioZ:8,generatorX:-10.55,generatorZ:5.85};
function inDeck(x,z){return Math.abs(x)<=layout.half&&Math.abs(z-layout.z)<=layout.half}
function inStair(x,z){return x>=layout.half&&x<=layout.stairEnd&&Math.abs(z-layout.z)<=layout.stairHalf}
function elevation(x,z){if(inDeck(x,z))return layout.deck;if(inStair(x,z))return layout.deck*(layout.stairEnd-x)/(layout.stairEnd-layout.half);return 0}
function wall(x,z,elevated){if(!elevated)return false;const zz=z-layout.z;
 // Closed walls, except door opening on the east-facing landing.
 return ((Math.abs(Math.abs(zz)-2.5)<.23&&Math.abs(x)<2.71)||(Math.abs(x+2.5)<.23&&Math.abs(zz)<2.71)||(Math.abs(x-2.5)<.23&&Math.abs(zz)<2.71&&Math.abs(zz)>.76));
}
function permits(ax,az,bx,bz){const a=elevation(ax,az),b=elevation(bx,bz);return Math.abs(a-b)<.58&&!wall(bx,bz,b>layout.deck-.1)}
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
 // Walkable deck with plank seams.
 for(let i=0;i<22;i++)b(i%3?wood:edge,0,d-.12,z-half+(i+.5)*(2*half/22),2*half,.24,2*half/22-.018);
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
 // Long stair flight: collision uses same tread slope as the render geometry.
 const n=32,len=layout.stairEnd-half,step=len/n;
 for(let i=0;i<n;i++){let xx=half+(i+.5)*step,y=elevation(xx,z);b(i%3?wood:edge,xx,y-.105,z,step+.012,.21,1.86);if(i%4===0)for(const s of [-1,1])b(dark,xx,y+.5,z+s*.91,.10,1,.10)}
 for(const s of [-1,1]){
  rod(dark,[half,d-.20,z+s*.86],[layout.stairEnd,.03,z+s*.86],.15);
  rod(edge,[half,d+1.02,z+s*.92],[layout.stairEnd,1.02,z+s*.92],.08);
  for(let xx of [7.5,11.5]){let y=elevation(xx,z);rod(dark,[xx,.1,z+s*.78],[xx,y-.1,z+s*.78],.14)}
 }
 // Simple functional-looking bed, desk, storage and lantern inside.
 b(dark,-1.35,d+.26,z+1.35,1.08,.35,1.95);b(0x8f9890,-1.35,d+.49,z+1.35,1.03,.17,1.86);b(0x566858,-1.35,d+.59,z+1.58,1.02,.09,1.30);b(0xaab0a3,-1.35,d+.62,z+.69,.88,.15,.47);
 b(wood,-1.38,d+.83,z-1.60,1.42,.13,.68);for(let x of [-1.95,-.82])for(let zz of [z-1.85,z-1.35])b(dark,x,d+.40,zz,.095,.80,.095);
 b(dark,-1.42,d+1.03,z-1.59,.29,.26,.23);lit(warm,-1.42,d+1.07,z-1.73,.18,.14,.03);
 b(wood,1.42,d+.35,z+1.6,.82,.6,.72);b(dark,1.42,d+.68,z+1.6,.84,.08,.75);
 light(0xffad55,36,11,0,d+2.3,z);
 lit(warm,2.64,d+2.4,z,.17,.24,.19);light(0xffb569,24,12,3.2,d+2.4,z);
}
root.TaigaWatchtower={layout,elevation,inDeck,inStair,permits,build};if(typeof module!=='undefined')module.exports=root.TaigaWatchtower;
})(typeof window!=='undefined'?window:globalThis);
