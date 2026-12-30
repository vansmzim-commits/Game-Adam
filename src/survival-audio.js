// Original procedural sound effects: no music and no external audio dependency.
(function(root){
function create(){
 let ctx,noise,radioGain,radioFilter,radioSource,radioTime=0,active=false,chirpTime=0,warningTimer=0,warningBus,warningPan;
 function ready(){try{ctx??=new (root.AudioContext||root.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{});if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);let brown=0;for(let i=0;i<d.length;i++){let v=Math.random()*2-1;brown=(brown+.06*v)/1.06;d[i]=v*.7+brown*.9}}return ctx}catch{return null}}
 function begin(){if(radioSource||!ready())return;radioSource=ctx.createBufferSource();radioSource.buffer=noise;radioSource.loop=true;radioFilter=ctx.createBiquadFilter();radioFilter.type='bandpass';radioFilter.frequency.value=1800;radioFilter.Q.value=.7;radioGain=ctx.createGain();radioGain.gain.value=0;radioSource.connect(radioFilter);radioFilter.connect(radioGain);radioGain.connect(ctx.destination);radioSource.start(0,Math.random());}
 function radio(on,strength,dt){if(!on){if(active&&radioGain)radioGain.gain.setTargetAtTime(0,ctx.currentTime,.045);active=false;return}begin();if(!radioGain)return;active=true;radioTime-=dt;chirpTime-=dt;
 if(radioTime<=0){const jitter=Math.random();radioTime=.035+(.25-.19*strength)*Math.random();const g=.009+.025*jitter+strength*(.075+.12*Math.random());radioGain.gain.setTargetAtTime(Math.min(.20,g),ctx.currentTime,.016);radioFilter.frequency.setTargetAtTime(550+Math.random()*(1800+strength*2600),ctx.currentTime,.021);radioFilter.Q.setTargetAtTime(.4+strength*Math.random()*4,ctx.currentTime,.02)}
 if(chirpTime<=0){chirpTime=.20+(2.6-2.4*strength)*Math.random();if(Math.random()<.15+strength*.75){let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime,d=.05+Math.random()*.13;o.type='triangle';o.frequency.setValueAtTime(220+Math.random()*1100,t);o.frequency.exponentialRampToValueAtTime(85+Math.random()*410,t+d);g.gain.setValueAtTime(.007+strength*.025,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ctx.destination);o.start();o.stop(t+d)}}}
 function blast(distance){if(!ready()||distance>230)return;let t=ctx.currentTime,v=.32*Math.max(.06,1-distance/230),n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(2400,t);f.frequency.exponentialRampToValueAtTime(110,t+.6);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.8);n.connect(f);f.connect(g);g.connect(ctx.destination);n.start();n.stop(t+.85);let o=ctx.createOscillator(),l=ctx.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(30,t+.4);l.gain.setValueAtTime(v*.5,t);l.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(l);l.connect(ctx.destination);o.start();o.stop(t+.5);}
 function warning(strength,dt,pan=0){
  if(!strength){if(warningBus&&ctx)warningBus.gain.setTargetAtTime(0,ctx.currentTime,.18);warningTimer=0;return}
  if(!ready())return;
  if(!warningBus){warningBus=ctx.createGain();warningBus.gain.value=0;warningPan=ctx.createStereoPanner?.();if(warningPan){warningBus.connect(warningPan);warningPan.connect(ctx.destination)}else warningBus.connect(ctx.destination);}
  warningBus.gain.setTargetAtTime(Math.min(.15,.035+strength*.11),ctx.currentTime,.18);
  if(warningPan)warningPan.pan.setTargetAtTime(Math.max(-1,Math.min(1,pan)),ctx.currentTime,.18);
  warningTimer-=dt;if(warningTimer>0)return;warningTimer=7+Math.random()*5;
  let now=ctx.currentTime,d=2.8+Math.random()*.9;
  // A warped metallic howl and rattling static, generated from scratch.
  const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),ng=ctx.createGain();n.buffer=noise;n.loop=true;
  filter.type='bandpass';filter.Q.value=5.2;filter.frequency.setValueAtTime(170,now);filter.frequency.exponentialRampToValueAtTime(650,now+d*.45);filter.frequency.exponentialRampToValueAtTime(115,now+d);
  ng.gain.setValueAtTime(.001,now);ng.gain.linearRampToValueAtTime(.56,now+.55);ng.gain.exponentialRampToValueAtTime(.001,now+d);n.connect(filter);filter.connect(ng);ng.connect(warningBus);n.start();n.stop(now+d+.03);
  for(let i=0;i<2;i++){let osc=ctx.createOscillator(),gain=ctx.createGain(),f=(i?132:76)*(1+Math.random()*.12);osc.type=i?'sawtooth':'triangle';osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(f*2.9,now+d*.36);osc.frequency.exponentialRampToValueAtTime(f*.72,now+d);gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(i?.11:.27,now+.65);gain.gain.exponentialRampToValueAtTime(.001,now+d);osc.connect(gain);gain.connect(warningBus);osc.start();osc.stop(now+d+.03)}
 }
 return {ready,radio,blast,warning};

}
root.TaigaAudio={create};
})(typeof window!=='undefined'?window:globalThis);
