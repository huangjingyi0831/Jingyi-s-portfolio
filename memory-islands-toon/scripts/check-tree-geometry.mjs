import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {repairTrees,treeFamily} from '../src/tree-repair.js';
const bytes=fs.readFileSync('public/assets/models/memory-islands-world.glb');
const jsonSize=bytes.readUInt32LE(12),gltf=JSON.parse(bytes.subarray(20,20+jsonSize));
const binary=bytes.subarray(28+jsonSize);
function accessor(index){
 const a=gltf.accessors[index],v=gltf.bufferViews[a.bufferView],size={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
 const info={5126:[4,'getFloat32',Float32Array],5125:[4,'getUint32',Uint32Array],5123:[2,'getUint16',Uint16Array],5121:[1,'getUint8',Uint8Array]}[a.componentType];
 const data=new info[2](a.count*size),view=new DataView(binary.buffer,binary.byteOffset,binary.byteLength),start=(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||size*info[0];
 for(let i=0;i<a.count;i++)for(let j=0;j<size;j++)data[i*size+j]=view[info[1]](start+i*stride+j*info[0],true);
 return new THREE.BufferAttribute(data,size);
}
const nodes=gltf.nodes.map(n=>{
 let object=new THREE.Group();
 if(n.mesh!==undefined){const meshes=gltf.meshes[n.mesh].primitives.map(p=>{const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',accessor(p.attributes.POSITION));if(p.indices!==undefined)geometry.setIndex(accessor(p.indices));return new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));});if(meshes.length===1)object=meshes[0];else object.add(...meshes);}
 object.name=n.name||'';if(n.translation)object.position.fromArray(n.translation);if(n.rotation)object.quaternion.fromArray(n.rotation);if(n.scale)object.scale.fromArray(n.scale);return object;
});
gltf.nodes.forEach((n,i)=>n.children?.forEach(child=>nodes[i].add(nodes[child])));
const world=new THREE.Group();gltf.scenes[gltf.scene||0].nodes.forEach(i=>world.add(nodes[i]));world.updateMatrixWorld(true);
const main=fs.readFileSync('src/main.js','utf8');
const value=name=>Function(`return ${main.match(new RegExp(`const ${name} = ([\\s\\S]*?);`))[1]}`)();
const bridges=value('bridgeSegments'),zones=value('islandZones');
const distance=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(px-ax-t*dx,pz-az-t*dz);};
const navigable=(x,z)=>zones.some(a=>((x-a.x)/a.rx)**2+((z-a.z)/a.rz)**2<=1);
repairTrees(world,bridges,navigable,distance);
const reports=world.userData.treeRepair;assert(reports.length===43);
for(const report of reports){assert(report.gap<0,`${report.key}: disconnected canopy`);assert(Math.abs(report.groundGap+.06)<.001,`${report.key}: trunk above ground`);}
let trunks=0;world.traverse(o=>{if(o.isMesh&&/Trunk/.test(o.name)&&treeFamily(o.name)){assert(o.visible);assert(new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y>.5);trunks++;}});
console.log(JSON.stringify({families:reports.length,trunks,allCanopiesConnected:true,allTrunksGrounded:true,movedWholeTrees:reports.filter(r=>r.offset.some(n=>n!==0)).length}));
export {world};
