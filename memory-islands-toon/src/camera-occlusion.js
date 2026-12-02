import * as THREE from 'three';
export class GentleOcclusion {
 constructor(){this.faded=new Map();this.lift=0;this.ray=new THREE.Raycaster();}
 update(focus,desired,obstacles,dt){
  const visible=obstacles.filter(o=>{let n=o;while(n){if(!n.visible)return false;n=n.parent;}return true;});
  const hitsTo=target=>{const direction=target.clone().sub(focus);this.ray.set(focus,direction.clone().normalize());this.ray.near=.35;this.ray.far=direction.length();return this.ray.intersectObjects(visible,false);};
  const initial=hitsTo(desired);
  this.lift=THREE.MathUtils.lerp(this.lift,initial.length?1.25:0,1-Math.exp(-dt*3));
  desired.y+=this.lift;
  const blocking=new Set(hitsTo(desired).map(hit=>hit.object));
  for(const object of blocking){
   if(this.faded.has(object))continue;
   const original=object.material,materials=(Array.isArray(original)?original:[original]).map(m=>{const c=m.clone();c.transparent=true;c.depthWrite=false;return c;});
   object.material=Array.isArray(original)?materials:materials[0];this.faded.set(object,{original,materials,base:(Array.isArray(original)?original:[original]).map(m=>m.opacity)});
  }
  for(const [object,entry]of this.faded){
   let restored=true;entry.materials.forEach((material,i)=>{const target=blocking.has(object)?Math.min(.2,entry.base[i]):entry.base[i];material.opacity=THREE.MathUtils.lerp(material.opacity,target,1-Math.exp(-dt*5));if(Math.abs(material.opacity-entry.base[i])>.008)restored=false;});
   if(!blocking.has(object)&&restored){object.material=entry.original;entry.materials.forEach(m=>m.dispose());this.faded.delete(object);}
  }
  return desired;
 }
 reset(){for(const [object,entry]of this.faded){object.material=entry.original;entry.materials.forEach(m=>m.dispose());}this.faded.clear();this.lift=0;}
}
