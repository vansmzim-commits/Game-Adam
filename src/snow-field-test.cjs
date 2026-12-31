const assert=require('node:assert/strict'),{create,WIDTH,HEIGHT,DEPTH}=require('./snow-field.js');
const n=4500,field=create(n,1203),p=field.positions;
function checkDistribution(limit=3000){
 const bins=new Uint32Array(8*8*8);
 for(let i=0;i<limit*3;i+=3){
  const [x,y,z]=p.subarray(i,i+3);
  assert(x>=-WIDTH/2&&x<WIDTH/2&&y>=-HEIGHT/2&&y<HEIGHT/2&&z>=-DEPTH/2&&z<DEPTH/2);
  const ix=Math.min(7,Math.floor((x/WIDTH+.5)*8)),iy=Math.min(7,Math.floor((y/HEIGHT+.5)*8)),iz=Math.min(7,Math.floor((z/DEPTH+.5)*8));
  bins[ix+8*iy+64*iz]++;
 }
 assert(bins.filter(x=>x>0).length>490,'snow covers nearly every voxel');
 assert(Math.max(...bins)<25,'no localized concentration');
}
checkDistribution();checkDistribution(n);
const orig=[...p.slice(0,3)];
field.recenter(1,.5,-.8);
if(Math.abs(orig[0])<18&&Math.abs(orig[1])<16&&Math.abs(orig[2])<18){
 assert(Math.abs(p[0]+1-orig[0])<.00001);assert(Math.abs(p[1]+.5-orig[1])<.00001);assert(Math.abs(p[2]-.8-orig[2])<.00001);
}
// A falling flake receives a fresh horizontal position on recycling.
p[0]=0;p[1]=-HEIGHT/2+.001;p[2]=0;field.advance(.1,false,1);
assert(p[1]>HEIGHT/2-1);assert(Math.abs(p[0])+Math.abs(p[2])>1);
for(let i=0;i<1200;i++){field.advance(.05,i%400>=200,i*.05);field.recenter(1+i*.55,Math.sin(i*.03),i*.14);}
checkDistribution();checkDistribution(n);
field.recenter(-1000,15,500);checkDistribution();
const a=create(4500,77),b=create(4500,77);
a.positions.set([0,0,0]);b.positions.set([0,0,0]);a.advance(.1,false);b.advance(.1,true);
assert(b.positions[1]<a.positions[1]&&b.positions[0]>a.positions[0]);
console.log('PASS snow: uniform field, independent respawns, world-space walking/running/jumps, teleport, sustained wind and stronger blizzard');
// The generator pastes this module after a declaration without a trailing semicolon.
// Execute the actual generated boundary so automatic-semicolon-insertion regressions fail.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
const start=html.indexOf('let x=TaigaRescue.WATCH_SPAWN.x'),end=html.indexOf('const snowField=',start);
assert(start>=0&&end>start);
vm.runInNewContext("const TaigaRescue={WATCH_SPAWN:{x:0,z:9,yaw:0,level:6.2}};"+html.slice(start,end)+'\nif(typeof TaigaSnowField.create!=="function")throw new Error("snow bootstrap missing");');
console.log('PASS generated index snow bootstrap');
