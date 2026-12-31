// Project Nocturnal #6: world layout, collision and low-poly mine art.
(function(root){
const X=290,Z=345,slots=[1,2,3,4,5], type=n=>'chip'+n;
const title='Project Nocturnal #6', documentText='One generator in the middle, Model GFR1132. Contains Five Slots of avaiable HardDisk, Known Obtaining location = 1. Armory Cabin | 2. Supply Cabin | 3. Uncanny Old Forest Sheriff. | 4. UNKNOWN??? | 5. UNKNOWN???.';
const pos=(x,z)=>({x:X+x,z:Z+z});
const machine=pos(15,-19),paper=pos(18.3,-17.8),skull=pos(-2.6,-26);
const boxes=[[-4.8,-17,.8,34],[4.8,-7,.8,14],[4.8,-28,.8,12],[-.1,-34,9.6,.6],[15,-27,20,.7],[25,-18,.7,18],[15,-10,20,.7],[15,-19,5.8,2.6],[8,-24,2,2],[22,-23,2.7,2.2],[22,-13,2.6,2.4],[9,-13,2.5,2],[-2.9,3,1.6,2.2],[2.7,-7,1.6,2.2],[18.25,-17.8,.8,.7],[7,-24,1,2.5],[7,-21,1,2.5],[7,-15,1,2.5],[23.9,-24,1,2.5],[23.9,-21,1,2.5],[23.9,-15,1,2.5]];
const inside=(x,z)=>x>=-4.5&&x<=4.5&&z>=-33.6&&z<=0||x>=4.5&&x<=24.6&&z>=-26.6&&z<=-10.4;
function weight(x,z){x-=X;z-=Z;const d=Math.hypot(Math.max(-7-x,0,x-28),Math.max(-37-z,0,z-8));return 1-Math.min(1,d/17);}
function grade(x,z,y,floor){let w=weight(x,z);w=w*w*(3-2*w);return y+(floor-y)*w}
function blocked(x,z,r=.3){x-=X;z-=Z;return boxes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r)}
function separated(a,b){const d=Math.hypot(a.x-b.x,a.z-b.z),n=Math.ceil(d/.25);for(let j=1;j<n;j++){let t=j/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,.03))return true}return false}
function near(p,target,r=2.8){return !!p&&!p.blue&&!p.flying&&Math.abs(p.level||0)<1.5&&Math.hypot(p.x-target.x,p.z-target.z)<r}
function create(T,S,floor){
const g=new T.Group();g.position.set(X,floor,Z);S.add(g);const mat=(c,m=0)=>new T.MeshStandardMaterial({color:c,roughness:.88,metalness:m,flatShading:true});
const rock=[0x32383f,0x44484c,0x53565c,0x292d34].map(c=>mat(c)),rust=mat(0x6c4030,.5),iron=mat(0x515658,.6),dark=mat(0x222729,.5),wood=mat(0x6b5035),wood2=mat(0x413120),bone=mat(0xb9ac91),gold=mat(0xbfa15a,.6),screen=new T.MeshBasicMaterial({color:0x769b75}),red=new T.MeshBasicMaterial({color:0x702b22}),green=new T.MeshBasicMaterial({color:0x70eed4});
let seed=12345;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const B=new T.BoxGeometry(1,1,1),D=new T.DodecahedronGeometry(1,0),C=new T.CylinderGeometry(1,1,1,10);
function mesh(geo,m,x,y,z,a=1,b=a,c=a,parent=g){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,c);o.receiveShadow=true;o.castShadow=Math.max(a,b,c)>.8;parent.add(o);return o}
const box=(m,x,y,z,a,b,c,parent=g)=>mesh(B,m,x,y,z,a,b,c,parent);
function rod(m,a,b,r,parent=g){const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v),p=v.add(w).multiplyScalar(.5),o=mesh(C,m,p.x,p.y,p.z,r,d.length(),r,parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
function label(t,x,y,z,w=.6,h=.22,rotation=0,parent=g,bg='#303333',fg='#ddd3b1'){const cv=document.createElement('canvas');cv.width=512;cv.height=160;const ctx=cv.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,160);ctx.font='bold 72px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(t,256,80);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));o.position.set(x,y,z);o.rotation.x=rotation;parent.add(o);return o}
function arch(z,m,r=4){for(let j=0;j<12;j++){let a=j*Math.PI/12,b=(j+1)*Math.PI/12;rod(m,[r*Math.cos(a),3.35+r*Math.sin(a),z],[r*Math.cos(b),3.35+r*Math.sin(b),z],.24)}for(let s of [-1,1])rod(m,[r*s,.05,z],[r*s,3.35,z],.24)}
// Continuous faceted rock shell, clear eight-metre opening. Branch opening faces east.
box(rock[2],0,-.13,-15,9,.24,38);box(rock[2],15,-.13,-18.5,21,.24,17);
for(let z=1;z>=-34;z-=3){for(let j=0;j<12;j++){let a=(j+.5)*Math.PI/12;let o=mesh(D,rock[j%4],4.7*Math.cos(a),3.3+4.7*Math.sin(a),z,1.55,1.48,2.2);o.rotation.set(rnd(),rnd(),rnd())}for(const s of [-1,1])if(s<0||z>-14||z<-22){box(rock[1],s*4.8,1.65,z,1.2,3.6,3.2);mesh(D,rock[(Math.floor(Math.abs(z))+2)%4],s*5.4,1.1,z,1.7,2.1,2)}}
for(const [a,b,w,d] of boxes.slice(3,7))box(rock[1],a,3.1,b,w,6.2,d);
box(rock[0],15,6.15,-18.5,21,.35,17);box(rock[0],0,7.45,-16.5,9,.35,35);
for(let x=5;x<26;x+=3.4)for(let z=-25;z<-10;z+=3.5){const o=mesh(D,rock[Math.floor(rnd()*4)],x,6.7,z,2.9,1.7,2.6);o.rotation.y=rnd()*6.28}
for(let z=0;z>=-33;z-=5.3){arch(z,z===0?rust:iron);for(const s of [-1,1])if(s<0||z>-14||z<-22)box(wood2,s*3.85,1.5,z,.36,3,.45)}
// Heavy flanged entrance band, warning plate, paired bolts.
for(let z of [-.28,.28])arch(z,rust,4.1);for(let j=0;j<=12;j++){const a=j*Math.PI/12;mesh(C,iron,4.11*Math.cos(a),3.35+4.11*Math.sin(a),.57,.11,.13,.11).rotation.x=Math.PI/2}
label('GFR  /  MINE',0,6.65,.66,2.4,.38);
for(let i=0;i<16;i++){let s=i%2?1:-1,x=s*(4.9+rnd()*3),z=rnd()*6;mesh(D,rock[i%4],x,.4+rnd()*.45,z,.45+rnd(),.5+rnd(),.6+rnd())}
// Weathered broken narrow-gauge track and sleepers, with displaced rail pieces.
for(let z=9;z>=-33;z-=.83){if(Math.floor(Math.abs(z)*10)%13===0)continue;let o=box(wood2,0,.07,z,2.35,.14,.23);o.rotation.y=(rnd()-.5)*.15}
for(let s of [-1,1])for(let z=8;z>-33;z-=3.6){if(z>0&&s===1&&z<5)continue;let q=box(rust,s*.61,.16,z,.13,.16,3.45);q.rotation.y=(z>0?(rnd()-.5)*.13:0);box(iron,s*.61,.245,z,.16,.045,3.42)}
rod(rust,[.6,.15,4],[1.26,.25,1.2],.08);
function cart(x,z,tilt=0){const p=new T.Group();p.position.set(x,.32,z);p.rotation.z=tilt;p.rotation.y=tilt*.4;g.add(p);box(dark,0,.12,0,1.25,.22,1.8,p);box(rust,0,.38,0,1.42,.13,1.9,p);for(let s of [-1,1]){box(rust,s*.67,.73,0,.13,.68,1.92,p).rotation.z=s*-.12;box(rust,0,.73,s*.88,1.35,.68,.13,p);for(let a of [-.57,.57]){const w=mesh(C,iron,s*.68,.03,a,.28,.16,.28,p);w.rotation.z=Math.PI/2;mesh(C,dark,s*.78,.03,a,.14,.07,.14,p).rotation.z=Math.PI/2}}}
cart(-2.9,3,.13);cart(2.7,-7,.04);cart(-5.8,5,.8);
function crate(x,z,size=1,y=0){box(wood,x,y+size*.5,z,size,size,size);for(const s of [-1,1]){box(wood2,x+s*size*.42,y+size*.5,z,size*.1,size*1.02,size*1.03);const o=box(wood2,x,y+size*.5,z+s*size*.51,size*.11,size*1.26,.055);o.rotation.z=.7*s}}
function barrel(x,z){mesh(C,rust,x,.64,z,.44,1.28,.44);for(let y of [.13,.58,1.15])mesh(C,dark,x,y,z,.46,.065,.46);mesh(C,iron,x,1.285,z,.43,.035,.43)}
for(const [x,z] of [[8,-24],[22,-23],[22,-13],[9,-13]]){crate(x,z,1.15);crate(x+1,z+.3,.85);if(x===22)crate(x,z,.8,1.15);barrel(x-.8,z-.5)}
for(let x of [7,23.9]){for(let z of [-24,-21,-15]){for(let y of [.25,1.4,2.5])box(wood2,x,y,z,1,.12,2.5);for(let a of [-.48,.48])for(let b of [-1.18,1.18])box(iron,x+a,1.4,z+b,.09,2.8,.09)}}
barrel(5.9,2);barrel(6.6,2);crate(-6,3,1);
function skeleton(x,z,a){const p=new T.Group();p.position.set(x,.14,z);p.rotation.y=a;g.add(p);mesh(D,bone,0,.12,0,.19,.16,.21,p);for(let s of [-1,1])mesh(D,dark,s*.075,.19,.16,.046,.045,.025,p);rod(bone,[0,0,-.17],[0,0,-.65],.045,p);for(let j=0;j<5;j++){let o=mesh(new T.TorusGeometry(.14-j*.012,.025,5,10,Math.PI),bone,0,.05,-.25-j*.075,1,1,.65,p);o.rotation.y=Math.PI/2;o.rotation.z=Math.PI/2}for(let s of [-1,1]){rod(bone,[s*.13,.02,-.27],[s*.32,.03,-.62],.032,p);rod(bone,[s*.1,.01,-.67],[s*.19,.02,-1.15],.043,p);rod(bone,[s*.19,.02,-1.15],[s*.25,.02,-1.54],.032,p)}}
skeleton(-2.6,-25.65,.85);skeleton(2.9,-15.5,2.1);skeleton(-2.8,-31,1.6);
// GFR1132: broad angled control console with five recessed sockets, rear motor and ducts.
const mg=new T.Group();mg.position.set(15,0,-19);g.add(mg);box(dark,0,.18,0,5.75,.36,2.6,mg);box(iron,0,.88,-.1,5.3,1.5,2.1,mg);box(iron,0,1.87,-.64,4.8,1.0,1.0,mg);box(dark,0,2.48,-.65,3.7,.62,.84,mg);
for(let y of [2.3,2.42,2.54,2.66])for(let x of [-.9,.9])box(iron,x,y,-.20,1.65,.07,.08,mg);
const console=new T.Group();console.position.set(.05,1.66,.94);console.rotation.x=-.39;mg.add(console);box(iron,0,0,0,5.25,1.23,.24,console);
let indicators=[];for(let j=0;j<5;j++){let x=-2.05+j*.82;box(rust,x,.12,.14,.71,.86,.11,console);box(dark,x,.12,.205,.57,.70,.035,console);for(let k=0;k<7;k++)box(gold,x-.21+k*.07,-.16,.235,.035,.08,.028,console);label(String(j+1),x,-.49,.17,.37,.18,0,console);const lamp=box(green,x,.43,.25,.33,.045,.036,console);lamp.visible=false;indicators.push(lamp)}
box(dark,2.06,.2,.15,.7,.55,.08,console);for(let j=0;j<4;j++)box(screen,2.05,.33-j*.08,.20,.48-j*.06,.027,.02,console);box(red,2.05,-.32,.17,.2,.18,.08,console);
for(let s of [-1,1]){box(dark,s*1.15,.7,1.01,1.8,.67,.08,mg);for(let j=0;j<5;j++)box(iron,s*1.15,.46+j*.11,1.07,1.73,.055,.07,mg)}
for(let j=0;j<3;j++){let x=-2.65+j*.24;rod(dark,[x,.14,.9],[x,.7,.4],.095,mg);rod(dark,[x,.7,.4],[x,1.5,-.75],.095,mg)}
let motor=mesh(C,rust,-2.25,1.62,-.58,.85,.55,.85,mg);motor.rotation.z=Math.PI/2;label('GFR1132',0,2.05,-.11,1.8,.27,0,mg);
box(wood2,18.25,.75,-17.8,.8,1.5,.7);box(mat(0xd3c7a7),18.25,1.52,-17.8,.45,.025,.58);label('NOCTURNAL #6',18.25,1.54,-17.8,.43,.25,-Math.PI/2,g,'#d3c7a7','#292820');
for(let z of [-3,-12,-23,-31]){box(iron,-1.9,5.9,z,.45,.18,.38);box(screen,-1.9,5.8,z,.33,.06,.27)}
const snow=mat(0xabbcc7);for(let i=0;i<20;i++){const s=i%2?1:-1,x=s*(4.7+rnd()*2.8),z=rnd()*5;mesh(D,snow,x,.08,z,.32+rnd()*.55,.06,.25+rnd()*.4)}
const lamps=[];for(const [x,y,z] of [[0,5.4,-2],[0,5.3,-16],[0,5.3,-29],[13,5.3,-17],[21,5.3,-23]]){const l=new T.PointLight(0xffbd78,22,13,1.6);l.position.set(x,y,z);g.add(l);lamps.push(l)}
return {g,sync(w,p){g.visible=!p.blue&&Math.hypot(p.x-X,p.z-Z)<490;for(const l of lamps)l.visible=g.visible&&l.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(p.x,floor+1.7,p.z))<26;indicators.forEach((l,i)=>l.visible=!!w.nocturnal?.installed?.[i+1]);}};
}
root.TaigaMine={X,Z,slots,type,title,documentText,machine,paper,skull,grade,weight,inside,blocked,separated,near,create};if(typeof module!=='undefined')module.exports=root.TaigaMine;
})(typeof window!=='undefined'?window:globalThis);
