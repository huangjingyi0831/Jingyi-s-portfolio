import * as THREE from 'three';
export const treeFamily=name=>name.match(/^(.*?(?:Tree|Ginkgo|Pine) \d+) (?:Trunk|Crown|Blossom|Needles|Snow Layer)/i)?.[1];
export function repairTrees(world,bridges,isNavigable,distanceToSegment){
  const families=new Map(),terrain=[];
  world.traverse(mesh=>{if(!mesh.isMesh)return;
    let authored=mesh;while(authored.parent && authored!==world && !treeFamily(authored.name))authored=authored.parent;
    const key=treeFamily(authored.name);
    if(key && authored!==mesh)mesh.name=`${authored.name} Part ${mesh.id}`;if(key){if(!families.has(key))families.set(key,[]);families.get(key).push(mesh);}
    if(/Forest Floor|Forest Shelf|Frozen Lake|Snow Rise|Source Terrace|Rolling Ground|Lighthouse Hill/.test(mesh.name))terrain.push(mesh);
  });
  const ray=new THREE.Raycaster();
  const floorAt=(x,z,fallback)=>{ray.set(new THREE.Vector3(x,35,z),new THREE.Vector3(0,-1,0));return ray.intersectObjects(terrain,false)[0]?.point.y??fallback;};
  const clear=(x,z,radius)=>[[0,-17],[-17,0],[0,17],[17,0]].every(([sx,sz])=>Math.hypot(x-sx,z-sz)>radius+2) && bridges.every(([a,b])=>{const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;return distanceToSegment(x,z,a[0]-dx*2,a[1]-dz*2,b[0]+dx*2,b[1]+dz*2)>radius+1.3;});
  const reports=[];
  for(const [key,parts]of families){
    const trunk=parts.find(p=>/Trunk/.test(p.name)),crowns=parts.filter(p=>!/Trunk/.test(p.name));if(!crowns.length)continue;
    const group=new THREE.Group();group.name=`Whole ${key}`;world.add(group);group.updateWorldMatrix(true,false);parts.forEach(p=>group.attach(p));
    const canopy=new THREE.Box3();crowns.forEach(p=>canopy.expandByObject(p));
    const center=canopy.getCenter(new THREE.Vector3()),size=canopy.getSize(new THREE.Vector3());
    const old=trunk?new THREE.Box3().setFromObject(trunk):canopy.clone(),radius=Math.min(2,Math.max(size.x,size.z)*.4);
    let dx=0,dz=0;
    if(!clear(center.x,center.z,radius)){
      let found=false;for(let r=.5;r<=7&&!found;r+=.5)for(let a=0;a<32;a++){
        const x=center.x+Math.cos(a*Math.PI/16)*r,z=center.z+Math.sin(a*Math.PI/16)*r;
        if(clear(x,z,radius)&&isNavigable(x,z)){dx=x-center.x;dz=z-center.z;found=true;break;}
      }
    }
    group.position.x+=dx;group.position.z+=dz;group.updateWorldMatrix(true,true);
    const ground=floorAt(center.x+dx,center.z+dz,old.min.y);
    // Keep the authored canopy together and give it one solid, upright support.
    const canopyNow=new THREE.Box3();crowns.forEach(p=>canopyNow.expandByObject(p));
    const clearance=/Winter|Pine/i.test(key)?.75:1.05;
    const lift=Math.max(0,ground+clearance-canopyNow.min.y);
    if(lift){crowns.forEach(p=>p.position.y+=lift);group.updateWorldMatrix(true,true);canopyNow.min.y+=lift;canopyNow.max.y+=lift;}
    const bottom=ground-.06,top=canopyNow.min.y+Math.min(.7,(canopyNow.max.y-canopyNow.min.y)*.4);
    const height=Math.max(.6,top-bottom),oldSize=old.getSize(new THREE.Vector3()),width=THREE.MathUtils.clamp(Math.min(oldSize.x,oldSize.z)*.5,.11,.34);
    let stem=trunk;
    if(!stem){stem=new THREE.Mesh();stem.name=`${key} Trunk`;group.add(stem);}
    stem.geometry=new THREE.CylinderGeometry(width*.72,width,height,7);
    stem.material=new THREE.MeshStandardMaterial({color:0x80502e,roughness:1});
    stem.quaternion.identity();stem.scale.set(1,1,1);stem.position.copy(group.worldToLocal(new THREE.Vector3(center.x+dx,bottom+height/2,center.z+dz)));stem.visible=true;
    group.updateWorldMatrix(true,true);
    const finalTrunk=new THREE.Box3().setFromObject(stem);reports.push({key,gap:canopyNow.min.y-finalTrunk.max.y,groundGap:finalTrunk.min.y-ground,offset:[dx,dz]});
  }
  world.userData.treeRepair=reports;
}
