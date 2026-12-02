// Original, gently layered soundscapes; one user-unlocked audio context.
export function createIslandAudio() {
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return null;
  const ctx=new Audio(),master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  const music=ctx.createGain(),environment=ctx.createGain(),effects=ctx.createGain();
  music.connect(master);environment.connect(master);effects.connect(master);
  const profiles={
    spring:{notes:[261.63,329.63,392,493.88],period:6.8,cutoff:2100,air:.065,wave:'sine'},
    summer:{notes:[196,246.94,293.66,392],period:7.6,cutoff:1100,air:.085,wave:'sine'},
    autumn:{notes:[220,261.63,329.63,440],period:8.2,cutoff:850,air:.012,wave:'triangle'},
    winter:{notes:[293.66,369.99,440,587.33],period:9.4,cutoff:550,air:.045,wave:'sine'},
    center:{notes:[146.83,220,293.66,369.99],period:10,cutoff:320,air:.045,wave:'sine'},
  };
  const noise=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate),data=noise.getChannelData(0);
  let previous=0;for(let i=0;i<data.length;i++){previous=(previous+.025*(Math.random()*2-1))/1.025;data[i]=previous*4;}
  const buses={};
  for(const [key,p]of Object.entries(profiles)){
    const bus=ctx.createGain();bus.gain.value=0;bus.connect(environment);
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),air=ctx.createGain();
    source.buffer=noise;source.loop=true;source.playbackRate.value=key==='summer'?.8:1;
    filter.type=key==='spring'?'bandpass':'lowpass';filter.frequency.value=p.cutoff;filter.Q.value=.35;
    air.gain.value=p.air;source.connect(filter);filter.connect(air);air.connect(bus);source.start();
    buses[key]={bus,air,source,filter};
  }
  let island='center',nextPhrase=0,nextBird=0,nextInsect=0,nextWater=0,phrase=0,enabled=true,active=false;
  function tone(frequency,duration,level,type,destination=effects,delay=0,endFrequency=frequency){
    const start=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(frequency,start);osc.frequency.exponentialRampToValueAtTime(endFrequency,start+duration);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level),start+Math.min(.025,duration*.15));gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain);gain.connect(destination);osc.start(start);osc.stop(start+duration+.02);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  }
  function rustle(duration,level,cutoff){
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),now=ctx.currentTime;
    source.buffer=noise;filter.type='highpass';filter.frequency.value=cutoff;
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(level,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    source.connect(filter);filter.connect(gain);gain.connect(effects);source.start(now,Math.random()*3,duration);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
  }
  return {
    ctx, effectOutput:effects,
    unlock(){if(ctx.state==='suspended')void ctx.resume().catch(()=>{});},
    setEnabled(value){enabled=value;master.gain.setTargetAtTime(enabled&&active?.8:0,ctx.currentTime,.12);},
    setIsland(key){if(!profiles[key])key='center';island=key;for(const [name,b]of Object.entries(buses))b.bus.gain.setTargetAtTime(name===key?1:0,ctx.currentTime,1.4);nextPhrase=ctx.currentTime+.5;phrase=0;},
    tick(running,settings){
      active=running;const now=ctx.currentTime;
      master.gain.setTargetAtTime(enabled&&active?.8:0,now,.12);
      music.gain.setTargetAtTime(settings.musicVolume,now,.2);environment.gain.setTargetAtTime(settings.ambientVolume*.72,now,.2);effects.gain.setTargetAtTime(settings.stepVolume,now,.08);
      if(!active||!enabled||ctx.state!=='running')return;
      const p=profiles[island];
      const tide=.55+.25*Math.sin(now*.19)+.16*Math.sin(now*.077+1.2);
      buses[island].air.gain.setTargetAtTime(p.air*(island==='summer'?tide:.8+.15*Math.sin(now*.12)),now,.2);
      if(now>=nextPhrase){
        const root=p.notes[[0,2,1,3][phrase++%4]];
        [1,1.25,1.5].forEach((ratio,i)=>tone(root*ratio,island==='center'?6:4.6,.017/(1+i*.6),p.wave,music,i*.5));
        nextPhrase=now+p.period;
      }
      // Gentle, irregular bird phrases and running-water bubbles in spring.
      if(island==='spring'&&now>nextBird){const pitch=1400+Math.random()*650;tone(pitch,.19,.012,'sine',buses.spring.bus,0,pitch*1.32);tone(pitch*1.18,.24,.008,'sine',buses.spring.bus,.28,pitch*.92);nextBird=now+7+Math.random()*10;}
      if(island==='spring'&&now>nextWater){const pitch=360+Math.random()*420;tone(pitch,.12,.006,'sine',buses.spring.bus,0,pitch*.62);nextWater=now+.22+Math.random()*.55;}
      // Quiet cricket phrases, with gaps instead of a continuous high tone.
      if(island==='autumn'&&now>nextInsect){const pitch=2900+Math.random()*500;for(let i=0;i<3;i++)tone(pitch,.065,.005,'sine',buses.autumn.bus,i*.12,pitch*.98);nextInsect=now+1.6+Math.random()*2.8;}
      if(island==='winter'){buses.winter.filter.frequency.setTargetAtTime(480+100*Math.sin(now*.11)+60*Math.sin(now*.037),now,1.5);}

    },
    step(role){
      if(!enabled||!active)return;
      const shift=.96+Math.random()*.08;
      if(role==='stone'){tone(180*shift,.095,.095,'triangle',effects,0,95);rustle(.07,.09,500);}
      else if(role==='shell'){tone(790*shift,.16,.06,'sine',effects,0,620);tone(1200*shift,.09,.019,'sine',effects,.012);}
      else if(role==='pinecone'){tone(290*shift,.09,.075,'triangle',effects,0,135);rustle(.13,.2,800);}
      else {rustle(.2,.24,1100);tone(1700*shift,.17,.022,'sine',effects,0,1250);}
    },
    click(){tone(520,.13,.045,'sine',effects,0,380);},
    stop(){for(const b of Object.values(buses))b.source.stop();void ctx.close();},
  };
}
