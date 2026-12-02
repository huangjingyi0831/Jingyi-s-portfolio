import fs from 'node:fs';import assert from 'node:assert/strict';import * as THREE from 'three';
import {world} from './check-tree-geometry.mjs';import {findRoute} from '../src/navigation.js';import {fitSummerRoad} from '../src/summer-repair.js';
const source=fs.readFileSync('src/main.js','utf8');
const value=name=>Function(`return ${source.match(new RegExp(`const ${name} = ([\\s\\S]*?);`))[1]}`)();
const extract=name=>{const start=source.indexOf(`function ${name}(`),end=source.indexOf('\nfunction ',start+1);return source.slice(start,end);};
const names=['prepareWorld','groundAt','isNavigablePosition','lineIsNavigable','buildNavigationPath','collidesAt','pointSegmentDistance'];
const factory=Function('THREE','findRoute','fitSummerRoad',`
const bridgeSegments=${JSON.stringify(value('bridgeSegments'))},islandZones=${JSON.stringify(value('islandZones'))};
const walkableMeshes=[],solidColliders=[],cameraObstacleMeshes=[],swingSeats=[],swayingPlants=[],shoreRocks=[],bridgeDecks=[];
const groundRaycaster=new THREE.Raycaster();const repairTrees=()=>{},enhanceSeasonalMaterial=()=>{},prepareWater=()=>{},createShoreFoam=()=>{},memoryHash=()=>0;
${names.map(extract).join('\n')}
return {prepareWorld,groundAt,buildNavigationPath,collidesAt,lineIsNavigable,bridgeSegments,walkableMeshes};`);
const api=factory(THREE,findRoute,fitSummerRoad);api.prepareWorld(world);world.updateMatrixWorld(true);
const report=[];
function route(label,a,b){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),path=api.buildNavigationPath(p,q);assert(path.length,`${label}: no path`);let current=p,samples=0,maxStep=0,lastHeight=api.groundAt(p.x,p.z)?.y;for(const target of path){const n=Math.ceil(current.distanceTo(target)/.05);for(let i=1;i<=n;i++){const v=current.clone().lerp(target,i/n),g=api.groundAt(v.x,v.z);assert(g,`${label}: missing ground`);assert(!api.collidesAt(v.x,v.z),`${label}: collision`);if(lastHeight!==undefined)maxStep=Math.max(maxStep,Math.abs(g.y-lastHeight));lastHeight=g.y;samples++;}current=target;}report.push({label,samples,maxGroundStep:+maxStep.toFixed(3),passed:true});}
api.bridgeSegments.forEach(([a,b],i)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),u=[a[0]-dx/l,0,a[1]-dz/l],v=[b[0]+dx/l,0,b[1]+dz/l];route(`bridge-${i+1}-outbound`,u,v);route(`bridge-${i+1}-return`,v,u);});
route('center-steps-east-west',[7,0,0],[-7,0,0]);route('center-steps-north-south',[0,0,7],[0,0,-7]);
for(const [name,x,z]of [['spring',0,-17],['summer',-17,0],['autumn',0,17],['winter',17,0]]){route(name+'-approach',[x-1,0,z-1],[x+1,0,z+1]);route(name+'-return',[x+1,0,z+1],[x-1,0,z-1]);}
let tested=0;world.traverse(o=>{if(!o.isMesh||!/Trunk/.test(o.name)||!o.visible)return;const box=new THREE.Box3().setFromObject(o),c=box.getCenter(new THREE.Vector3()),r=Math.max(box.max.x-box.min.x,box.max.z-box.min.z)/2+.65;const a=[c.x-r,0,c.z],b=[c.x+r,0,c.z];if(api.groundAt(a[0],a[2])&&api.groundAt(b[0],b[2])&&!api.collidesAt(a[0],a[2])&&!api.collidesAt(b[0],b[2])){route(`tree-${++tested}`,a,b);}});
fs.writeFileSync('navigation-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify({routes:report.length,bridges:16,treeAreas:tested,passed:true,largestGroundStep:Math.max(...report.map(r=>r.maxGroundStep))}));
export {api};
