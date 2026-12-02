import * as THREE from 'three';
export const surfaceProfiles={land:{speed:3.25,response:20,brake:18},ice:{speed:3.8,response:3.2,brake:2.8},water:{speed:1.85,response:8,brake:8}};
export function advanceSurfaceVelocity(velocity,direction,remaining,surface,dt){const p=surfaceProfiles[surface]||surfaceProfiles.land;const speed=Math.min(p.speed,Math.sqrt(2*p.brake*Math.max(0,remaining-.04)));velocity.lerp(direction.clone().multiplyScalar(speed),1-Math.exp(-p.response*dt));return velocity;}
export function createSurfaceDetector(world,groundAt,bridges,distance){
 const meshes=[];world.traverse(o=>{if(!o.isMesh)return;let n=o,label='';while(n){label+=' '+n.name;n=n.parent;}if(/Frozen Lake|Sea Cove|Ocean/i.test(label))meshes.push({object:o,kind:/Frozen Lake/i.test(label)?'ice':'water'});});
 const ray=new THREE.Raycaster(),origin=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0);
 return (x,z)=>{if(bridges.some(([a,b])=>distance(x,z,...a,...b)<1.1))return 'land';const winter=x>11&&Math.abs(z)<13,summer=x< -11&&Math.abs(z)<13;if(!winter&&!summer)return 'land';origin.set(x,50,z);ray.set(origin,down);const hits=ray.intersectObjects(meshes.map(m=>m.object),false);const floor=groundAt(x,z);for(const hit of hits){const kind=meshes.find(m=>m.object===hit.object).kind;if(kind==='ice'&&winter&&floor&&Math.abs(floor.y-hit.point.y)<.3)return 'ice';if(kind==='water'&&summer&&floor&&floor.y<=hit.point.y+.12)return 'water';}return 'land';};
}
