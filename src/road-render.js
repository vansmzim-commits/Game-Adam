// Road surface follows the actual 24x24 terrain triangles, not a floating flat sheet.
function roadGround(x,z){
 const step=100/24,ix=Math.floor((x+1600)/step),iz=Math.floor((z+1600)/step),ax=-1600+ix*step,az=-1600+iz*step,u=(x-ax)/step,v=(z-az)/step;
 const a=h(ax,az),b=h(ax,az+step),d=h(ax+step,az),c=h(ax+step,az+step);
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
}
function roadTexture(high){
 const cv=document.createElement('canvas');cv.width=512;cv.height=1024;const g=cv.getContext('2d');let state=high?678:413;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 g.fillStyle='#494b50';g.fillRect(0,0,512,1024);
 for(let i=0;i<5200;i++){let v=37+Math.floor(rand()*94);g.fillStyle='rgba('+v+','+(v+1)+','+(v+4)+',.32)';g.fillRect(rand()*512,rand()*1024,2+rand()*12,2+rand()*15)}
 // Broken asphalt has non-uniform connected fissures, with light fractured lips.
 for(let i=0;i<41;i++){let x=rand()*512,y=rand()*1024;g.beginPath();g.moveTo(x,y);
  for(let j=0;j<3+Math.floor(rand()*5);j++){x+=(rand()-.5)*115;y+=(rand()-.5)*165;g.lineTo(x,y)}
  g.strokeStyle='#747476';g.lineWidth=4.5;g.stroke();g.strokeStyle='#21252a';g.lineWidth=2+rand()*2;g.stroke()}
 // Snow and exposed soil invade the broken edges, leaving the centre walkable.
 for(const side of [0,1])for(let i=0;i<50;i++){let y=rand()*1024,x=side?512:0,w=8+rand()*65,depth=10+rand()*80;g.beginPath();g.moveTo(x,y-depth);g.lineTo(x+(side?-1:1)*w,y-depth*.42);g.lineTo(x+(side?-1:1)*w*.64,y+depth*.6);g.lineTo(x,y+depth);g.closePath();g.fillStyle=rand()<.59?'#9daeb9':'#635549';g.fill()}
 if(high){for(let y=40;y<1024;y+=256){g.fillStyle='#9c9a87';g.fillRect(252,y,8,110);for(let i=0;i<28;i++){g.fillStyle='#494b50';g.fillRect(251+rand()*9,y+rand()*110,2+rand()*4,2+rand()*9)}}}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function roadSurface(){
 const materials={highroad:new T.MeshStandardMaterial({map:roadTexture(true),roughness:1,side:T.DoubleSide}),oar:new T.MeshStandardMaterial({map:roadTexture(false),roughness:1,side:T.DoubleSide})};
 for(const r of TaigaRoads.roads){
  const rows=r.line.map(([x,z,s],i)=>{const p=TaigaRoads.at(r,s),w=r.width*(1+.035*sin(s*.16)+.025*cos(s*.43));return [-1,-.5,0,.5,1].map(u=>{const X=x+p.nx*w*u,Z=z+p.nz*w*u;return [X,roadGround(X,Z)+.18,Z,(u+1)/2,s/20]})});
  for(let k=0;k<rows.length-1;k+=36){const row=rows.slice(k,k+37),pos=[],uv=[],idx=[],cx=row[0][2][0],cz=row[0][2][2];
   row.forEach((a,j)=>{a.forEach(p=>{pos.push(p[0]-cx,p[1],p[2]-cz);uv.push(p[3],p[4])});if(j&&TaigaRoads.open(r,a[2][0],a[2][2],TaigaRiver)&&TaigaRoads.open(r,row[j-1][2][0],row[j-1][2][2],TaigaRiver))for(let i=0;i<4;i++){let n=j*5+i;idx.push(n-5,n,n-4,n-4,n,n+1)}});
   if(!idx.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
   const m=new T.Mesh(g,materials[r.id==='highroad'?'highroad':'oar']);m.position.set(cx,0,cz);m.receiveShadow=true;terrainChunks.push(m);S.add(m)
  }
 }
}
roadSurface();
