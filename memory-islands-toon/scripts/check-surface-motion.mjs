import assert from 'node:assert/strict';
import * as THREE from 'three';
import {api} from './check-navigation.mjs';
import {world} from './check-tree-geometry.mjs';
import {createSurfaceDetector,advanceSurfaceVelocity} from '../src/surface-motion.js';
const distance=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-t*dx,z-az-t*dz);};
const detect=createSurfaceDetector(world,api.groundAt,api.bridgeSegments,distance);
const counts={ice:0,water:0,land:0},examples={};
for(const center of [-23,23])for(let x=center-8;x<=center+8;x++)for(let z=-8;z<=8;z++){if(!api.groundAt(x,z)||api.collidesAt(x,z))continue;const type=detect(x,z);counts[type]++;examples[type]??=[x,z];}
assert(counts.ice>0,'Actual winter ice is recognized');assert(counts.water>0,'Actual summer water is recognized');assert(counts.land>0);
for(const [a,b]of api.bridgeSegments)assert.equal(detect((a[0]+b[0])/2,(a[1]+b[1])/2),'land');
for(const type of ['land','ice','water']){let pos=new THREE.Vector2(),v=new THREE.Vector2();for(let i=0;i<900;i++){const dir=new THREE.Vector2(10,0).sub(pos),remaining=dir.length();if(remaining<.12)break;advanceSurfaceVelocity(v,dir.normalize(),remaining,type,1/60);pos.add(v.clone().multiplyScalar(1/60));}assert(pos.distanceTo(new THREE.Vector2(10,0))<.12,`${type} reaches destination`);}
console.log(JSON.stringify({counts,examples,bridgeExclusion:true,allSurfacesReachDestination:true}));
