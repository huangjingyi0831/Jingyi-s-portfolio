// A bounded grid search checks the same clearance as actual movement.
export function findRoute(start,end,valid,line){
 if(line(start,end))return [end.clone()];
 const step=.5,key=(x,z)=>`${x},${z}`,open=[],seen=new Map();
 const sx=Math.round(start.x/step),sz=Math.round(start.z/step);
 const make=(x,z,g,parent)=>({x,z,g,parent,f:g+Math.hypot(x*step-end.x,z*step-end.z)});
 for(let x=sx-1;x<=sx+1;x++)for(let z=sz-1;z<=sz+1;z++){
  const p=start.clone().set(x*step,0,z*step);if(valid(p.x,p.z)&&line(start,p)){const n=make(x,z,start.distanceTo(p),null);open.push(n);seen.set(key(x,z),n);}
 }
 let goal=null;
 for(let count=0;open.length&&count<24000;count++){
  let best=0;for(let i=1;i<open.length;i++)if(open[i].f<open[best].f)best=i;
  const n=open.splice(best,1)[0],p=start.clone().set(n.x*step,0,n.z*step);
  if(p.distanceTo(end)<1.1&&line(p,end)){goal=n;break;}
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   if(!dx&&!dz)continue;const x=n.x+dx,z=n.z+dz;if(Math.abs(x)>74||Math.abs(z)>74||!valid(x*step,z*step))continue;
   const q=p.clone().set(x*step,0,z*step);if(!line(p,q))continue;
   const g=n.g+step*Math.hypot(dx,dz),k=key(x,z);if(seen.has(k)&&seen.get(k).g<=g)continue;
   const next=make(x,z,g,n);seen.set(k,next);open.push(next);
  }
 }
 if(!goal)return [];
 const raw=[end.clone()];for(let n=goal;n;n=n.parent)raw.unshift(start.clone().set(n.x*step,0,n.z*step));
 const path=[];let anchor=start;for(let i=0;i<raw.length;){let far=i;while(far+1<raw.length&&line(anchor,raw[far+1]))far++;path.push(raw[far]);anchor=raw[far];i=far+1;}return path;
}
