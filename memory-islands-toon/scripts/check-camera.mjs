import assert from 'node:assert/strict';import * as THREE from 'three';import {GentleOcclusion} from '../src/camera-occlusion.js';
const material=new THREE.MeshToonMaterial(),blocker=new THREE.Mesh(new THREE.BoxGeometry(3,8,1),material);blocker.position.set(0,2,3);blocker.updateMatrixWorld(true);
const camera=new GentleOcclusion(),focus=new THREE.Vector3(),desired=new THREE.Vector3(0,3,8);
for(let i=0;i<120;i++){const result=camera.update(focus,desired.clone(),[blocker],1/60);assert.equal(result.z,8);assert(result.y>=3&&result.y<=4.25);}
assert(blocker.material.opacity<.22);assert.equal(material.opacity,1);
for(let i=0;i<120;i++)camera.update(focus,desired.clone(),[],1/60);
assert.equal(blocker.material,material);assert.equal(camera.faded.size,0);console.log('Camera: gentle lift, no zoom-in, isolated fading, full restoration — passed');
