// Shared SAR-07 rules and deterministic flight pose. Metres and seconds, host-authoritative.
(function(root){
const PAD=Object.freeze({x:-45.7,y:-1.7,z:-48.7}),ARRIVAL=24,BOARD=120,FLAT=18,SHOULDER=42,CLEAR=34;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const distance=(x,z)=>Math.hypot(x-PAD.x,z-PAD.z);
function grade(x,z,y){const w=1-smooth((distance(x,z)-FLAT)/(SHOULDER-FLAT));return y*(1-w)+Math.min(y,PAD.y-3)*w}
const WATCH_SPAWN=Object.freeze({x:0,z:9,level:6.2,yaw:-Math.PI/2});
const HALF=12,STAIR_WIDTH=2.6,R=14,W=STAIR_WIDTH/2;
const PATH=Object.freeze([[R,0],[R,R],[-R,R],[-R,-R],[0,-R],[0,-HALF]]);
// Four straight flights, square landings, then a level bridge to the deck.
let total=0;const FLIGHTS=PATH.slice(0,-2).map((a,i)=>{const b=PATH[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),start=total;total+=len;return {a,b,len,start,end:total}});
const deck=(x,z)=>Math.abs(x-PAD.x)<=HALF&&Math.abs(z-PAD.z)<=HALF;
function route(x,z){x-=PAD.x;z-=PAD.z;
 for(let i=1;i<PATH.length-1;i++){const [a,b]=PATH[i];if(Math.abs(x-a)<=W&&Math.abs(z-b)<=W)return {d:FLIGHTS[i-1].end,landing:i}}
 if(Math.abs(x)<=W&&z>=-R&&z<=-HALF)return {d:total,bridge:true};
 for(const f of FLIGHTS){const [a,b]=f.a,[u,v]=f.b,t=((x-a)*(u-a)+(z-b)*(v-b))/(f.len*f.len);if(t>=0&&t<=1&&Math.hypot(x-a-(u-a)*t,z-b-(v-b)*t)<=W){const lo=f.start===0?0:W,hi=f.len-W;return {d:f.start+f.len*clamp((t*f.len-lo)/(hi-lo),0,1)}}}
 return null;
}
const stairs=(x,z)=>route(x,z)!==null;
const startHeight=ground=>ground(PAD.x+R,PAD.z);
const heightAt=(d,ground)=>startHeight(ground)+(PAD.y-startHeight(ground))*clamp(d/total,0,1);
const stairHeight=(x,z,ground)=>heightAt(route(x,z)?.d??0,ground);
const surface=(x,z,ground)=>deck(x,z)?PAD.y:stairs(x,z)?Math.max(ground(x,z),stairHeight(x,z,ground)):ground(x,z);
function validLevel(x,z,level,ground){return Number.isFinite(level)&&level>=0&&(level<.05||(deck(x,z)&&Math.abs(ground(x,z)+level-PAD.y)<.65)||(stairs(x,z)&&Math.abs(ground(x,z)+level-stairHeight(x,z,ground))<.65))}
function onDeck(p,ground){return deck(p.x,p.z)&&!p.flying&&Math.abs(ground(p.x,p.z)+(p.level||0)-PAD.y)<.65}
function resolve(ax,az,bx,bz,level,ground){
 const from=route(ax,az),to=route(bx,bz);if(!deck(ax,az)&&!from&&!deck(bx,bz)&&!to)return undefined;
 const y=ground(ax,az)+level,g=ground(bx,bz),upper=level>.48;
 const onPlatform=deck(ax,az)&&Math.abs(y-PAD.y)<.6,onStair=from&&Math.abs(y-heightAt(from.d,ground))<.6;
 // The only opening in the helipad rail is the north bridge.
 const bridge=()=>Math.abs(bx-PAD.x)<=W&&Math.abs(ax-PAD.x)<=W&&az-PAD.z<=-HALF+.5&&bz-PAD.z<=-HALF+.5;
 if(deck(bx,bz)&&(onPlatform||onStair&&bridge())&&Math.abs(y-PAD.y)<.65)return PAD.y-g;
 if(to){const step=heightAt(to.d,ground);
  if((onStair||onPlatform&&bridge()||to.d<1.5)&&Math.abs(y-step)<.65)return Math.max(0,step-g);
 }
 if(onPlatform||onStair&&(upper||from.d>1.5))return null;
 for(const u of [-10,10])for(const v of [-10,10])if(Math.abs(bx-PAD.x-u)<.55&&Math.abs(bz-PAD.z-v)<.55)return null;
 return 0;
}
// SAR cabin coordinates correspond to the actual open door and passenger floor of the GLB.
const CABIN_Y=1.265,YAW=2.35,STEP_X=-.23,STEP_HALF=.85,STEP_END=3.6,STEP_TOP=1.35;
const local=(x,z)=>{const a=x-PAD.x,b=z-PAD.z,c=Math.cos(YAW),s=Math.sin(YAW);return {u:c*a-s*b,v:s*a+c*b}};
const world=(u,v)=>({x:PAD.x+Math.cos(YAW)*u+Math.sin(YAW)*v,z:PAD.z-Math.sin(YAW)*u+Math.cos(YAW)*v});
const cabin=(u,v)=>u>=-1.82&&u<=1.1&&v>=-.23&&v<=1.25;
const entrance=(u,v)=>Math.abs(u-STEP_X)<=STEP_HALF&&v>=1.05&&v<=STEP_END;
const stairY=v=>PAD.y+CABIN_Y*clamp((STEP_END-v)/(STEP_END-STEP_TOP),0,1);
const flightFloor=(u,v)=>cabin(u,v)?PAD.y+CABIN_Y:entrance(u,v)?stairY(v):null;
const hull=(u,v)=>u>-4.8&&u<3.5&&Math.abs(v)<1.65;
function inCabin(p,ground){const {u,v}=local(p.x,p.z);return !p.flying&&cabin(u,v)&&v<1.04&&(!ground||Math.abs(ground(p.x,p.z)+(p.level||0)-PAD.y-CABIN_Y)<.42)}
function crouch(p,ground,w){if(!ready(w))return false;const {u,v}=local(p.x,p.z);return flightFloor(u,v)!==null&&v<1.8&&ground(p.x,p.z)+(p.level||0)>PAD.y+.78}
function flightValid(p,ground,w){if(!ready(w)||p.flying)return false;const {u,v}=local(p.x,p.z),f=flightFloor(u,v);return f!==null&&Math.abs(ground(p.x,p.z)+(p.level||0)-f)<.42}
function resolveCabin(ax,az,bx,bz,level,ground,w){
 if(!ready(w))return undefined;
 const a=local(ax,az),b=local(bx,bz),y=ground(ax,az)+level,g=ground(bx,bz),af=flightFloor(a.u,a.v),bf=flightFloor(b.u,b.v);
 const inFlight=af!==null&&Math.abs(y-af)<.46,onPad=Math.abs(y-PAD.y)<.48;
 if(!inFlight&&!onPad)return undefined; // Ground beneath the elevated helipad stays walkable.
 const door=(p)=>Math.abs(p.u-STEP_X)<=STEP_HALF&&p.v>1.03;
 if(bf!==null){
  // Only enter from the bottom of the stairs, then through the open cabin door.
  if(cabin(b.u,b.v)&&!cabin(a.u,a.v)&&!door(a))return null;
  if(entrance(b.u,b.v)&&cabin(a.u,a.v)&&!door(b)&&!cabin(b.u,b.v))return null;
  if((inFlight||entrance(b.u,b.v)&&b.v>STEP_END-.80)&&Math.abs(bf-y)<.6)return Math.max(0,bf-g);
  return hull(b.u,b.v)?null:undefined;
 }
 if(inFlight&&af>PAD.y+.18)return null;
 if(hull(b.u,b.v))return null; // fuselage, cockpit and closed side
 return undefined;
}
function cleared(x,z,radius=0){return distance(x,z)<CLEAR+radius}
function ensure(w){if(!w.evac||w.evac.x!==PAD.x||w.evac.y!==PAD.y||w.evac.z!==PAD.z)w.evac={...PAD};if(!Number.isFinite(w.evacArrival))w.evacArrival=['evac','won'].includes(w.phase)?ARRIVAL:0}
function ready(w){return w.phase==='evac'&&w.evacArrival>=ARRIVAL}
function start(w){w.evac={...PAD};w.evacArrival=0;w.evacTime=BOARD}
function advance(w,dt){const before=w.evacArrival||0;w.evacArrival=Math.min(ARRIVAL,before+dt);w.evacTime=Math.max(0,w.evacTime-Math.max(0,dt-Math.max(0,ARRIVAL-before)));return before<ARRIVAL&&w.evacArrival>=ARRIVAL}
function pose(time){if(time>=ARRIVAL)return {...PAD,yaw:2.35,pitch:0,roll:0,landed:true,rotor:ARRIVAL*37};const a=clamp(time,0,ARRIVAL),approach=smooth(a/11),descent=smooth((a-11)/(ARRIVAL-11)),fade=1-smooth((a-20)/4),hover=a>10?fade:0;
 return {x:PAD.x-360*(1-approach)+Math.sin(a*1.8)*.58*hover,y:PAD.y+74+48*(1-approach)-74*descent+.26*Math.sin(a*2.1)*hover,z:PAD.z-310*(1-approach)+Math.cos(a*1.6)*.48*hover,
 yaw:2.35,pitch:(Math.sin(a*2.0)*.048*hover)+.075*sin01(approach),roll:Math.cos(a*1.7)*.055*hover,landed:a>=ARRIVAL,rotor: a*37};
}
function sin01(x){return Math.sin(Math.PI*x)}
root.TaigaRescue={PAD,WATCH_SPAWN,CABIN_Y,YAW,STEP_X,STEP_HALF,STEP_END,STEP_TOP,local,world,cabin,entrance,stairY,flightFloor,inCabin,crouch,flightValid,resolveCabin,HALF,STAIR_WIDTH,PATH,FLIGHTS,route,heightAt,deck,stairs,stairHeight,surface,validLevel,onDeck,resolve,ARRIVAL,BOARD,FLAT,SHOULDER,CLEAR,distance,grade,cleared,ensure,ready,start,advance,pose};if(typeof module!=='undefined')module.exports=root.TaigaRescue;
})(typeof window!=='undefined'?window:globalThis);
