const terrainChunks=[];
for(let tx=-1600;tx<1600;tx+=100)for(let tz=-1600;tz<1600;tz+=100){
 const g=new T.PlaneGeometry(100,100,25,25).rotateX(-Math.PI/2),p=g.attributes.position,colors=[];
 for(let j=0;j<p.count;j++){
  let x=tx+50+p.getX(j),z=tz+50+p.getZ(j);p.setY(j,h(x,z));
  let trail=exp(-(path(x,z)**2)/8),pattern=.92+.045*sin(x*.17)*cos(z*.19)+.035*sin((x+z)*.39);
  let c=new T.Color(0xb8c9dc).lerp(new T.Color(0x758da0),trail*.65).multiplyScalar(pattern);
  colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,terrainMaterial);mesh.position.set(tx+50,0,tz+50);mesh.receiveShadow=true;terrainChunks.push(mesh);S.add(mesh);
}
