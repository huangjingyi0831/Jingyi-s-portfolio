import {memoryChapter} from './story-copy.js';
import * as THREE from 'three';
import { renderIllustrated, disposeIllustration } from './toon-style.js';
import { displaySettings } from './display-settings.js';
import { portraitParts } from './memory-models.js';
import { icon } from './ui-icons.js';
const pictures = new Map();
const seasonKey = memory => memory.season.split(' ')[0].toLowerCase();

// One temporary renderer produces portraits of the actual collected meshes.
// Cards stay static: no extra animation loops or permanent WebGL contexts.
function portraits(ids, glows) {
  const missing = ids.filter(id=>!pictures.has(`${displaySettings.palette}:${id}`));
  if (!missing.length) return;
  const renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(320,280);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;
  try {
    for (const id of missing) {
      const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xfff8e9,0x887c70,.72));
      const sun=new THREE.DirectionalLight(0xffffff,1.25);sun.position.set(3,5,4);scene.add(sun);
      const model=new THREE.Group();
      for(const source of portraitParts(glows.get(id)?.previewVisuals || [])) {
        if(!source.geometry) continue;
        source.updateWorldMatrix(true,false);
        const geometry=source.geometry.clone().applyMatrix4(source.matrixWorld);
        model.add(new THREE.Mesh(geometry,source.material));
      }
      if(!model.children.length) continue;
      const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
      model.children.forEach(mesh=>mesh.position.sub(center));
      model.scale.setScalar(2/Math.max(size.x,size.y,size.z,.01));scene.add(model);
      const camera=new THREE.PerspectiveCamera(32,320/280,.01,50);camera.position.set(2.8,1.8,4);camera.lookAt(0,0,0);
      renderIllustrated(renderer,scene,camera);
      pictures.set(`${displaySettings.palette}:${id}`,renderer.domElement.toDataURL('image/png'));
      model.children.forEach(mesh=>mesh.geometry.dispose());
    }
  } finally {disposeIllustration(renderer);renderer.dispose();renderer.forceContextLoss();}
}
export function openKeepsakeGallery({modal,memories,collected,glows,showModal}) {
  const ids=[...collected].filter(id=>memories[id]);
  try { portraits(ids,glows); } catch(error) { console.warn('Keepsake portraits unavailable',error); }
  const seasons=[...new Set(ids.map(id=>seasonKey(memories[id])))];
  const picture=id=>pictures.get(`${displaySettings.palette}:${id}`);
  const image=(id,detail=false)=>picture(id)?`<img class="${detail?'keepsake-portrait':'keepsake-thumb'}" src="${picture(id)}" alt="${detail?memories[id].name:''}" draggable="false">`:icon(seasonKey(memories[id]));
  showModal(`<header class="journal-heading"><div><p class="season">${icon('lighthouse')} THE LIGHTHOUSE</p><h2>Your little keepsakes</h2><p>A place for the moments you bring home.</p></div><button class="journal-close" data-close aria-label="Close the keepsake journal">${icon('close')}</button></header>${ids.length?`<div class="journal-layout"><section class="keepsake-detail" aria-label="Selected memory"></section><section class="keepsake-collection" aria-label="Collected keepsakes"><nav class="season-tabs" aria-label="Filter collected memories"><button data-season="all" aria-pressed="true">${icon('book')}<span>All memories</span></button>${seasons.map(season=>`<button data-season="${season}" aria-pressed="false">${icon(season)}<span>${season[0].toUpperCase()+season.slice(1)}</span></button>`).join('')}</nav><div class="keepsake-grid">${ids.map(id=>`<button class="keepsake-tile" data-keepsake="${id}" data-island="${seasonKey(memories[id])}" aria-pressed="false">${image(id)}<span>${memories[id].name}</span></button>`).join('')}</div><p class="journal-note">${icon('heart')} Every memory has its own place.</p></section></div>`:`<div class="journal-empty">${icon('lighthouse')}<h3>A little room for memories</h3><p>Wander wherever you feel drawn.<br>Your keepsakes will find a home here.</p></div>`}<footer class="journal-footer"><span>No hurry. Stay as long as you like.</span><button class="primary" data-resume>Back to the islands ${icon('arrow')}</button></footer>`);
  modal.classList.add('keepsake-journal');
  function select(id) {
    const memory=memories[id];
    modal.querySelector('.keepsake-detail').innerHTML=`<div class="portrait-well">${image(id,true)}</div><span class="season-ribbon ${seasonKey(memory)}">${icon(seasonKey(memory))}${memory.season}</span><h3>${memory.name}</h3><p class="memory-chapter">${memoryChapter(memory.season)}</p><p>${memory.story}</p><div class="detail-flourish" aria-hidden="true">${icon('leaf')}</div>`;
    modal.querySelectorAll('[data-keepsake]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.keepsake===id)));
  }
  modal.querySelectorAll('[data-keepsake]').forEach(button=>button.onclick=()=>select(button.dataset.keepsake));
  modal.querySelectorAll('[data-season]').forEach(button=>button.onclick=()=>{
    const season=button.dataset.season;
    modal.querySelectorAll('[data-season]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
    const visible=ids.filter(id=>season==='all'||seasonKey(memories[id])===season);
    modal.querySelectorAll('[data-keepsake]').forEach(tile=>tile.hidden=!visible.includes(tile.dataset.keepsake));
    select(visible[0]);
  });
  if(ids.length)select(ids[0]);
}
