// Shared, original faceted 3D props modeled from the TAIGA ADAM concept sheets.
(function(root){
function create(T){
const palette={},cache={},box=new T.BoxGeometry(1,1,1),ico=new T.IcosahedronGeometry(1,0);
const m=(c,metal=0,glow=0)=>palette[c+'-'+metal+'-'+glow]??=(new T.MeshStandardMaterial({color:c,roughness:.78,metalness:metal,flatShading:true,emissive:glow,emissiveIntensity:glow?.7:0}));
const steel=m(0x7a8589,.65),black=m(0x25292b),rubber=m(0x161a1b),brass=m(0xa78949,.65),olive=m(0x505b45),blue=m(0x405c74),off=m(0xcfc6ab),red=m(0x82352d),glass=m(0x70a8b6,.4),screen=m(0x83b282,0,0x174b25),violet=m(0x8655c6,.1,0x6429c5);
function mesh(g,geo,mat,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function b(g,mat,x,y,z,a,c,d){return mesh(g,box,mat,x,y,z,a,c,d)}
function cy(g,mat,x,y,z,r,h,r2=r){return mesh(g,new T.CylinderGeometry(r2,r,h,8),mat,x,y,z)}
function tube(g,mat,x,y,z,r,t){return mesh(g,new T.TorusGeometry(r,t,6,14),mat,x,y,z)}
function rod(g,mat,a,bp,r){const a1=new T.Vector3(...a),b1=new T.Vector3(...bp),v=b1.clone().sub(a1),o=cy(g,mat,0,0,0,r,v.length());o.position.copy(a1.add(b1).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function handle(g,mat,w,y,z){rod(g,mat,[-w/2,y-.06,z],[-w/2,y+.06,z],.028);rod(g,mat,[-w/2,y+.06,z],[w/2,y+.06,z],.035);rod(g,mat,[w/2,y+.06,z],[w/2,y-.06,z],.028)}
function build(type){let g=new T.Group(),a;
switch(type){
case 'fuse':
case 'small':{const is=type==='fuse',r=is?.075:.082; a=new T.Group();g.add(a);cy(a,is?glass:blue,0,0,0,r,.34);for(let s of [-1,1]){cy(a,steel,0,s*.191,0,r*1.13,.074);cy(a,black,0,s*.15,0,r*1.15,.015)}if(is){rod(a,brass,[-.028,-.15,.055],[.028,.15,.055],.012)}else{cy(a,steel,0,.241,0,.035,.025);cy(a,off,0,.07,0,r+.001,.08)}a.rotation.z=Math.PI/2;a.position.y=.10;break;}
case 'cable':
for(let j=0;j<3;j++){let o=tube(g,m(0x9c542b),0,.06+j*.075,0,.22,.039);o.rotation.x=Math.PI/2;}
for(let s of [-1,1]){rod(g,m(0x9c542b),[s*.19,.12,0],[s*.34,.09,.18],.039);let o=cy(g,black,s*.34,.08,.20,.057,.14);o.rotation.x=Math.PI/2;for(let j=0;j<3;j++)b(g,steel,s*.34+(j-1)*.025,.08,.28,.012,.02,.028)}break;
case 'large':
b(g,blue,0,.23,0,.55,.43,.35);b(g,black,0,.46,0,.58,.06,.37);b(g,steel,0,.03,0,.57,.055,.37);
for(let s of [-1,1]){cy(g,s===1?red:steel,s*.18,.505,0,.048,.06);for(let j=-2;j<=2;j++)b(g,m(0x314354),j*.102,.22,s*.181,.025,.31,.018)}handle(g,black,.24,.53,0);break;
case 'bandage':
a=new T.Group();g.add(a);cy(a,off,0,0,0,.15,.24);for(let s of [-1,1])for(let r=.035;r<.14;r+=.035){let o=tube(a,m(0x8a7d65),0,s*.122,0,r,.009);o.rotation.x=Math.PI/2;}a.rotation.z=Math.PI/2;a.position.y=.15;b(g,off,.16,.017,.10,.28,.026,.23);break;
case 'medkit':case 'defib':{let medical=type==='medkit',col=medical?red:m(0x32666c);b(g,col,0,.22,0,.56,.42,.29);b(g,black,0,.21,.157,.53,.035,.025);for(let s of [-1,1]){for(let h of [.055,.395])b(g,steel,s*.247,h,0,.10,.095,.32);b(g,black,s*.17,.35,.16,.07,.09,.035)}handle(g,black,.24,.48,0);if(medical){b(g,off,0,.23,.153,.08,.22,.015);b(g,off,0,.23,.159,.22,.08,.015)}else{b(g,black,-.075,.25,.159,.29,.22,.035);b(g,screen,-.075,.25,.182,.245,.17,.01);for(let j=0;j<3;j++)b(g,off,.17,.17+j*.065,.166,.07,.04,.02);for(let s of [-1,1]){b(g,off,s*.19,.075,-.17,.15,.14,.035);rod(g,black,[s*.19,.08,-.17],[s*.25,.31,-.17],.012)}}break;}
case 'lighter':
b(g,brass,0,.085,0,.125,.16,.065);b(g,steel,0,.174,0,.12,.033,.06);cy(g,black,.025,.201,0,.024,.023);b(g,steel,-.029,.202,0,.041,.06,.045);for(let j=0;j<3;j++)b(g,black,-.03,.184+j*.015,.024,.023,.007,.005);let lid=b(g,brass,-.076,.23,0,.125,.075,.066);lid.rotation.z=.8;break;
case 'wood':case 'charcoal':{let char=type==='charcoal';for(let j=0;j<(char?2:3);j++){let x=(j-1)*.13,z=j%2*.09;let o=cy(g,m(char?0x282629:0x63452e),x,.11+j*.025,z,.105,.68-j*.08,.08);o.rotation.set(Math.PI/2,0,j*.15);for(let s of [-1,1]){let c=cy(g,m(char?0x3b302d:0xc09a64),x,.11+j*.025,z+s*(.34-j*.04),.078,.015);c.rotation.x=Math.PI/2}for(let k=0;k<3;k++)mesh(g,ico,m(char?0x484043:0x806044),x+.09*Math.sin(k*2),.18+j*.025,z+(k-1)*.17,.045,.05,.14)}break;}
case 'uv':case 'flashlight':{let uv=type==='uv';a=new T.Group();g.add(a);cy(a,rubber,0,0,0,.072,.31);for(let j=0;j<5;j++)cy(a,black,0,-.12+j*.048,0,.08,.018);cy(a,steel,0,.19,0,.092,.09,.12);cy(a,uv?violet:m(0xd6e1dc,.2,0x78858a),0,.241,0,.092,.014);b(a,uv?violet:black,0,.08,.08,.067,.075,.02);a.rotation.x=-Math.PI/2;a.position.y=.12;break;}
case 'radio':case 'decoy':{let radio=type==='radio',w=radio?.20:.39,h=radio?.32:.35;b(g,olive,0,h/2,0,w,h,.15);for(let s of [-1,1])b(g,black,s*w*.47,h/2,0,.035,h,.17);if(radio){b(g,screen,0,.245,.083,.14,.067,.019);for(let j=0;j<4;j++)b(g,black,0,.055+j*.028,.083,.13,.013,.018);rod(g,black,[.06,h,0],[.06,h+.22,0],.016);cy(g,steel,-.05,h+.018,0,.032,.04)}else{let grill=cy(g,black,-.043,.18,.091,.123,.026);grill.rotation.x=Math.PI/2;for(let k=0;k<13;k++){let t=k*2.4,r=.10*Math.sqrt(k/13);b(g,steel,-.043+Math.cos(t)*r,.18+Math.sin(t)*r,.107,.018,.017,.006)}b(g,black,.139,.14,.09,.06,.085,.02);b(g,screen,.139,.23,.09,.036,.037,.02);handle(g,black,.20,.4,0)}break;}
case 'revolver':{
// Stylised low-poly game prop: barrel points away from camera (-Z).
const gun=m(0x454b4e,.65),wood=m(0x49382c),trim=m(0x777e80,.55);
b(g,gun,0,.155,-.035,.10,.12,.22);b(g,gun,0,.175,-.205,.078,.075,.24);
const barrel=cy(g,steel,0,.177,-.25,.039,.24);barrel.rotation.x=Math.PI/2;
const bore=cy(g,black,0,.177,-.375,.022,.008);bore.rotation.x=Math.PI/2;
const grip=b(g,wood,0,.063,.075,.10,.16,.095);grip.rotation.x=.28;
b(g,trim,0,.225,-.29,.018,.025,.022);b(g,trim,0,.215,.06,.077,.025,.028);
const drum=cy(g,gun,0,.151,-.005,.069,.095);drum.rotation.x=Math.PI/2;drum.name='weapon-drum';
for(let q=0;q<6;q++){const a=q*Math.PI/3;let o=cy(g,black,Math.cos(a)*.045,.151+Math.sin(a)*.045,.045,.012,.006);o.rotation.x=Math.PI/2;}
const guard=tube(g,gun,0,.078,-.042,.038,.011);guard.rotation.y=Math.PI/2;
break;}
case 'ammo':{b(g,olive,0,.065,0,.23,.13,.16);b(g,off,0,.137,0,.21,.016,.14);b(g,black,0,.08,-.084,.13,.045,.015);for(let i=0;i<3;i++)b(g,brass,(i-1)*.054,.148,0,.035,.015,.07);break;}
case 'dynamite':for(let j=0;j<3;j++){let o=cy(g,red,(j-1)*.074,.07,0,.042,.28);o.rotation.x=Math.PI/2;}for(let z of [-.075,.075])b(g,black,0,.074,z,.24,.107,.04);b(g,off,0,.135,0,.10,.022,.10);break;
case 'key860':{const navy=m(0x1d3f8f,.55,0x0b2a78),edge=m(0x3f6fd0,.6,0x1c49b0);a=new T.Group();g.add(a);
for(let k=0;k<8;k++){const u=k*Math.PI/4,o=b(a,k%2?navy:edge,Math.cos(u)*.085-.2,Math.sin(u)*.085,0,.075,.036,.036);o.rotation.z=u+Math.PI/2}
cy(a,edge,-.105,0,0,.03,.03).rotation.z=Math.PI/2;rod(a,navy,[-.11,0,0],[.27,0,0],.019);b(a,edge,.17,-.045,0,.034,.075,.024);b(a,navy,.215,-.035,0,.028,.055,.024);b(a,edge,.255,-.05,0,.03,.085,.024);
a.rotation.x=-Math.PI/2+.25;a.position.y=.06;break;}
// A leaning stone doorway frame; the renderer adds the moving light inside it.
case 'taco3943':{const shell=m(0xd8a341),green=m(0x526d32),meat=m(0x683c26);for(let j=0;j<12;j++){const a=Math.PI*j/11;const o=b(g,shell,0,.19-Math.sin(a)*.13,Math.cos(a)*.13,.48,.05,.055);o.rotation.x=a-Math.PI/2;}for(let j=0;j<14;j++){const x=(j%7-3)*.06;mesh(g,ico,j%3===0?green:j%3===1?meat:red,x,.17+.04*Math.sin(j),j<7?.04:-.04,.05,.06,.05);}break;}
case 'chocolate643':{cy(g,m(0x8e6e52),0,.17,0,.12,.31);for(let j=0;j<7;j++){let o=b(g,m(0x503024),Math.sin(j*2.4)*.068,.11+j*.025,Math.cos(j*2.4)*.065,.082,.06,.07);o.rotation.y=j;}cy(g,m(0xa89779,.3),0,.34,0,.129,.055);b(g,off,0,.18,-.124,.145,.095,.008);b(g,m(0x5a3220),0,.18,-.13,.08,.042,.006);break;}
case 'portal':{const rock=m(0x2a3f63),lit=m(0x4f8dff,.2,0x2f6dff);for(let k=0;k<18;k++){const u=k*Math.PI/9,r=1.18+(k%3)*.035,o=mesh(g,ico,k%3===1?lit:rock,Math.cos(u)*r,1.32+Math.sin(u)*r*1.08,0,.2+(k%2)*.05,.16,.15);o.rotation.set(k,u,k*.7)}
mesh(g,new T.CircleGeometry(1.1,24),new T.MeshBasicMaterial({color:0x2f7dff,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}),0,1.32,0,1,1.08,1).name='veil';break;}
case 'trv26':case 'chip1':case 'chip2':case 'chip3':case 'chip4':case 'chip5':{
 const shell=m(0x38454d,.35),edge=m(0x73838a,.65),led=m(0x65c1cc,.1,0x175e68);
 b(g,shell,0,.055,0,.31,.085,.53);b(g,m(0x193b2c),0,.102,0,.26,.013,.46);
 for(const x of [-.147,.147])b(g,edge,x,.08,0,.028,.10,.51);
 for(const z of [-.25,.25])b(g,edge,0,.08,z,.29,.10,.025);
 b(g,black,0,.125,.035,.15,.035,.15);
 for(let k=0;k<9;k++){const d=-.06+k*.015;for(const s of [-1,1]){b(g,steel,s*.085,.12,.035+d,.024,.012,.006);b(g,steel,d,.12,.035+s*.085,.006,.012,.024)}}
 for(let k=0;k<8;k++)b(g,brass,-.105+k*.03,.113,.226,.019,.012,.075);
 for(const x of [-.115,.115])for(const z of [-.22,.18])cy(g,steel,x,.14,z,.014,.015);
 for(let k=0;k<4;k++)b(g,m(0x738d75),-.105+k*.069,.115,-.045,.03,.012,.025);
 b(g,led,0,.122,-.194,.12,.012,.015);b(g,led,.105,.122,-.09,.024,.012,.055);
 if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=256;cv.height=80;const ctx=cv.getContext('2d');ctx.fillStyle='#193b2c';ctx.fillRect(0,0,256,80);ctx.fillStyle='#c9d1ce';ctx.font='bold 42px monospace';ctx.textAlign='center';ctx.fillText('TR-U#'+(type==='trv26'?5:type.slice(-1)),128,52);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const o=mesh(g,new T.PlaneGeometry(.22,.07),new T.MeshBasicMaterial({map:tex}),0,.115,-.135);o.rotation.x=-Math.PI/2;}
 break;}
case 'generator':b(g,olive,0,.45,0,1.35,.78,.72);for(let x of [-.78,.78])for(let z of [-.43,.43])rod(g,black,[x,0,z],[x,.98,z],.045);for(let y of [.05,.98]){for(let z of [-.43,.43])rod(g,black,[-.78,y,z],[.78,y,z],.045);for(let x of [-.78,.78])rod(g,black,[x,y,-.43],[x,y,.43],.045)}b(g,black,.32,.61,-.368,.49,.42,.07);b(g,screen,.28,.71,-.411,.26,.115,.025);for(let j=0;j<5;j++)b(g,black,-.32,.25+j*.10,-.38,.44,.035,.03);for(let j=0;j<3;j++)b(g,steel,.20+j*.11,.50,-.415,.06,.06,.025);handle(g,black,.5,.99,0);break;
case 'evac':b(g,olive,0,.82,0,2.1,.87,4.0);b(g,olive,0,1.45,.46,2.05,.65,2.5);b(g,black,0,1.8,.5,2.12,.08,2.6);for(let s of [-1,1]){for(let z of [-1.29,1.29]){let o=cy(g,rubber,s*1.06,.46,z,.51,.42);o.rotation.z=Math.PI/2;let cap=cy(g,steel,s*1.29,.46,z,.30,.04);cap.rotation.z=Math.PI/2;}b(g,glass,s*1.035,1.48,.53,.035,.48,2.0);b(g,off,s*.74,.89,-2.025,.32,.22,.04);}b(g,glass,0,1.48,-.81,1.83,.47,.055);b(g,black,0,.55,-2.1,2.2,.16,.22);for(let j=0;j<7;j++)b(g,black,(j-3)*.13,.88,-2.025,.07,.29,.04);break;
}
return g;
}
return {model(type){if(!cache[type])cache[type]=build(type);return cache[type].clone(true)},types:['fuse','cable','large','small','bandage','medkit','defib','lighter','wood','charcoal','uv','flashlight','radio','decoy','dynamite','revolver','ammo','key860','taco3943','chocolate643','chip1','chip2','chip3','chip4','chip5','portal','generator','evac']};
}
root.TaigaProps={create};if(typeof module!=='undefined')module.exports={create};
})(typeof window!=='undefined'?window:globalThis);

