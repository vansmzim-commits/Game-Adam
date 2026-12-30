// Two continuous, periodic snow ridges. Horizontal slope vanishes at the crest.
const horizons=[]
for(let layer=0;layer<2;layer++){
 const geometry=new T.BufferGeometry(),xyz=[],rgb=[],idx=[],sectors=640,rings=60
 for(let i=0;i<=sectors;i++){
  const a=i*2*Math.PI/sectors,q=a+.68*layer
  const tall=layer?122:187
  const elevation=tall+27*sin(4*q+.45)+19*cos(7*q)+10*sin(10*q-1)+4*cos(15*q+.5)
  for(let j=0;j<=rings;j++){
   let v=j/rings,off=(v-.6)*Math.PI,base=layer?552:874,
   r=base+off*104+18*cos(5*q)+12*sin(8*q)
   let y=-62+(elevation+62)*exp(-off*off*1.3)+sin(off*2)**2*(7*sin(a*18+v*6)+4*cos(a*27-v*8))
   xyz.push(r*sin(a),y,r*cos(a))
   const col=new T.Color(layer?0x8198b4:0xa5b7ce).lerp(new T.Color(0xf2f6ff),T.MathUtils.smoothstep(y/elevation,.33,1))
   rgb.push(col.r,col.g,col.b)
   if(j&&i){let b=i*(rings+1)+j;idx.push(b-rings-2,b-1,b,b-rings-2,b,b-rings-1)}
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geometry.setIndex(idx);geometry.computeVertexNormals()
 let mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,fog:false}))
 horizons.push(mesh);S.add(mesh)
}
