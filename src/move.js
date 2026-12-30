let air=0,fly=null,stamina=100,tired=false,running=false,askJump=false
function move(dt,u,v,shift,scale=1,boost=1){
 let len=Math.hypot(u,v),run=!!(len&&shift&&!tired)
 if(askJump&&!fly){let q=Math.max(.001,len);fly={u:u/q,v:v/q,angle:yaw,run,t:0,d:len?(run?3:2):0}}
 askJump=false
 let a=yaw,s=dt*(run?5*2.2*boost:5)*scale/Math.max(1,len)
 if(fly){let j=fly,f=Math.min(dt,.48-j.t);j.t+=f;a=j.angle;u=j.u;v=j.v;run=j.run;s=j.d*f/.48;air=4*1.15*j.t*(.48-j.t)/(.48*.48);if(j.t>=.48-1e-9){fly=null;air=0}}
 running=run;stamina=Math.min(100,Math.max(0,stamina+dt*(run?-10:14)))
 if(stamina<.00001)tired=true;else if(stamina>=99.999)tired=false
 return [s*(u*Math.cos(a)+v*Math.sin(a)),s*(v*Math.cos(a)-u*Math.sin(a))]
}

