const assert=require('node:assert/strict'),T=require('../three.js'),factory=require('./creatures.js').create(T);
for(let i=0;i<3;i++){const m=factory.models[i]();for(let t=0;t<6;t+=.1)m.animate(t,2,'hunt');let b=new T.Box3().setFromObject(m.g);let n=0;m.g.traverse(o=>{if(o.isMesh)n++});assert.equal(factory.models.length,3);assert(n>20);assert(b.max.y>(i===0?2.0:i===1?1.7:1.2));assert(Number.isFinite(b.max.x));console.log(i,'meshes',n,'height',b.max.y.toFixed(2));}


const m=factory.wendigo();let b=new T.Box3().setFromObject(m.g);assert(Math.abs(b.max.y-b.min.y-3.4)<.02);for(let mode of ['patrol','stalk','call','hunt','flee'])for(let t=0;t<5;t+=.13){m.animate(t,mode==='call'?0:8,mode,.2);b=new T.Box3().setFromObject(m.g);assert(Number.isFinite(b.min.y)&&b.min.y>-.3);assert(b.max.y<4);}console.log('PASS Wendigo scale and articulated poses');


const cy=factory.cyborg(),cb=new T.Box3().setFromObject(cy.g);assert(Math.abs(cb.max.y-cb.min.y-1.4)<.01);assert(Math.abs(cb.min.y)<.01);
for(const mode of ['neutral','friendly','hostile'])for(let t=0;t<4;t+=.2){cy.animate(t,0,mode);const b=new T.Box3().setFromObject(cy.g);assert(Number.isFinite(b.max.y)&&b.min.y>-.05&&b.max.y<1.6)}
console.log('PASS SCP-191 scale, grounded stance and three relationship poses');

const dress=cy.g.getObjectByName('SCP-191 weathered dress');assert(dress&&dress.geometry.groups.length>100);assert.equal(dress.material.length,3);assert(dress.material.every(m=>m.transparent===false));assert(dress.geometry.groups.some(g=>g.materialIndex===2));console.log('PASS SCP-191 opaque faceted dress with dirt variation');

const anomaly=factory.anomaly();for(let t=0;t<4;t+=.25){anomaly.animate(t,4,'stalk',1);const b=new T.Box3().setFromObject(anomaly.g);assert(Number.isFinite(b.max.y)&&b.max.y<2.3&&b.min.y>-.2)}
console.log('PASS DayBreak anomaly rig');

const guard=factory.guardian();for(const [speed,mode] of [[0,'stalk'],[4.4,'stalk'],[8.4,'hunt'],[10.4,'flee']])for(let t=0;t<4;t+=.17){guard.animate(t,speed,mode,.3);const b=new T.Box3().setFromObject(guard.g);assert(Number.isFinite(b.max.y)&&b.max.y>1.6&&b.max.y<2.9&&b.min.y>-.35,mode+' '+b.min.y+' '+b.max.y)}
console.log('PASS Guardian of the blue forest rig');

// The bespoke MalO is a solid, articulated 2.4 m canine, not reused shadow geometry.
const ml=factory.malo(),shadow=factory.followingShadow();
const mb=new T.Box3().setFromObject(ml.g);assert(Math.abs(mb.max.y-mb.min.y-2.4)<.02);assert(Math.abs(mb.min.y)<.01);
let meshCount=0,tri=0,furCount=0,eyes=0;
ml.g.traverse(o=>{if(!o.isMesh)return;meshCount++;assert(!o.material.transparent&&o.material.opacity===1);tri+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;if(o.name==='MalO layered fur'){furCount++;assert(o.geometry.attributes.color)}if(o.name==='MalO moon-white eye'){eyes++;assert(o.material.emissiveIntensity>0)}});
assert(meshCount<200&&tri<15000&&furCount>=12&&eyes===2);
assert(ml.g.getObjectByName('MalO ivory canine skull'));assert(ml.g.getObjectByName('MalO pointed fur ear'));
let translucent=false;shadow.g.traverse(o=>{if(o.isMesh&&o.material.transparent)translucent=true});assert(translucent);
const hip=ml.g.getObjectByName('MalO hip 1'),arm=ml.g.getObjectByName('MalO shoulder 1'),jaw=ml.g.getObjectByName('MalO skull jaw');
let hipRange=[],armRange=[],jawRange=[];
for(const mode of ['patrol','investigate','flank','hunt','friendly'])for(const speed of [0,4.5,8.2])for(let t=0;t<3;t+=.19){
 const attack=mode==='friendly'||mode==='hunt'?.65:0;ml.animate(t,speed,mode,attack);
 const b=new T.Box3().setFromObject(ml.g);
 assert(Number.isFinite(b.max.y)&&b.min.y>-.12&&b.max.y<2.7&&b.max.y>1.7,mode+' '+speed+' '+b.min.y+' '+b.max.y);
 hipRange.push(hip.rotation.x);armRange.push(arm.rotation.x);jawRange.push(jaw.rotation.x);
}
assert(Math.max(...hipRange)-Math.min(...hipRange)>1);assert(Math.max(...armRange)-Math.min(...armRange)>1);assert(Math.max(...jawRange)-Math.min(...jawRange)>.15);
console.log('PASS MalO: opaque canine skull, eyes, colored fur, 2.4 m, grounded patrol/flank/hunt/friendly and attack; meshes',meshCount,'triangles',tri);
