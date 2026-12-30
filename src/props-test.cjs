const assert=require('node:assert/strict'),T=require('../three.js'),f=require('./props.js').create(T);
for(const type of f.types){let g=f.model(type),count=0;g.traverse(o=>{if(o.isMesh)count++});let size=new T.Box3().setFromObject(g).getSize(new T.Vector3());assert(count>=4,type);assert(size.x>0&&size.y>0&&size.z>0,type);assert.notEqual(g,f.model(type));console.log(type,count,'meshes')}
