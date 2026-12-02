import { displaySettings } from './display-settings.js';
import * as THREE from 'three';

// Three explicit lighting bands give geometry a painted, cel-shaded appearance.
const ramp = new THREE.DataTexture(new Uint8Array([110, 180, 255]), 3, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.generateMipmaps = false; ramp.needsUpdate = true;


export function paintScene(root) {
  root.traverse(object => {
    if (!object.isMesh || object.userData.toonWater) return;
    const paint = source => {
      if (!source || source.isMeshBasicMaterial || source.isShaderMaterial || source.isMeshToonMaterial) return source;

      const color = source.color?.clone() || new THREE.Color('#fff5df');
      const name=object.name;
      const flatSurface=/Ground|Floor|Shelf|Terrace|Cliff|Riverbank|Dune|Beach|Road|Path|Mountain|Rock|Tree|Trunk|Ginkgo|Pine|Plank|Walkway|Lighthouse|Snow Layer|Frozen/.test(name);
      if(/Trunk|Tree.*Branch/.test(name))color.set(0x80502e);
      else if(/Ground|Floor|Shelf|Terrace|Cliff|Riverbank|Dune|Beach|Memory Upper Ring|Memory Plinth/.test(name) && !/Road|Path/.test(name)){
        const p=new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
        color.set(p.z < -11 ? 0xa8ca79 : p.x < -11 ? 0xf2dbaa : p.z>11 ? 0xd6b480 : p.x>11 ? 0xe8edf2 : 0xc5d3a7);
        if(/Cliff/.test(name))color.set(0xd2d9cd);
      } else if(/Snow Layer|Frozen Lake/.test(name))color.set(/Frozen/.test(name)?0xafd9df:0xf0eff5);
      else if(/Ginkgo.*Crown/.test(name))color.set(0xeac066);
      const material = new THREE.MeshToonMaterial({
        name: `Painted · ${source.name}`, color, gradientMap:ramp,
        // Preserve authored maps, omit the runtime procedural noise/bump treatment.
        map:flatSurface || source.map?.isCanvasTexture ? null : source.map, vertexColors:source.vertexColors && !flatSurface,
        side:THREE.DoubleSide, transparent:source.transparent,
        opacity:source.opacity, alphaTest:source.alphaTest || 0,
        emissive:source.emissive?.clone() || new THREE.Color(0),
        emissiveMap:source.emissiveMap,
        emissiveIntensity:Math.min(source.emissiveIntensity || 0,.08),
      });
      return material;
    };
    object.material=Array.isArray(object.material)?object.material.map(paint):paint(object.material);
  });
}

export function paintedWater(object) {
  object.userData.toonWater=true;
  const material=new THREE.MeshToonMaterial({color:0x7dbfc1,gradientMap:ramp,side:THREE.DoubleSide});
  const uniforms={time:{value:0}};
  material.onBeforeCompile=shader=>{
    shader.uniforms.uPaintTime=uniforms.time;
    shader.vertexShader='varying vec3 vPaintPosition;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPaintPosition = (modelMatrix * vec4(position,1.0)).xyz;');
    shader.fragmentShader='uniform float uPaintTime; varying vec3 vPaintPosition;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=vPaintPosition.xz;
      float flow=uPaintTime*.07;
      float ribbons=sin(p.x*1.8 + sin(p.y*1.45+flow)*1.3-flow);
      float crossWave=sin(p.y*2.6-p.x*.45+flow*.67);
      float highlight=smoothstep(.975,.999,ribbons)*smoothstep(.7,.95,crossWave);
      float waterPatch=step(.15,sin(p.x*.22+sin(p.y*.31)+flow*.4));
      diffuseColor.rgb=mix(vec3(.055,.46,.52),vec3(.10,.57,.60),waterPatch);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.91,.96,.86),highlight*.22);
    `);
  };
  material.customProgramCacheKey=()=> 'storybook-water-v1';
  material.userData.paintTime=uniforms.time;
  object.material=material;
  return material;
}

const views=new WeakMap();
export function renderIllustrated(renderer, scene, camera) {
  let view=views.get(renderer);
  if(!view){
    const target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,samples:4});
    target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
    const material=new THREE.ShaderMaterial({
      uniforms:{saturation:{value:.72},picture:{value:target.texture},depth:{value:target.depthTexture},resolution:{value:new THREE.Vector2()},near:{value:.1},far:{value:220}},
      vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
      fragmentShader:`uniform float saturation; uniform sampler2D picture; uniform sampler2D depth; uniform vec2 resolution; uniform float near; uniform float far; varying vec2 vUv;
      float distanceAt(vec2 uv){float d=texture2D(depth,uv).x;return near*far/(far-d*(far-near));}
      void main(){
        vec4 colour=texture2D(picture,vUv);vec2 pixel=1.0/resolution;
        float center=distanceAt(vUv);float edge=0.0;
        edge=max(edge,abs(distanceAt(vUv+vec2(pixel.x,0.0))-center));
        edge=max(edge,abs(distanceAt(vUv-vec2(pixel.x,0.0))-center));
        edge=max(edge,abs(distanceAt(vUv+vec2(0.0,pixel.y))-center));
        edge=max(edge,abs(distanceAt(vUv-vec2(0.0,pixel.y))-center));
        float line=smoothstep(.018,.065,edge/max(center,1.0));
        vec3 ink=colour.rgb*vec3(.55,.51,.59);
        colour.rgb=mix(colour.rgb,ink,line*.12);
        float paper=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
        colour.rgb+=paper*.002;
        colour.rgb=mix(vec3(dot(colour.rgb,vec3(.2126,.7152,.0722))),colour.rgb,saturation);
        gl_FragColor=colour;
        #include <colorspace_fragment>
      }`,depthTest:false,depthWrite:false,
    });
    const screen=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);screen.add(quad);
    view={target,material,screen,camera:new THREE.Camera(),size:new THREE.Vector2(),quad};views.set(renderer,view);
  }
  view.material.uniforms.saturation.value=displaySettings.palette==='bright'?1.04:.92;
  renderer.getDrawingBufferSize(view.size);
  if(view.target.width!==view.size.x||view.target.height!==view.size.y)view.target.setSize(view.size.x,view.size.y);
  view.material.uniforms.resolution.value.copy(view.size);
  view.material.uniforms.near.value=camera.near;view.material.uniforms.far.value=camera.far;
  renderer.setRenderTarget(view.target);renderer.render(scene,camera);
  renderer.setRenderTarget(null);renderer.render(view.screen,view.camera);
}

export function disposeIllustration(renderer){const v=views.get(renderer);if(!v)return;v.target.dispose();v.target.depthTexture.dispose();v.material.dispose();v.quad.geometry.dispose();views.delete(renderer);}
