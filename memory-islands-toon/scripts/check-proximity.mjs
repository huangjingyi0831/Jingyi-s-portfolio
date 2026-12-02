import assert from 'node:assert/strict';
import * as THREE from 'three';
import {updateProximityLight,INTERACTION_DISTANCE} from '../src/proximity-light.js';
const glow={ring:{material:{color:new THREE.Color()}},outer:{material:{}},light:{},fade:0};
updateProximityLight(glow,10,true,false,.04);assert.equal(glow.ring.visible,false);assert.equal(glow.light.intensity,0);
updateProximityLight(glow,1,true,false,.04,true);assert(glow.outer.visible);assert(glow.outer.material.opacity>0&&glow.outer.material.opacity<.6);
updateProximityLight(glow,1,false,true,.04);assert.equal(glow.outer.visible,false);assert.equal(glow.light.intensity,0);assert(glow.ring.visible);
updateProximityLight(glow,INTERACTION_DISTANCE,true,false,.04);assert.equal(glow.ring.visible,false);assert.equal(glow.light.intensity,0);
console.log('Proximity: hidden at distance, soft nearby halo, static marker with glow disabled — passed');
