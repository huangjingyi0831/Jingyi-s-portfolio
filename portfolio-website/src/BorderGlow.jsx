import {useCallback,useEffect,useRef} from 'react';
import './BorderGlow.css';

const parseHSL=value=>{const match=value.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);return match?{h:+match[1],s:+match[2],l:+match[3]}:{h:140,s:77,l:65}};
const glowVars=(value,intensity)=>{const {h,s,l}=parseHSL(value);const vars={};[100,60,50,40,30,20,10].forEach((opacity,index)=>vars[`--glow-color${index?`-${opacity}`:''}`]=`hsl(${h}deg ${s}% ${l}% / ${Math.min(opacity*intensity,100)}%)`);return vars};
const positions=['80% 55%','69% 34%','8% 6%','41% 38%','86% 85%','82% 18%','51% 4%'];
const colorMap=[0,1,2,0,1,2,1];
const gradientVars=colors=>Object.assign(Object.fromEntries(positions.map((position,index)=>[`--gradient-${index+1}`,`radial-gradient(at ${position}, ${colors[colorMap[index]]} 0px, transparent 50%)`])),{'--gradient-base':`linear-gradient(${colors[0]} 0 100%)`});

export default function BorderGlow({children,className='',edgeSensitivity=24,glowColor='140 77 65',backgroundColor='#080908',borderRadius=0,glowRadius=28,glowIntensity=.9,coneSpread=20,animated=false,colors=['#63EA8E','#d9ffe5','#1c7540'],fillOpacity=.16}){
  const cardRef=useRef(null);
  const move=useCallback(event=>{
    const card=cardRef.current;if(!card)return;
    const rect=card.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top,cx=rect.width/2,cy=rect.height/2,dx=x-cx,dy=y-cy;
    const kx=dx?cx/Math.abs(dx):Infinity,ky=dy?cy/Math.abs(dy):Infinity;
    const edge=Math.min(Math.max(1/Math.min(kx,ky),0),1);
    let angle=Math.atan2(dy,dx)*180/Math.PI+90;if(angle<0)angle+=360;
    card.style.setProperty('--edge-proximity',(edge*100).toFixed(3));card.style.setProperty('--cursor-angle',`${angle.toFixed(3)}deg`);
  },[]);
  useEffect(()=>{
    if(!animated||!cardRef.current)return;
    const card=cardRef.current;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;observer.disconnect();card.classList.add('sweep-active');
      card.animate({'--edge-proximity':['0','100','100','0'],'--cursor-angle':['110deg','220deg','360deg','465deg']},{duration:3600,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'}).finished.then(()=>card.classList.remove('sweep-active'));
    },{threshold:.3});
    observer.observe(card);return()=>observer.disconnect();
  },[animated]);
  return <div ref={cardRef} onPointerMove={move} className={`border-glow-card ${className}`} style={{'--card-bg':backgroundColor,'--edge-sensitivity':edgeSensitivity,'--border-radius':`${borderRadius}px`,'--glow-padding':`${glowRadius}px`,'--cone-spread':coneSpread,'--fill-opacity':fillOpacity,...glowVars(glowColor,glowIntensity),...gradientVars(colors)}}><span className="edge-light"/><div className="border-glow-inner">{children}</div></div>;
}
