export function createSkyClock(getSky){
 const box=document.createElement('aside');box.className='sky-clock';box.innerHTML=`<div class="sky-clock-label">Sky time</div><div class="sky-dial" role="slider" tabindex="0" aria-label="Sky time, drag the hand to change the hour" aria-valuemin="0" aria-valuemax="24"><span class="clock-north">00</span><span class="clock-east">06</span><span class="clock-south">12</span><span class="clock-west">18</span><i class="sky-hand"></i><i class="sky-pin"></i></div><output>06:00</output><small>Drag the hand</small>`;
 document.querySelector('.game-ui').append(box);const dial=box.querySelector('.sky-dial'),hand=box.querySelector('.sky-hand'),output=box.querySelector('output');let dragging=false;
 const sync=()=>{const hour=getSky()?.hour??6,h=Math.floor(hour),m=Math.floor((hour-h)*60),label=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;hand.style.transform=`rotate(${hour*15}deg)`;output.value=label;dial.setAttribute('aria-valuenow',hour.toFixed(2));dial.setAttribute('aria-valuetext',label);};
 const setFromPointer=e=>{const r=dial.getBoundingClientRect(),angle=Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2));getSky()?.setHour(((angle/(2*Math.PI)*24)+24)%24);sync();};
 dial.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();dragging=true;dial.setPointerCapture(e.pointerId);setFromPointer(e);});
 dial.addEventListener('pointermove',e=>{if(dragging){e.preventDefault();setFromPointer(e);}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])dial.addEventListener(event,()=>{dragging=false;});
 dial.addEventListener('keydown',e=>{const change={ArrowRight:.25,ArrowUp:.25,ArrowLeft:-.25,ArrowDown:-.25}[e.key];if(change!==undefined){e.preventDefault();e.stopPropagation();getSky()?.setHour(((getSky()?.hour??6)+change+24)%24);sync();}});
 sync();return {sync,get dragging(){return dragging;}};
}
