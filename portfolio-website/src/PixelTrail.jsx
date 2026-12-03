/* eslint-disable react/no-unknown-property */
import {useEffect, useMemo} from 'react';
import {Canvas, useThree} from '@react-three/fiber';
import {shaderMaterial, useTrailTexture} from '@react-three/drei';
import * as THREE from 'three';
import './PixelTrail.css';

const GooeyFilter=({id='pixel-goo',strength=2})=><svg className="goo-filter-container" aria-hidden="true">
  <defs><filter id={id}><feGaussianBlur in="SourceGraphic" stdDeviation={strength} result="blur"/><feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="atop"/></filter></defs>
</svg>;

const DotMaterial=shaderMaterial({resolution:new THREE.Vector2(),mouseTrail:null,gridSize:100,pixelColor:new THREE.Color('#63EA8E')},`
  void main(){gl_Position=vec4(position.xy,0.0,1.0);}
`,`
  uniform vec2 resolution; uniform sampler2D mouseTrail; uniform float gridSize; uniform vec3 pixelColor;
  vec2 coverUv(vec2 uv){vec2 s=resolution.xy/max(resolution.x,resolution.y);return clamp((uv-.5)*s+.5,0.,1.);}
  void main(){vec2 uv=coverUv(gl_FragCoord.xy/resolution);vec2 center=(floor(uv*gridSize)+.5)/gridSize;float trail=texture2D(mouseTrail,center).r;gl_FragColor=vec4(pixelColor,trail);}
`);
const identityEase=x=>x;

function Scene({gridSize,trailSize,maxAge,interpolate,easingFunction,pixelColor}){
  const size=useThree(s=>s.size); const viewport=useThree(s=>s.viewport);
  const material=useMemo(()=>new DotMaterial(),[]);
  useEffect(()=>()=>material.dispose(),[material]);
  useEffect(()=>{material.uniforms.pixelColor.value.set(pixelColor)},[material,pixelColor]);
  const [trail,onMove]=useTrailTexture({size:512,radius:trailSize,maxAge,interpolate:interpolate||.1,ease:easingFunction||identityEase});
  useEffect(()=>{if(!trail)return;trail.minFilter=THREE.NearestFilter;trail.magFilter=THREE.NearestFilter;trail.wrapS=THREE.ClampToEdgeWrapping;trail.wrapT=THREE.ClampToEdgeWrapping},[trail]);
  const scale=Math.max(viewport.width,viewport.height)/2;
  return <mesh scale={[scale,scale,1]} onPointerMove={onMove}><planeGeometry args={[2,2]}/><primitive object={material} attach="material" gridSize={gridSize} resolution={[size.width*viewport.dpr,size.height*viewport.dpr]} mouseTrail={trail}/></mesh>;
}

export default function PixelTrail({gridSize=36,trailSize=.07,maxAge=260,interpolate=2.4,easingFunction=identityEase,gooeyFilter={id:'portfolio-pixel-goo',strength:2},color='#63EA8E',className=''}){
  return <div className="pixel-trail-layer" aria-hidden="true">
    {gooeyFilter&&<GooeyFilter {...gooeyFilter}/>}
    <Canvas dpr={1} gl={{antialias:false,powerPreference:'low-power',alpha:true}} eventSource={document.documentElement} eventPrefix="client" className={`pixel-canvas ${className}`} style={gooeyFilter?{filter:`url(#${gooeyFilter.id})`}:undefined}>
      <Scene gridSize={gridSize} trailSize={trailSize} maxAge={maxAge} interpolate={interpolate} easingFunction={easingFunction} pixelColor={color}/>
    </Canvas>
  </div>;
}
