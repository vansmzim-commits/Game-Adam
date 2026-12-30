const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
let starts=0,stops=0;
const param=()=>({value:0,setValueAtTime(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(v){assert(v>0)}});
const node=()=>({frequency:param(),Q:param(),gain:param(),pan:param(),connect(){},start(){starts++},stop(){stops++}});
class AudioContext {
 constructor(){this.state='running';this.currentTime=1;this.sampleRate=6000;this.destination={}}
 createBuffer(ch,n){return {getChannelData:()=>new Float32Array(n)}}
 createBufferSource(){return node()} createGain(){return node()} createBiquadFilter(){return node()} createOscillator(){return node()} createStereoPanner(){return node()}
}
const ctx=vm.createContext({AudioContext,Math,Float32Array});vm.runInContext(fs.readFileSync(__dirname+'/survival-audio.js','utf8'),ctx);
const a=ctx.TaigaAudio.create();a.ready();a.deer(0,0,0,1,3);assert.equal(starts,0);
a.deer(.5,.1,.65,1,3);assert.equal(starts,6);assert.equal(stops,6);
a.deer(.6,.1,-.65,1,2);assert.equal(starts,6);
a.deer(.5,.1,0,2,3);assert.equal(starts,12);
a.resetDeer();a.deer(.6,.1,0,1,3);assert.equal(starts,18);
a.radio(true,.08,.1);a.radio(false,0,.1);
console.log('PASS: directional deer call envelope scheduling, event deduplication, reset, radio');
