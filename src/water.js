// Dark river surface: one opaque ribbon per reach with drifting foam streaks along the current.
const waterCanvas=document.createElement('canvas');waterCanvas.width=128;waterCanvas.height=256;
{const g=waterCanvas.getContext('2d');g.fillStyle='#56666f';g.fillRect(0,0,128,256);
 for(let i=0;i<230;i++){const v=rnd(),px=rnd()*128,py=rnd()*256,l=8+rnd()*46;g.fillStyle=v<.5?'rgba(22,32,40,.42)':v<.9?'rgba(116,138,150,.30)':'rgba(214,226,232,.55)';for(const oy of [0,-256])g.fillRect(px,py+oy,1+rnd()*2,l)}}
const waterMap=new T.CanvasTexture(waterCanvas);waterMap.wrapS=waterMap.wrapT=T.RepeatWrapping;waterMap.colorSpace=T.SRGBColorSpace;
const waterMaterial=new T.MeshStandardMaterial({map:waterMap,color:0x9fb4c0,roughness:.32,metalness:.1,side:T.DoubleSide}),waterChunks=[];
for(const r of TaigaRiver.rivers){
 const L=r.line,down=L[0][2]>L.at(-1)[2]?-1:1,half=r.width+3.2;let along=0;const rows=[];
 for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(i)along+=hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
  rows.push([-1,-.33,.33,1].map(k=>[L[i][0]+nx*half*k,L[i][2],L[i][1]+nz*half*k,k*half/9,down*along/16]))}
 for(let s=0;s<rows.length-1;s+=10){const part=rows.slice(s,s+11),pos=[],uv=[],idx=[];
  part.forEach((row,j)=>{for(const p of row){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}if(j)for(let k=0;k<3;k++){const c=j*4+k;idx.push(c-4,c,c-3,c-3,c,c+1)}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const m=new T.Mesh(g,waterMaterial);m.receiveShadow=true;waterChunks.push(m);S.add(m)}
}
// Boulders and ice shelves break up the shoreline.
for(const r of TaigaRiver.rivers)for(const [i,p] of r.line.entries()){if(!i)continue;const q=r.line[i-1],l=hypot(p[0]-q[0],p[1]-q[1])||1,nx=-(p[1]-q[1])/l,nz=(p[0]-q[0])/l;
 for(const s of [-1,1])for(let k=0;k<3;k++){const t=rnd(),off=r.width-.6+rnd()*3.4,x=q[0]+(p[0]-q[0])*t+nx*off*s,z=q[1]+(p[1]-q[1])*t+nz*off*s,w=.35+rnd()*rnd()*1.35,sm=TaigaRiver.sample(x,z);
  if(!sm||sm.edge<-1||TaigaCabins.near(x,z,-4).length)continue;const y=h(x,z);
  if(k===2){add('box',0xb9ccd6,x-nx*s*1.1,sm.y+.03,z-nz*s*1.1,1.1+w,.09,.8+w*.7,0,rnd()*3);continue}
  add('stone',i%2?0x565d61:0x464e53,x,y+.15*w,z,w,w*.8,w*.9,.25);if(rnd()>.4)add('stone',0xc2d2dc,x,y+w*.55,z,w*.8,w*.42,w*.78,.2)}}
