// Original procedural sound effects: no music and no external audio dependency.
(function(root){
function create(){
 let ctx,noise,radioGain,radioFilter,radioSource,radioTime=0,active=false,chirpTime=0;
 function ready(){try{ctx??=new (root.AudioContext||root.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{});if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);let brown=0;for(let i=0;i<d.length;i++){let v=Math.random()*2-1;brown=(brown+.06*v)/1.06;d[i]=v*.7+brown*.9}}return ctx}catch{return null}}
 function begin(){if(radioSource||!ready())return;radioSource=ctx.createBufferSource();radioSource.buffer=noise;radioSource.loop=true;radioFilter=ctx.createBiquadFilter();radioFilter.type='bandpass';radioFilter.frequency.value=1800;radioFilter.Q.value=.7;radioGain=ctx.createGain();radioGain.gain.value=0;radioSource.connect(radioFilter);radioFilter.connect(radioGain);radioGain.connect(ctx.destination);radioSource.start(0,Math.random());}
 function radio(on,strength,dt){if(!on){if(active&&radioGain)radioGain.gain.setTargetAtTime(0,ctx.currentTime,.045);active=false;return}begin();if(!radioGain)return;active=true;radioTime-=dt;chirpTime-=dt;
 if(radioTime<=0){const jitter=Math.random();radioTime=.035+(.25-.19*strength)*Math.random();const g=.009+.025*jitter+strength*(.075+.12*Math.random());radioGain.gain.setTargetAtTime(Math.min(.20,g),ctx.currentTime,.016);radioFilter.frequency.setTargetAtTime(550+Math.random()*(1800+strength*2600),ctx.currentTime,.021);radioFilter.Q.setTargetAtTime(.4+strength*Math.random()*4,ctx.currentTime,.02)}
 if(chirpTime<=0){chirpTime=.20+(2.6-2.4*strength)*Math.random();if(Math.random()<.15+strength*.75){let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime,d=.05+Math.random()*.13;o.type='triangle';o.frequency.setValueAtTime(220+Math.random()*1100,t);o.frequency.exponentialRampToValueAtTime(85+Math.random()*410,t+d);g.gain.setValueAtTime(.007+strength*.025,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ctx.destination);o.start();o.stop(t+d)}}}
 function blast(distance){if(!ready()||distance>230)return;let t=ctx.currentTime,v=.32*Math.max(.06,1-distance/230),n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(2400,t);f.frequency.exponentialRampToValueAtTime(110,t+.6);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.8);n.connect(f);f.connect(g);g.connect(ctx.destination);n.start();n.stop(t+.85);let o=ctx.createOscillator(),l=ctx.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(30,t+.4);l.gain.setValueAtTime(v*.5,t);l.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(l);l.connect(ctx.destination);o.start();o.stop(t+.5);}
 // Soft, breathy deer-like contact bleat. Synthetic source, no sampled/copyrighted clip.
 let deerBus,deerPan,lastCall=0;
 function resetDeer(){lastCall=0;if(deerBus&&ctx)deerBus.gain.setTargetAtTime(0,ctx.currentTime,.09)}
 function deer(strength,dt,pan=0,callId=0,callLeft=0){
  if(!strength||!callLeft){if(deerBus&&ctx)deerBus.gain.setTargetAtTime(0,ctx.currentTime,.20);return}
  if(!ready())return;
  if(!deerBus){deerBus=ctx.createGain();deerBus.gain.value=0;deerPan=ctx.createStereoPanner?.();if(deerPan){deerBus.connect(deerPan);deerPan.connect(ctx.destination)}else deerBus.connect(ctx.destination);}
  deerBus.gain.setTargetAtTime(.12*Math.pow(strength,.7),ctx.currentTime,.12);
  if(deerPan)deerPan.pan.setTargetAtTime(Math.max(-1,Math.min(1,pan)),ctx.currentTime,.12);
  if(!callId||callId===lastCall)return;lastCall=callId;
  const now=ctx.currentTime;
  // Two short nasal "mew" syllables, pitch and formants drift naturally.
  for(let syllable=0;syllable<2;syllable++){
   const start=now+syllable*.87,d=(syllable?.63:.76)+Math.random()*.07,base=295+Math.random()*48-syllable*22;
   const voice=ctx.createOscillator(),env=ctx.createGain(),formant=ctx.createBiquadFilter(),vib=ctx.createOscillator(),vg=ctx.createGain();
   voice.type='triangle';voice.frequency.setValueAtTime(base*.87,start);voice.frequency.exponentialRampToValueAtTime(base*1.36,start+d*.30);voice.frequency.exponentialRampToValueAtTime(base*.94,start+d);
   vib.frequency.value=5.7;vg.gain.value=7;vib.connect(vg);vg.connect(voice.frequency);
   formant.type='lowpass';formant.frequency.value=1460;formant.Q.value=.8;
   env.gain.setValueAtTime(.001,start);env.gain.linearRampToValueAtTime(.41,start+d*.21);env.gain.exponentialRampToValueAtTime(.001,start+d);
   voice.connect(formant);formant.connect(env);env.connect(deerBus);voice.start(start);voice.stop(start+d+.01);vib.start(start);vib.stop(start+d+.01);
   const n=ctx.createBufferSource(),nf=ctx.createBiquadFilter(),ng=ctx.createGain();n.buffer=noise;nf.type='bandpass';nf.frequency.value=820;nf.Q.value=2.2;ng.gain.setValueAtTime(.001,start);ng.gain.linearRampToValueAtTime(.13,start+d*.2);ng.gain.exponentialRampToValueAtTime(.001,start+d);n.connect(nf);nf.connect(ng);ng.connect(deerBus);n.start(start);n.stop(start+d);
  }
 }
 return {ready,radio,blast,deer,resetDeer};

}
root.TaigaAudio={create};
})(typeof window!=='undefined'?window:globalThis);

