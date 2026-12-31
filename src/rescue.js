// Shared SAR-07 rules and deterministic flight pose. Metres and seconds, host-authoritative.
(function(root){
const PAD=Object.freeze({x:-45.7,y:11.9,z:-48.7}),ARRIVAL=24,BOARD=120,FLAT=18,SHOULDER=42,CLEAR=30;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const distance=(x,z)=>Math.hypot(x-PAD.x,z-PAD.z);
function grade(x,z,y){const w=1-smooth((distance(x,z)-FLAT)/(SHOULDER-FLAT));return y*(1-w)+PAD.y*w}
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
root.TaigaRescue={PAD,ARRIVAL,BOARD,FLAT,SHOULDER,CLEAR,distance,grade,cleared,ensure,ready,start,advance,pose};if(typeof module!=='undefined')module.exports=root.TaigaRescue;
})(typeof window!=='undefined'?window:globalThis);
