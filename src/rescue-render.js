// SAR-07 presentation: deterministic pose from host state, high-speed rotor blur, ground wash and spatial audio.
(function(root){
function create(T,S,ground){
 const g=new T.Group();g.visible=false;S.add(g);let craft=null,main=null,tail=null,exact=false,age=0,lastSeed=null;
 function disc(r){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{phase:{value:0}},vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform float phase;void main(){float r=length(p);float a=atan(p.y,p.x);float sectors=pow(.5+.5*cos(a*4.+phase),2.);float mask=smoothstep(.05,.19,r)*(1.-smoothstep(.89,1.,r));float tip=exp(-pow((r-.94)*25.,2.));gl_FragColor=vec4(mix(vec3(.11,.14,.16),vec3(.62,.69,.72),tip),mask*(.12+.25*sectors)+tip*.13);}'});
  return new T.Mesh(new T.CircleGeometry(r,64),m)}
 function install(model,isExact){if(craft)g.remove(craft);craft=model;exact=isExact;g.add(craft);main=craft.getObjectByName('MAIN_ROTOR_PIVOT');tail=craft.getObjectByName('TAIL_ROTOR_PIVOT');
  craft.traverse(o=>{if(/^(Main rotor blade|Rotor tip high visibility|Tail rotor blade)/.test(o.name))o.visible=false});
  if(main){const d=disc(6.42);d.rotation.x=-Math.PI/2;d.position.y=.10;main.add(d)}
  if(tail){const d=disc(1.1);d.position.z=.26;tail.add(d)}
  // The original GLB already has an open sliding door, passenger floor and seats.
  // Deploy low-profile steps when landed, with shared dimensions matching collision.
  const r=root.TaigaRescue,boarding=new T.Group();boarding.name='Deployable passenger stairs';const steel=new T.MeshStandardMaterial({color:0x4f5960,roughness:.85}),tread=new T.MeshStandardMaterial({color:0x899297,roughness:.85});
  const box=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);boarding.add(o);return o};
  const n=6,run=(r.STEP_END-r.STEP_TOP)/n;
  for(let i=0;i<n;i++){const z=r.STEP_END-(i+.5)*run,y=r.stairY(z)-r.PAD.y-.025;box(r.STEP_X,y-.09,z,r.STEP_HALF*2,.18,run+.025,tread);for(const k of [-1,1]){box(r.STEP_X+k*(r.STEP_HALF-.06),y*.5-.025,z,.09,Math.max(.08,y),.10,steel);if(i%2===0)box(r.STEP_X+k*(r.STEP_HALF-.06),y+.34,z,.055,.68,.055,steel)}}
  for(const k of [-1,1]){const a=new T.Vector3(r.STEP_X+k*(r.STEP_HALF-.06),.60,r.STEP_END),b=new T.Vector3(a.x,r.CABIN_Y+.60,r.STEP_TOP),d=b.clone().sub(a),rail=box(a.x,(a.y+b.y)/2,(a.z+b.z)/2,.055,d.length(),.055,steel);rail.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
  boarding.visible=false;model.add(boarding);
  if(!isExact){ // While loading or offline, use an open cabin instead of a solid fallback box.
   const air=model.getObjectByName('Airframe');if(air)air.visible=false;const p=(x,y,z,w,h,d,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col}));m.position.set(x,y,z);model.add(m)};
   p(0,1.14,0,5,.20,2.85,0x3e4b50);p(0,2.88,0,5,.18,2.85,0x3e4b50);p(0,2,-1.40,5,1.6,.14,0x43535a);p(-2.0,2,1.4,1.1,1.6,.14,0x43535a);p(1.76,2,1.4,1.5,1.6,.14,0x43535a);p(2.45,2,0,.13,1.6,2.8,0x43535a);p(-2.45,2,0,.13,1.6,2.8,0x43535a);
  }

 }
 install(root.TaigaHeliModel.fallback(T),false);root.TaigaHeliModel.load(T).then(m=>install(m,true)).catch(e=>console.warn('SAR-07 mesh fallback:',e.message));
 const light=new T.SpotLight(0xe9edff,1100,95,Math.PI/5,.75,1.25);light.position.set(-3.8,.77,0);light.target.position.set(-8,-13,0);g.add(light,light.target);
 // Soft GPU sprites for heavy snow/dirt wash; no separate mesh or draw call per fleck.
 const N=1150,pos=new Float32Array(N*3),color=new Float32Array(N*3),size=new Float32Array(N),alpha=new Float32Array(N),seeds=[];let rng=9713;
 const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<N;i++){let snowy=rand()>.38;seeds.push([rand(),rand()*Math.PI*2,.45+rand()*1.0,rand(),snowy]);color.set(snowy?[.66,.77,.87]:[.42,.31,.21],i*3)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(color,3));geo.setAttribute('pointWidth',new T.BufferAttribute(size,1).setUsage(T.DynamicDrawUsage));geo.setAttribute('opacity',new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage));
 const sm=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexColors:true,uniforms:{pointScale:{value:500}},vertexShader:'attribute float pointWidth;attribute float opacity;varying vec3 c;varying float a;uniform float pointScale;void main(){c=color;a=opacity;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(pointWidth*pointScale/max(1.,-p.z),1.,96.);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float n=1.-smoothstep(.18,1.,d);gl_FragColor=vec4(c,a*n*n);}'});
 const wash=new T.Points(geo,sm);wash.frustumCulled=false;wash.visible=false;S.add(wash);
 const groundCache=new Map(),groundSample=(x,z)=>{const a=Math.floor(x/4),b=Math.floor(z/4),u=x/4-a,v=z/4-b;const get=(i,j)=>{const k=i+','+j;if(!groundCache.has(k))groundCache.set(k,ground(i*4,j*4));return groundCache.get(k)};return get(a,b)*(1-u)*(1-v)+get(a+1,b)*u*(1-v)+get(a,b+1)*(1-u)*v+get(a+1,b+1)*u*v};
 let ctx,bus,filter,pan,source,buffer,asked=false,active=false,loopPhase=0;
 function audioReady(){try{ctx??=new (root.AudioContext||root.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{});if(!asked){asked=true;fetch('rescue-engine-v33.mp3').then(r=>{if(!r.ok)throw Error('engine asset');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>buffer=b).catch(e=>console.warn('SAR audio:',e.message))}return ctx}catch{return null}}
 function engine(on,p,local,yaw){
  if(!on){if(bus&&ctx)bus.gain.setTargetAtTime(0,ctx.currentTime,.12);if(source&&active){try{source.stop(ctx.currentTime+.5)}catch{}source=null}active=false;return}
  if(!audioReady()||!buffer)return;
  if(!source){source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1200;bus=ctx.createGain();bus.gain.value=0;pan=ctx.createStereoPanner?.();source.connect(filter);filter.connect(bus);if(pan){bus.connect(pan);pan.connect(ctx.destination)}else bus.connect(ctx.destination);source.start(0,loopPhase%buffer.duration);active=true}
  const dx=p.x-local.x,dz=p.z-local.z,dy=p.y-(ground(local.x,local.z)+(local.level||0)+1.7),d=Math.hypot(dx,dy,dz),near=Math.max(0,1-d/650),volume=.49*near*near*Math.min(1,100/(d+38));
  bus.gain.setTargetAtTime(volume,ctx.currentTime,.16);filter.frequency.setTargetAtTime(480+6500*near*near,ctx.currentTime,.22);if(pan)pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,(Math.cos(yaw)*dx-Math.sin(yaw)*dz)/(Math.hypot(dx,dz)||1))),ctx.currentTime,.15);source.playbackRate.setTargetAtTime(p.landed?.91:1.03,ctx.currentTime,.24)
 }
 function tick(w,local,dt,yaw,enabled){
  if(w.seed!==lastSeed){lastSeed=w.seed;age=0;loopPhase=0;engine(false)}
  const visible=!local.blue&&w.phase==='evac'&&enabled,p=root.TaigaRescue.pose(w.evacArrival||0);g.visible=visible;
  if(!visible){wash.visible=false;engine(false);return}
  age+=Math.max(0,dt);loopPhase+=Math.max(0,dt);g.position.set(p.x,p.y+.025,p.z);g.rotation.set(p.pitch,p.yaw,p.roll,'YXZ');if(main)main.rotation.y=age*37;if(tail)tail.rotation.z=age*61;
  light.visible=Math.hypot(local.x-p.x,local.z-p.z)<150;const stairs=craft?.getObjectByName('Deployable passenger stairs');if(stairs)stairs.visible=p.landed;
  const altitude=p.y-root.TaigaRescue.surface(p.x,p.z,ground),strength=Math.max(0,Math.min(1,(31-altitude)/23)),near=Math.hypot(local.x-p.x,local.z-p.z)<220;wash.visible=strength>.015&&near;sm.uniforms.pointScale.value=Math.min(900,(root.innerHeight||700)*.75);
  if(wash.visible){
   for(let i=0;i<N;i++){const [offset,angle,speed,j,snowy]=seeds[i],t=(offset+age*speed*.42)%1,rad=1.2+t*(12+14*j)*strength,a=angle+age*.23,xx=p.x+Math.cos(a)*rad,zz=p.z+Math.sin(a)*rad;
    const fromDeck=root.TaigaRescue.deck(xx,zz),white=fromDeck||snowy;color.set(white?[.66,.77,.87]:[.42,.31,.21],i*3);pos[i*3]=xx;pos[i*3+1]=root.TaigaRescue.surface(xx,zz,groundSample)+.15+Math.sin(Math.PI*t)*(1.8+4*j)*strength;pos[i*3+2]=zz;size[i]=(.7+3.7*j)*(.6+1.6*t);alpha[i]=strength*(white?.33:.24)*Math.sin(Math.PI*t)*(.5+.5*j)}
   for(const k of ['position','pointWidth','opacity','color'])geo.attributes[k].needsUpdate=true
  }
  engine(true,p,local,yaw);
 }
 return {tick,ready:audioReady,stop(){g.visible=false;wash.visible=false;engine(false)},group:g,wash,get exact(){return exact}};
}
root.TaigaRescueView={create};if(typeof module!=='undefined')module.exports=root.TaigaRescueView;
})(typeof window!=='undefined'?window:globalThis);
