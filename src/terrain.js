// Faceted snow/earth mosaic. Colour each triangle, rather than stretching a flat texture.
const terrainChunks=[],earthColors=[0x66513e,0x79604a,0x584635,0x8a6d51],snowColors=[0xb7c7d2,0xd0d9db,0x9cabb6,0xc1cdd6];
function groundHash(a,b){let n=Math.imul(Math.floor(a*13),374761393)+Math.imul(Math.floor(b*13),668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function groundSnow(x,z){let fields=.50+.21*sin(x*.047+z*.021)+.15*cos(z*.067-x*.019)+.13*sin((x+z)*.15)+.075*cos(x*.33-z*.28);let trail=exp(-(path(x,z)**2)/16);return fields-.38*trail;}
for(let tx=-1600;tx<1600;tx+=100)for(let tz=-1600;tz<1600;tz+=100){
 const indexed=new T.PlaneGeometry(100,100,24,24).rotateX(-Math.PI/2),p=indexed.attributes.position;
 for(let j=0;j<p.count;j++)p.setY(j,h(tx+50+p.getX(j),tz+50+p.getZ(j)));
 const g=indexed.toNonIndexed(),v=g.attributes.position,colors=new Float32Array(v.count*3);
 indexed.dispose();
 for(let j=0;j<v.count;j+=3){
  let x=tx+50+(v.getX(j)+v.getX(j+1)+v.getX(j+2))/3,z=tz+50+(v.getZ(j)+v.getZ(j+1)+v.getZ(j+2))/3;
  const q=groundHash(x,z),snow=groundSnow(x,z)+(q-.5)*.10>.48,choices=snow?snowColors:earthColors,c=new T.Color(choices[Math.floor(q*choices.length)%choices.length]);
  c.multiplyScalar(.91+.15*groundHash(z+17,x-24));
  for(let k=0;k<3;k++){const i=(j+k)*3;colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b}
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,terrainMaterial);mesh.position.set(tx+50,0,tz+50);mesh.receiveShadow=true;terrainChunks.push(mesh);S.add(mesh);
}
