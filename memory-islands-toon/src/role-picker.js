import { displaySettings, settingsOpen } from './display-settings.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { paintScene, renderIllustrated, disposeIllustration } from './toon-style.js';

export function createRolePicker(container, roles, onStart) {
  const ids = Object.keys(roles);
  let index = 0, model, turn = 0, dragging = false, lastX = 0, startX = 0, alive = true;
  container.innerHTML = `<div class="role-stage"><button class="role-prev" aria-label="Previous character">‹</button><canvas aria-label="Drag to rotate your character"></canvas><button class="role-next" aria-label="Next character">›</button></div><h3 class="role-title"></h3><p class="role-description"></p><p class="role-help">Swipe left or right to choose · Drag gently to rotate</p><label class="dog-choice"><input type="checkbox" checked> Invite a dog to accompany you on Winter Island</label><button class="primary role-start">Begin this journey</button>`;
  const canvas = container.querySelector('canvas');
  container.querySelector('.role-prev').onclick=()=>choose(index-1);
  container.querySelector('.role-next').onclick=()=>choose(index+1);
  container.querySelector('.role-help').textContent='Scroll or swipe to choose · Arrow keys also work · Models turn automatically';
  canvas.style.touchAction='none';
  canvas.style.width='100%';
  canvas.tabIndex=0;
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const scene = new THREE.Scene();
  const tray=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.65,.12,64),new THREE.MeshStandardMaterial({color:0xc7a679,roughness:.95}));
  tray.position.y=-1.08;scene.add(tray);
  const sand=new THREE.Mesh(new THREE.CircleGeometry(1.53,64),new THREE.MeshStandardMaterial({color:0xead3a7,roughness:1}));
  sand.rotation.x=-Math.PI/2;sand.position.y=-1.012;scene.add(sand);
  scene.add(new THREE.HemisphereLight(0xfff4df,0x84799b,1.05));
  const light = new THREE.DirectionalLight(0xfff1d7,1.65); light.position.set(3,5,4); scene.add(light);
  const camera = new THREE.PerspectiveCamera(35,1,.01,100); camera.position.set(0,1,4.2); camera.lookAt(0,0,0);
  const cache = new Map();
  async function choose(next) {
    index=(next+ids.length)%ids.length;
    const id=ids[index], role=roles[id];
    container.querySelector('.role-title').textContent=role.name;
    container.querySelector('.role-description').textContent=`${role.word} · Begin on ${role.island}`;
    if(model) scene.remove(model);
    model=null;
    const start=container.querySelector('.role-start');start.disabled=true;
    if(!cache.has(id)) cache.set(id,new GLTFLoader().loadAsync(`/assets/models/role-${id}.glb`));
    let gltf;try{gltf=await cache.get(id);}catch{cache.delete(id);container.querySelector('.role-description').textContent='This character could not load. Please choose another character and try again.';return;}
    if(!alive || ids[index]!==id) return;
    const root=new THREE.Group(), object=gltf.scene.clone(true);
    root.add(object); root.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(object), center=box.getCenter(new THREE.Vector3());
    object.position.sub(center);
    root.scale.setScalar(1.8/Math.max(...box.getSize(new THREE.Vector3()).toArray()));
    model=root; scene.add(root);paintScene(scene);
    start.disabled=false;
  }
  let wheelTotal=0,lastWheel=0,gestureUsed=false;
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    const now=performance.now();if(now-lastWheel>180){wheelTotal=0;gestureUsed=false;}lastWheel=now;
    if(gestureUsed)return;
    wheelTotal+=(Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY)*(event.deltaMode===1?16:1);
    if(Math.abs(wheelTotal)>55){choose(index+(wheelTotal>0?1:-1));wheelTotal=0;gestureUsed=true;}
  },{passive:false});
  canvas.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();choose(index+(event.key==='ArrowRight'?1:-1));}});
  canvas.onpointerdown=e=>{dragging=true;startX=lastX=e.clientX;canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(dragging)lastX=e.clientX;};
  canvas.onpointerup=e=>{dragging=false;const dx=e.clientX-startX;if(Math.abs(dx)>50) choose(index+(dx<0?1:-1));};
  canvas.onpointercancel=()=>{dragging=false;};
  container.querySelector('.role-start').onclick=()=>{if(!alive||!model)return;alive=false;container.querySelector('.role-start').disabled=true;disposeIllustration(renderer);renderer.dispose();renderer.forceContextLoss();onStart(ids[index],container.querySelector('input').checked);};
  let previousTime=performance.now();
  function frame(){if(!alive)return;requestAnimationFrame(frame);const now=performance.now(),dt=Math.min((now-previousTime)/1000,.05);previousTime=now;if(!dragging&&!displaySettings.reduceMotion&&!settingsOpen)turn+=dt*.3;const w=Math.max(1,canvas.clientWidth),h=260;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(model)model.rotation.y=turn;renderIllustrated(renderer,scene,camera);}
  choose(0);frame();
}
