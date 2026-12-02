import * as THREE from 'three';
export function createPlantGlow(scene,plants){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.2,'rgba(255,255,255,.06)');g.addColorStop(.4,'rgba(255,255,255,.5)');g.addColorStop(.7,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const map=new THREE.CanvasTexture(canvas);
 const entries=[];
 for(const plant of plants){let ancestor=plant.object,skip=false;while(ancestor){if(ancestor.userData.memoryId||!ancestor.visible)skip=true;ancestor=ancestor.parent;}if(skip)continue;
  const flower=/Flower|Puff/i.test(plant.object.name)&&!/Stem/i.test(plant.object.name),leaf=/Leaf|Grass|Reed/i.test(plant.object.name),tint=new THREE.Color(/Puff/i.test(plant.object.name)?0xfff4db:flower?0xffdf95:0xc4d5a5);
  const original=Array.isArray(plant.object.material)?plant.object.material:[plant.object.material],mats=original.map(m=>m.clone());plant.object.material=Array.isArray(plant.object.material)?mats:mats[0];
  let halo=null;if(flower){const box=new THREE.Box3().setFromObject(plant.object),size=box.getSize(new THREE.Vector3()),diameter=Math.max(size.x,size.y,size.z);if(diameter<1.5){halo=new THREE.Sprite(new THREE.SpriteMaterial({map,color:tint,transparent:true,opacity:0,depthWrite:false,depthTest:true}));halo.position.copy(box.getCenter(new THREE.Vector3()));halo.scale.setScalar(Math.max(.18,diameter*2.15));halo.raycast=()=>{};halo.visible=false;scene.add(halo);}}
  entries.push({plant,flower,leaf,tint,halo,level:0,mats:mats.map(m=>({m,color:m.emissive?.clone(),intensity:m.emissiveIntensity||0}))});
 }
 let last=0;
 return {update(time,player,night,enabled){const dt=Math.min(.05,Math.max(0,time-last));last=time;for(const e of entries){const near=Math.max(0,1-Math.hypot(player.position.x-e.plant.center.x,player.position.z-e.plant.center.z)/2);const target=enabled?night*.58+near*(1.05-night*.35):0;e.level=enabled?THREE.MathUtils.lerp(e.level,target,1-Math.exp(-dt*3)):0;const strength=e.level*(e.flower?1.05:e.leaf?.16:.035);for(const {m,color,intensity}of e.mats){if(!m.emissive)continue;m.emissive.copy(color).lerp(e.tint,Math.min(1,e.level*2));m.emissiveIntensity=intensity+strength;}if(e.halo){e.halo.visible=e.level>.01;e.halo.material.opacity=Math.min(.65,e.level*.55);}}}};
}
