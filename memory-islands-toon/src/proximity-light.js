import * as THREE from 'three';
export const INTERACTION_DISTANCE=3.2;
let texture;
function softRing(){
 if(texture)return texture;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,9,64,64,64);
 gradient.addColorStop(0,'rgba(255,233,166,.18)');gradient.addColorStop(.42,'rgba(255,228,154,.08)');gradient.addColorStop(.64,'rgba(255,225,148,.3)');gradient.addColorStop(.78,'rgba(255,235,183,.32)');gradient.addColorStop(1,'rgba(255,235,183,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
 texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
export function makeProximityLight(scene,position,radius=.7){
 const ring=new THREE.Mesh(new THREE.RingGeometry(radius*.82,radius*.86,64),new THREE.MeshBasicMaterial({color:0xffe6a9,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
 const outer=new THREE.Mesh(new THREE.PlaneGeometry(radius*3.3,radius*3.3),new THREE.MeshBasicMaterial({map:softRing(),transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
 for(const object of [ring,outer]){object.rotation.x=-Math.PI/2;object.position.copy(position);object.visible=false;object.raycast=()=>{};scene.add(object);}
 outer.position.y+=.005;
 const light=new THREE.PointLight(0xffd899,0,2.5,2);light.position.copy(position).add(new THREE.Vector3(0,.5,0));scene.add(light);
 return {ring,outer,light,fade:0};
}
export function updateProximityLight(glow,distance,enabled,reducedMotion,dt,selected=false){
 const target=distance<INTERACTION_DISTANCE?THREE.MathUtils.smoothstep(INTERACTION_DISTANCE-distance,0,.9):0;
 glow.fade=reducedMotion?target:THREE.MathUtils.lerp(glow.fade||0,target,1-Math.exp(-dt*7));
 if(distance>=INTERACTION_DISTANCE)glow.fade=0;
 glow.ring.visible=glow.fade>.01;glow.outer.visible=enabled&&glow.fade>.01;
 glow.ring.material.color.set(enabled?0xffe6a9:0x4a635b);
 glow.ring.material.opacity=glow.fade*(selected?.65:.4);
 glow.pulseTime=(glow.pulseTime||0)+dt;
 const pulse=1;
 glow.outer.material.opacity=enabled?glow.fade*(selected?.55:.32)*pulse:0;
 glow.light.intensity=enabled?glow.fade*.22:0;
}
