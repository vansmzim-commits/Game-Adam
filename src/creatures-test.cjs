const assert=require('node:assert/strict'),T=require('../three.js'),factory=require('./creatures.js').create(T);
for(let i=0;i<2;i++){const m=factory.models[i]();for(let t=0;t<6;t+=.1)m.animate(t,2,'hunt');let b=new T.Box3().setFromObject(m.g);let n=0;m.g.traverse(o=>{if(o.isMesh)n++});assert.equal(factory.models.length,2);assert(n>20);assert(b.max.y>(i===0?2.0:1.7));assert(Number.isFinite(b.max.x));console.log(i,'meshes',n,'height',b.max.y.toFixed(2));}


const m=factory.wendigo();let b=new T.Box3().setFromObject(m.g);assert(Math.abs(b.max.y-b.min.y-3.4)<.02);for(let mode of ['patrol','stalk','call','hunt','flee'])for(let t=0;t<5;t+=.13){m.animate(t,mode==='call'?0:8,mode,.2);b=new T.Box3().setFromObject(m.g);assert(Number.isFinite(b.min.y)&&b.min.y>-.3);assert(b.max.y<4);}console.log('PASS Wendigo scale and articulated poses');
