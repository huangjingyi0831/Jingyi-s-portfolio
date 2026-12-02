import assert from 'node:assert/strict';
import * as THREE from 'three';
globalThis.localStorage={getItem:()=>null};globalThis.matchMedia=()=>({matches:false});
const {paintScene}=await import('../src/toon-style.js');
const map=new THREE.Texture(),emissiveMap=new THREE.Texture();
const source=new THREE.MeshStandardMaterial({map,emissiveMap,emissive:0xffffff,emissiveIntensity:1});
const mesh=new THREE.Mesh(new THREE.BoxGeometry(),source);mesh.name='ploygon176';paintScene(mesh);
assert.equal(mesh.material.map,map);assert.equal(mesh.material.emissiveMap,emissiveMap);assert(mesh.material.emissiveIntensity<=.08);
console.log('Textured keepsakes retain both colour and emissive maps; no untextured white emission — passed');
