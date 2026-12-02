import * as THREE from 'three';
// Trim road triangles that extend beyond the upper beach; project the remaining
// surface onto the authored sand, with only a small anti-z-fighting clearance.
export function fitSummerRoad(world){
  const sand=[],roads=[];
  world.traverse(object=>{
    if(/Summer Beach Shelf|Summer Dune|Summer Sand/i.test(object.name))sand.push(object);
    if(!object.isMesh)return;
    let owner=object;while(owner.parent&&owner!==world&&!/Summer Coastal Road/.test(owner.name))owner=owner.parent;
    if(/Summer Coastal Road/.test(owner.name)){if(owner!==object)object.name=`${owner.name} Part ${object.id}`;roads.push(object);}
  });
  world.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0),cache=new Map();
  function support(v){
    const key=`${v.x.toFixed(4)},${v.y.toFixed(3)},${v.z.toFixed(4)}`;
    if(cache.has(key))return cache.get(key);
    ray.set(new THREE.Vector3(v.x,30,v.z),down);
    const hit=ray.intersectObjects(sand,true).find(hit=>Math.abs(hit.point.y-v.y)<.45&&hit.face?.normal.y>.15);
    const result=hit?hit.point.y:null;cache.set(key,result);return result;
  }
  const reports=[];
  for(const road of roads){
    const source=road.geometry,index=source.index,positions=source.attributes.position,uv=source.attributes.uv;
    const inverse=road.matrixWorld.clone().invert(),out=[],tex=[],groups=[];let removed=0;
    const vertex=i=>({p:new THREE.Vector3().fromBufferAttribute(positions,i).applyMatrix4(road.matrixWorld),uv:uv?new THREE.Vector2().fromBufferAttribute(uv,i):new THREE.Vector2()});
    const midpoint=(a,b)=>({p:a.p.clone().lerp(b.p,.5),uv:a.uv.clone().lerp(b.uv,.5)});
    function triangle(a,b,c,material,depth=0){
      const edge=Math.max(a.p.distanceTo(b.p),b.p.distanceTo(c.p),c.p.distanceTo(a.p));
      if(edge>.32&&depth<8){const ab=midpoint(a,b),bc=midpoint(b,c),ca=midpoint(c,a);triangle(a,ab,ca,material,depth+1);triangle(ab,b,bc,material,depth+1);triangle(ca,bc,c,material,depth+1);triangle(ab,bc,ca,material,depth+1);return;}
      const ys=[support(a.p),support(b.p),support(c.p)];
      if(ys.some(y=>y===null)||support(a.p.clone().add(b.p).add(c.p).multiplyScalar(1/3))===null){removed++;return;}
      const start=out.length/3;
      [a,b,c].forEach((v,i)=>{const p=v.p.clone();const mat=Array.isArray(road.material)?road.material[material]:road.material;p.y=ys[i]+.024+(/Road.?Line/i.test(mat?.name||'')||v.p.y-ys[i]>.07?.006:0);p.applyMatrix4(inverse);out.push(p.x,p.y,p.z);tex.push(v.uv.x,v.uv.y);});
      const last=groups.at(-1);if(last&&last.materialIndex===material)last.count+=3;else groups.push({start,count:3,materialIndex:material});
    }
    const count=index?index.count:positions.count;
    for(let i=0;i<count;i+=3){const material=source.groups.find(g=>i>=g.start&&i<g.start+g.count)?.materialIndex||0;triangle(...[0,1,2].map(j=>vertex(index?index.getX(i+j):i+j)),material);}
    if(!out.length)throw new Error(`Road has no supported surface: ${road.name}`);
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(out,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));groups.forEach(g=>geometry.addGroup(g.start,g.count,g.materialIndex));geometry.computeVertexNormals();geometry.computeBoundingBox();road.geometry=geometry;
    reports.push({name:road.name,triangles:out.length/9,removed});
  }
  world.updateMatrixWorld(true);world.userData.roadFit=reports;return reports;
}

export function anchorBottle(visual,groundAt,waterSurfaces){
  visual.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(visual),at=box.getCenter(new THREE.Vector3());
  let support=groundAt(at.x,at.z)?.y??box.min.y;
  for(const water of waterSurfaces){
    const bounds=new THREE.Box3().setFromObject(water.object);
    if(at.x>=bounds.min.x&&at.x<=bounds.max.x&&at.z>=bounds.min.z&&at.z<=bounds.max.z)support=Math.max(support,bounds.max.y+.12);
  }
  visual.position.y+=support+.06-box.min.y;
  visual.updateWorldMatrix(true,true);
  return {object:visual,base:visual.position.clone(),rotation:visual.rotation.clone(),center:visual.position.clone()};
}
