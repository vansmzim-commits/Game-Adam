const assert=require('node:assert/strict'),T=require('../three.js'),f=require('./props.js').create(T);
for(const type of f.types){let g=f.model(type),count=0;g.traverse(o=>{if(o.isMesh)count++});let size=new T.Box3().setFromObject(g).getSize(new T.Vector3());assert(count>=4,type);assert(size.x>0&&size.y>0&&size.z>0,type);assert.notEqual(g,f.model(type));console.log(type,count,'meshes')}
// The camera looks along -Z, so the lens of a held torch must sit on the -Z side.
for(const type of ['flashlight','uv']){const a=f.model(type).children[0];a.updateMatrixWorld(true);assert(new T.Vector3(0,1,0).transformDirection(a.matrixWorld).z<-.99,type+' lens must face away from the player')}
