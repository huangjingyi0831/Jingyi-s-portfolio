import assert from 'node:assert/strict';
import {createIslandAudio} from '../src/island-audio.js';
const oscillators=[];
const param=()=>({value:0,setValueAtTime(value){this.value=value;},exponentialRampToValueAtTime(value){this.end=value;},setTargetAtTime(value){this.value=value;}});
const node=()=>({connect(){},disconnect(){},start(){},stop(){},gain:param(),frequency:param(),Q:param(),playbackRate:param()});
let contexts=0;
class Context{constructor(){contexts++;this.state='suspended';this.currentTime=0;this.sampleRate=100;this.destination={};}createGain(){return node();}createBuffer(ch,length){return {getChannelData:()=>new Float32Array(length)};}createBufferSource(){return node();}createBiquadFilter(){return node();}createOscillator(){const n=node();oscillators.push(n);return n;}async resume(){this.state='running';}async close(){this.state='closed';}}
globalThis.window={AudioContext:Context};
const audio=createIslandAudio();audio.unlock();assert.equal(audio.ctx.state,'running');
const settings={musicVolume:.4,ambientVolume:.55,stepVolume:.8};audio.tick(true,settings);
const profiles=[];
for(const role of ['stone','shell','pinecone','snowflake']){const start=oscillators.length;audio.step(role);profiles.push(oscillators.slice(start).map(n=>[n.type,Math.round(n.frequency.value)]));}
assert.equal(new Set(profiles.map(JSON.stringify)).size,4);
for(const island of ['spring','summer','autumn','winter','center']){audio.setIsland(island);audio.ctx.currentTime+=20;const before=oscillators.length;audio.tick(true,settings);assert(oscillators.length>before);}
const before=oscillators.length;audio.tick(false,settings);audio.step('stone');assert.equal(oscillators.length,before);
audio.setEnabled(false);audio.tick(true,settings);audio.step('shell');assert.equal(oscillators.length,before);
assert.equal(contexts,1);audio.stop();assert.equal(audio.ctx.state,'closed');console.log('Audio: 4 distinct footsteps; 5 soundscapes; pause/mute; one context — passed');
