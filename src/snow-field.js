// Pure precipitation simulation. World-space movement in a small camera-relative volume;
// independent random coordinates avoid the diagonal bands caused by a linear index hash.
;(function(root){
 const WIDTH=40,HEIGHT=36,DEPTH=40;
 const wrap=(v,span)=>v>=-span/2&&v<span/2?v:((v+span/2)%span+span)%span-span/2;
 function create(count=4500,seed=Date.now()>>>0){
  let state=seed>>>0;
  const random=()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  const coord=span=>(random()-.5)*span;
  const positions=new Float32Array(count*3),speeds=new Float32Array(count),drift=new Float32Array(count);
  let cx=0,cy=0,cz=0;
  function fill(){for(let n=0,i=0;n<count;n++,i+=3){
   positions[i]=coord(WIDTH);positions[i+1]=coord(HEIGHT);positions[i+2]=coord(DEPTH);
   speeds[n]=.68+random()*.66;drift[n]=.75+random()*.5;
  }}
  fill();
  function recenter(x,y,z){
   const dx=x-cx,dy=y-cy,dz=z-cz;cx=x;cy=y;cz=z;
   if(!dx&&!dy&&!dz)return false;
   if(Math.abs(dx)>=WIDTH||Math.abs(dy)>=HEIGHT||Math.abs(dz)>=DEPTH){fill();return true;}
   // Keep flakes stationary in world space as the player walks, runs, or jumps.
   // Only recycle a flake once it passes the edge of the local precipitation volume.
   for(let i=0;i<positions.length;i+=3){
    positions[i]=wrap(positions[i]-dx,WIDTH);positions[i+1]=wrap(positions[i+1]-dy,HEIGHT);positions[i+2]=wrap(positions[i+2]-dz,DEPTH);
   }
   return true;
  }
  function advance(dt,storm=false,time=0){
   if(!(dt>0))return false;
   const fall=storm?5.7:2.2,wind=storm?6.5:1.2+Math.sin(time*.29)*.45,cross=storm?2.4:.38;
   for(let n=0,i=0;n<count;n++,i+=3){
    const nextY=positions[i+1]-dt*fall*speeds[n];
    if(nextY< -HEIGHT/2){
     // Fresh snow enters at a new random horizontal location, not on the same path.
     positions[i]=coord(WIDTH);positions[i+2]=coord(DEPTH);positions[i+1]=wrap(nextY,HEIGHT);
     speeds[n]=.68+random()*.66;drift[n]=.75+random()*.5;
    }else{
     positions[i]=wrap(positions[i]+dt*wind*drift[n],WIDTH);
     positions[i+1]=nextY;
     positions[i+2]=wrap(positions[i+2]+dt*cross*drift[n],DEPTH);
    }
   }
   return true;
  }
  return {positions,recenter,advance};
 }
 const api={create,WIDTH,HEIGHT,DEPTH};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TaigaSnowField=api;
})(typeof globalThis!=='undefined'?globalThis:this);
