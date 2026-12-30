// Shared artist-built tree silhouettes, used in the forest and 3D gallery.
// All tree geometry is faceted and vertex-colored. The forest instances these meshes.
(function(root){
function create(T){
 const C=(n)=>new T.Color(n),V=(x,y,z)=>new T.Vector3(x,y,z),cache={};
 const config={pine:{height:28,width:8,radius:.65},redwood:{height:48,width:16,radius:2.5},banyan:{height:13,width:22,radius:2}};
 const seedRand=(s)=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 function build(type,variant=0,low=false){
  const r=seedRand(441+variant*941+['pine','redwood','banyan'].indexOf(type)*771),positions=[],colors=[];
  const bark=type==='redwood'?0x684334:type==='banyan'?0x545045:0x53483d,leaf=type==='banyan'?0x3b4d3c:0x30483e,snow=0xa4b9c3;
  function tri(a,b,c,col,shade=1){const cc=C(col).multiplyScalar(shade);for(const p of [a,b,c]){positions.push(p.x,p.y,p.z);colors.push(cc.r,cc.g,cc.b)}}
  function tube(points,radii,n,col=bark,texture=true){
   const rings=[];let offset=r()*Math.PI*2;let ridges=Array.from({length:n},()=>.78+r()*.4);
   for(let j=0;j<points.length;j++){const p=V(...points[j]),t=V(...points[Math.min(j+1,points.length-1)]).sub(V(...points[Math.max(0,j-1)])).normalize();let u=V(0,0,1).cross(t);if(u.lengthSq()<.01)u=V(1,0,0).cross(t);u.normalize();const v=t.clone().cross(u).normalize();let ring=[];
    for(let i=0;i<n;i++){const a=offset+i*2*Math.PI/n,rad=radii[j]*ridges[i];ring.push(p.clone().addScaledVector(u,Math.cos(a)*rad).addScaledVector(v,Math.sin(a)*rad))}rings.push(ring);
   }
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let k=(i+1)%n,a=rings[j][i],b=rings[j][k],c=rings[j+1][k],d=rings[j+1][i],shade=texture?.72+ridges[i]*.27+r()*.18:1;tri(a,b,c,col,shade);tri(a,c,d,col,shade*.93)}
   let last=rings.at(-1),p=V(...points.at(-1));for(let i=0;i<n;i++)tri(last[i],last[(i+1)%n],p,col,.88);
  }
  function canopy(x,y,z,wx,hy,wz,rot=0,snowy=.35){
   // irregular multi-faceted canopy, with snow only on upward-facing facets.
   wx*=1.16;wz*=1.16;hy*=1.32;
   const n=low?5:7,ring=[],top=V(x+wx*.13,y+hy*.9,z-wz*.07),bottom=V(x-wx*.1,y-hy*.55,z+wz*.08),mid=[];
   for(let i=0;i<n;i++){let a=rot+i*Math.PI*2/n,k=.78+r()*.32;ring.push(V(x+Math.cos(a)*wx*k,y+hy*(r()-.48)*.24,z+Math.sin(a)*wz*k));mid.push(V(x+Math.cos(a+.19)*wx*.55,y+hy*(.32+r()*.18),z+Math.sin(a+.19)*wz*.55))}
   for(let i=0;i<n;i++){let k=(i+1)%n;let c=r()<snowy?snow:leaf;tri(top,mid[k],mid[i],c,.77+r()*.30);c=r()<snowy*.45?snow:leaf;tri(mid[i],mid[k],ring[k],c,.76+r()*.26);tri(mid[i],ring[k],ring[i],leaf,.74+r()*.29);tri(ring[i],ring[k],bottom,leaf,.60+r()*.26)}
  }
  function roots(count,rad,reach,height=.9){if(low)count=Math.ceil(count*.55);for(let j=0;j<count;j++){let a=(j+r()*.65)*Math.PI*2/count,dx=Math.cos(a),dz=Math.sin(a),len=reach*(.64+r()*.36);tube([[dx*rad*.62,height,dz*rad*.62],[dx*rad*1.05,height*.43,dz*rad*1.05],[dx*len*.65,.14,dz*len*.65],[dx*len,-.36,dz*len]],[rad*.35,rad*.33,rad*.19,.035],5,bark);}}
  if(type==='pine'){
   tube([[0,-.3,0],[.08,1.4,.12],[-.35,8,.08],[.16,15,-.13],[-.35,22,.05],[.28,28,0]],[.90,.65,.54,.38,.23,.018],9);
   roots(6,.65,2.7,.9);
   for(let j=0;j<6;j++){let y=9+j*3.15,w=3.9*(1-j*.12),a=j*2.4+variant*.6;
    for(let k=0;k<(low?2:3);k++){let b=a+k*2.09,dx=Math.cos(b),dz=Math.sin(b);let len=w*(.8+r()*.22);
     if(!low)tube([[0,y,0],[dx*len*.54,y-.36,dz*len*.54],[dx*len,y-.65,dz*len]],[.17*(1-j*.11),.11,.022],5);
     canopy(dx*len*.5,y+.30,dz*len*.5,len*.63,1.55-j*.11,len*.54,b,.26);if(!low)canopy(dx*len*.80,y-.18,dz*len*.80,len*.33,1.12,len*.31,b+.3,.20);
    }
   }
   canopy(.12,26.2,0,1.33,1.65,1.30,.8,.35);
   for(let j=0;j<(low?0:3);j++){let a=j*2.13+1;let x=Math.cos(a),z=Math.sin(a);tube([[0,5+j*1.8,0],[x*.8,5.05+j*1.8,z*.8],[x*1.7,5.45+j*1.8,z*1.7]],[.19,.11,.025],5)}
  }else if(type==='redwood'){
   tube([[0,-.45,0],[0,1.5,0],[.14,6,.08],[-.21,16,0],[.1,27,-.15],[-.22,37,.1],[.20,44,0],[.1,48,0]],[3.4,2.5,2.05,1.64,1.12,.66,.32,.018],13);
   roots(9,2.5,6.2,2.3);
   for(let i=0;i<(low?0:9);i++){let a=i*Math.PI*2/9,dx=Math.cos(a),dz=Math.sin(a);tube([[dx*2.5,.1,dz*2.5],[dx*2.36,5,dz*2.36],[dx*1.97,12,dz*1.97],[dx*1.61,19,dz*1.61]],[.28,.23,.13,.025],4,0x794b34);}
   for(let j=0;j<7;j++){let y=23+j*3.65,w=7.8*(1-j*.115),a=j*2.5+variant*.8;
    for(let k=0;k<(low?2:4);k++){let b=a+k*Math.PI/2,dx=Math.cos(b),dz=Math.sin(b),l=w*(.8+r()*.2);
     if(!low)tube([[0,y,0],[dx*l*.6,y-.25,dz*l*.6],[dx*l,y-.4,dz*l]],[.38-j*.034,.18-j*.018,.04],5);
     canopy(dx*l*.58,y+.55,dz*l*.58,l*.59,2.6-j*.17,l*.47,b,.27);if(!low)canopy(dx*l*.88,y-.10,dz*l*.88,l*.34,1.8,l*.36,b+.5,.22);
    }
   }
   canopy(0,46.15,0,1.85,1.82,1.85,0,.35);
  }else{
   tube([[0,-.3,0],[.13,1.2,.14],[-.22,3.5,.1],[.15,6,.15],[.1,8.1,0]],[2.4,2,.91,.72,.16],11);
   roots(10,2,5.1,1.65);
   for(let j=0;j<7;j++){let a=j*2*Math.PI/7+variant*.42,dx=Math.cos(a),dz=Math.sin(a),w=8.2+r()*1.65,y=6.3+r()*1.7;
    tube([[dx*.65,1.2,dz*.65],[dx*.7,3.6,dz*.65],[dx*2.7,6.4,dz*2.7],[dx*w*.64,y,dz*w*.64],[dx*w,y+.55,dz*w]],[.67,.55,.46,.32,.045],7);
    canopy(dx*w*.80,y+2.6,dz*w*.80,3.1,2.5,3.1,a,.19);
    canopy(dx*w*.48,y+3.15,dz*w*.48,3.5,2.6,3.3,a+.5,.18);if(!low)canopy(dx*w*.69,y+2.85,dz*w*.69,2.55,2.1,2.9,a+.85,.18);
    for(let k=0;k<(low?1:3);k++){let f=.52+k*.21,xx=dx*w*f+.2*Math.sin(a+k),zz=dz*w*f+.25*Math.cos(a+k),rad=.14+r()*.10,endx=xx+.45*(r()-.5),endz=zz+.5*(r()-.5);tube([[xx,y+.40,zz],[xx+.28,4.5,zz-.1],[endx,1.0,endz],[endx+.16,-.26,endz-.12]],[rad*.64,rad,rad*.72,rad*1.5],5);if(k===2)tube([[endx,1,endz],[endx+.75,.12,endz+.28],[endx+1.3,-.2,endz+.57]],[rad*.9,rad*.67,.018],4);}
   }
   canopy(0,10.3,0,4.4,2.7,4.6,.3,.22);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
 }
 const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
 return {config,geometry(type,variant=0,low=false){let k=type+variant+(low?'-low':'');return cache[k]??=build(type,variant,low)},model(type,variant=0){let g=new T.Mesh(this.geometry(type,variant),material);g.castShadow=true;g.receiveShadow=true;return g},material};
}
root.TaigaTrees={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);
