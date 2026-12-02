import {createSurfaceDetector,advanceSurfaceVelocity} from "./surface-motion.js";
import {createPlantGlow} from "./plant-glow.js";
import {createSkyClock} from "./sky-clock.js";
import {createDaylight} from "./daylight.js";
import {findRoute} from "./navigation.js";
import {arrivalCopy,storyCopy,memoryChapter} from "./story-copy.js";
import {GentleOcclusion} from "./camera-occlusion.js";
import {fitSummerRoad, anchorBottle} from "./summer-repair.js";
import {makeProximityLight,updateProximityLight,INTERACTION_DISTANCE} from "./proximity-light.js";
import { repairTrees } from "./tree-repair.js";
import { createIslandAudio } from "./island-audio.js";
import { displaySettings, createDisplaySettings, settingsOpen } from './display-settings.js';
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import "./style.css";
import "./cozy-ui.css";
import { icon, buttonFace } from "./ui-icons.js";
import { openKeepsakeGallery } from "./keepsake-gallery.js";
import { createRolePicker } from './role-picker.js';
import { memoryParts, portraitParts } from './memory-models.js';
import { paintScene, paintedWater, renderIllustrated, disposeIllustration } from './toon-style.js';

const app = document.querySelector("#app");

const roles = {
  stone: { name: "Stone", word: "Steady", symbol: "●", island: "Spring Island", spawn: [0, -17], scale: 0.22 },
  shell: { name: "Shell", word: "Listening", symbol: "◖", island: "Summer Island", spawn: [-17, 0], scale: 0.17 },
  pinecone: { name: "Pinecone", word: "Growing", symbol: "◆", island: "Autumn Island", spawn: [0, 17], scale: 0.16 },
  snowflake: { name: "Snowflake", word: "Light", symbol: "✣", island: "Winter Island", spawn: [17, 0], scale: 0.14 },
};

const memories = {
  spring_chime: { name: "Wind Chime", season: "Spring Island", pos: [-6.44, -23.35], story: "The mountain wind moved through the chimes without hurrying anywhere. On our graduation trip to the source of the Min River, we stood with our family and listened as the sound gently loosened the tiredness of the journey." },
  spring_bell: { name: "Wooden Bell", season: "Spring Island", pos: [2.24, -24.31], story: "The little bell on its wooden frame moved once in the wind. We stopped, looked at one another, and smiled. No one asked us to hurry. Even the valley seemed willing to wait." },
  spring_dandelion: { name: "Dandelion", season: "Spring Island", pos: [-1.42, -21.10], story: "We crouched down and watched the dandelion seeds drift away. They did not know where they would land, yet they travelled lightly. We did not chase them. We simply watched them disappear into the bright air." },
  spring_basin: { name: "Stone Water Basin", season: "Spring Island", pos: [7.71, -22.61], story: "Clear water rested in the stone basin, holding the sky and everyone who passed. A fingertip touched the surface. The reflection broke apart, then slowly became still again." },
  spring_yak: { name: "Yak", season: "Spring Island", pos: [-2.41, -23.34], story: "The yak stood quietly on the slope and sometimes lifted its head to look at us. It did not need an answer. Its slow breathing was enough company for the mountain wind." },
  summer_bicycle: { name: "Bicycle", season: "Summer Island", pos: [-20.97, -4.75], story: "The wheels turned along the road beside the sea. We did not ride quickly. Whenever we grew tired, we stopped. Sea air passed through our sleeves while the light slipped gently behind us." },
  summer_bottle: { name: "Drift Bottle", season: "Summer Island", pos: [-22.59, 0.69], story: "The bottle rested where the tide had withdrawn. Inside was not a task to finish, only a small note: “You are allowed to move slowly today.”" },
  summer_starfish: { name: "Starfish", season: "Summer Island", pos: [-22.39, 5.10], story: "A starfish appeared beneath the shallow water. We kept a little distance and watched the sea move around it. Each wave left, and each wave found its way back." },
  summer_shell: { name: "Seashell", season: "Summer Island", pos: [-23.46, 4.54], story: "We held the shell gently beside an ear and thought we could hear a faraway tide. Perhaps it was only the wind, but we were happy to listen for a while." },
  autumn_sandwich: { name: "Sandwich", season: "Autumn Island", pos: [1.08, 22.20], story: "In the golden woodland, we divided the sandwiches and shared them. A fallen leaf settled at the edge of the picnic blanket. No one rushed to brush it away." },
  autumn_squirrel: { name: "Squirrel", season: "Autumn Island", pos: [0.66, 21.69], story: "A squirrel looked out from behind a tree, then quickly hid again. We lowered our voices and continued our picnic, leaving a quiet part of the woodland for it." },
  autumn_mushroom: { name: "Mushroom", season: "Autumn Island", pos: [-0.69, 22.37], story: "Small mushrooms were hidden beneath the leaves. They did not compete for sunlight. They grew in the damp earth at a pace of their own." },
  autumn_snail: { name: "Snail", season: "Autumn Island", pos: [-2.89, 25.05], story: "The snail crossed a single leaf very slowly. It had not travelled far, but a clear silver path remained behind it. Moving slowly was still moving." },
  winter_mistletoe: { name: "Mistletoe", season: "Winter Island", pos: [15.47, -0.08], story: "A little green remained among the winter branches. We paused beneath it and looked up. The cold had not taken away every sign of growth." },
  winter_snowman: { name: "Snowman", season: "Winter Island", pos: [22.03, -3.62], story: "We added the last button to the snowman. It leaned slightly to one side, as though it were greeting us. The dog ran around it twice, leaving a joyful trail in the snow." },
  winter_dead_tree: { name: "Bare Tree", season: "Winter Island", pos: [20.93, 5.72], story: "Leafless branches reached into the blue-grey sky. The tree looked quiet, but it was keeping the strength for another season somewhere we could not see." },
  winter_scarf: { name: "Scarf", season: "Winter Island", pos: [18.16, -3.33], story: "One end of the scarf lifted in the wind. We wrapped it back into place and tucked it in for the person beside us. Warmth can begin with a very small gesture." },
  winter_mitten: { name: "Mitten", season: "Winter Island", pos: [25.20, 2.60], story: "A mitten had fallen beside the ice. We picked it up and brushed away the snow. Its pair was still waiting in a pocket; soon they would be together again." },
};

for(const [id,copy] of Object.entries(storyCopy)) Object.assign(memories[id],copy);

const islandZones = [
  { x: 0, z: 0, rx: 10.4, rz: 10.1 },
  { x: 0, z: -23, rx: 12.2, rz: 11.3 },
  { x: -23, z: 0, rx: 12.1, rz: 11.2 },
  { x: 0, z: 23, rx: 12.2, rz: 11.4 },
  { x: 23, z: 0, rx: 12.2, rz: 11.2 },
];

const bridgeSegments = [
  [[0, -6.2], [0, -14.4]], [[-6.3, 0], [-14.2, 0]], [[0, 6.3], [0, 14.3]], [[6.3, 0], [14.2, 0]],
  [[-6.2, -17.4], [-16, -6]], [[6.2, -17.4], [16, -6]],
  [[-16, 6], [-6.2, 17.4]], [[16, 6], [6.2, 17.4]],
];

const state = {
  selectedRole: null,
  started: false,
  paused: false,
  modal: null,
  nearest: null,
  collected: new Set(JSON.parse(localStorage.getItem("memory-islands-collected") || "[]")),
  sound: true,
  dogEnabled: true,
  reducedMotion: displaySettings.reduceMotion,
  cinematic: null,
  lighthousePulse: 0,
  boundaryNoticeUntil: 0,
  cameraView: 0,
  cameraAngle: 0,
  cameraDistance: 6.95,
  cameraElevation: 4.7,
};

app.innerHTML = `
  <main id="welcome" class="screen welcome">
    <div class="cloud-frame" aria-hidden="true">${Array.from({ length: 12 }, (_, index) => `<i style="--i:${index}"></i>`).join("")}</div>
    <section class="welcome-card">
      <div class="intro-step">
        <div class="welcome-copy">
          <p class="eyebrow">A gentle place to wander · Illustrated edition</p>
          <h1><span>Memory</span><span>Islands</span></h1>
          <p class="subtitle">${arrivalCopy}</p>
          <button class="secondary" id="welcome-settings">Display settings</button><button id="begin" class="primary">Begin a gentle journey <span aria-hidden="true">→</span></button>
          <div class="safety-note"><span>✦</span><p>You may pause or leave at any time. Nothing here needs to be completed.</p></div>
        </div>
        <div class="welcome-preview" aria-label="Interactive preview of the five Memory Islands">
          <canvas id="welcome-world"></canvas>
          <div class="preview-glow"></div>
          <p class="preview-hint">Drag to turn the islands</p>
        </div>
      </div>
      <div class="character-step">
        <p class="eyebrow">Choose a form · There is no wrong choice</p>
        <h2 class="step-title">Choose an object that speaks to you.</h2>
        <p class="step-copy">Let your story begin here. Your choice decides where you arrive; every island remains open to you.</p>
        <div class="character-grid">
          ${Object.entries(roles).map(([id, role]) => `<button class="character-card" data-role="${id}"><span class="character-symbol">${role.symbol}</span><span class="character-name">${role.name}</span><span class="character-word">${role.word}</span><span class="character-island">Begin on ${role.island}</span></button>`).join("")}
        </div>
      </div>
    </section>
  </main>
  <main id="game" class="screen" hidden>
    <div id="loading" class="loading"><div class="loading-box"><div>The islands are appearing beyond the clouds…</div><div class="loading-line"><span></span></div></div></div>
    <div class="game-ui">
      <div class="top-bar">
        <div class="location-pill"><span class="location-emblem" aria-hidden="true">${icon("leaf")}</span><div><small>A little wander in</small><strong id="location">Central Island</strong></div></div>
        <div class="actions">
          <button id="gallery" class="icon-button" aria-label="Find the lighthouse" title="Find the lighthouse">${buttonFace("lighthouse","Lighthouse")}</button>
          <button id="restart" class="icon-button" aria-label="Start a new journey" title="Start a new journey">${buttonFace("leaf","New journey")}</button>
          <button id="sound" class="icon-button" aria-label="Turn sound off" title="Sound">${buttonFace("sound","Sound on")}</button>
          <button id="display-settings" class="icon-button">${buttonFace("settings","Settings")}</button><button id="pause" class="icon-button" aria-label="Pause the game" title="Pause">${buttonFace("pause","Pause")}</button>
        </div>
      </div>
      <div class="controls-hint"><span>Click somewhere to wander.</span><button id="dismiss-help" aria-label="Hide help">${icon("close")}</button></div>
      <div id="interaction" class="interaction"><span>Click the glowing keepsake to remember</span></div>
      <aside id="lighthouse-welcome" class="lighthouse-welcome" aria-labelledby="lighthouse-welcome-title" hidden><h2 id="lighthouse-welcome-title">A home for your memories</h2><p>This lighthouse keeps the memories you have found on your journey. You can revisit them here, whenever you wish.</p><button id="open-lighthouse-journal" class="primary">Open journal</button></aside>
      <div id="memory-caption" class="memory-caption" role="status" aria-live="polite"></div>
      <div id="boundary-note" class="boundary-note">The water marks the edge of the safe path.</div>
      <button id="skip-lighthouse" class="skip-lighthouse" hidden>Click anywhere to skip · Esc</button>
      <div id="joystick" class="joystick"><div class="joystick-knob"></div></div>
      <div id="modal-layer" class="modal-layer"><div id="modal" class="modal"></div></div>
    </div>
  </main>
`;

const welcome = document.querySelector("#welcome");
const game = document.querySelector("#game");
const loading = document.querySelector("#loading");
const modalLayer = document.querySelector("#modal-layer");
const modal = document.querySelector("#modal");
const interaction = document.querySelector("#interaction");
const memoryCaption = document.querySelector("#memory-caption");
const gameUi = document.querySelector(".game-ui");
const boundaryNote = document.querySelector("#boundary-note");
const locationLabel = document.querySelector("#location");

let hasWandered=false;
let helpDismissed=localStorage.getItem("memory-islands-help-hidden")==="true";
const cameraOcclusion=new GentleOcclusion();
function setHelpHidden(hidden){helpDismissed=hidden;document.querySelector(".controls-hint").hidden=hidden;interaction.classList.toggle("is-visible",false);localStorage.setItem("memory-islands-help-hidden",String(hidden));}
document.querySelector("#dismiss-help").onclick=()=>setHelpHidden(true);
setHelpHidden(helpDismissed);

let animationMs = 1, pendingLighthouse = 0, modalReturnFocus = null;
const openDisplaySettings = createDisplaySettings(() => {
  state.reducedMotion = displaySettings.reduceMotion;
  if (state.reducedMotion || displaySettings.lighthouse === 'off') {
    pendingLighthouse = 0; state.cinematic = null;
    document.querySelector('#skip-lighthouse').hidden = true;
  }
}, () => {}, () => { clock?.getDelta(); },()=>state.started);
document.querySelector('#welcome-settings').onclick = openDisplaySettings;
document.querySelector('#display-settings').onclick = openDisplaySettings;

document.querySelector("#begin").addEventListener("click", () => {
  document.querySelector(".intro-step").classList.add("is-hidden");
  document.querySelector(".character-step").classList.add("is-visible");
  openRolePicker();
});
function openRolePicker() {
  const container = document.querySelector('.character-grid');
  if (container.dataset.ready) return;
  container.dataset.ready = 'true';
  createRolePicker(container, roles, (role, dogEnabled) => { state.dogEnabled = dogEnabled; start(role); });
}
document.querySelector("#pause").addEventListener("click", showPause);
document.querySelector("#gallery").addEventListener("click", showLighthouseGuide);
document.querySelector("#open-lighthouse-journal").addEventListener("click",()=>{if(Math.hypot(player.position.x,player.position.z-.45)<INTERACTION_DISTANCE)showGallery();});
document.querySelector("#restart").addEventListener("click", showRestart);
document.querySelector("#sound").addEventListener("click", toggleSound);
function skipLighthouseMoment() {
  if(!state.cinematic)return;
  state.cinematic=null;pendingLighthouse=0;state.lighthousePulse=0;
  if(lighthouseFlash)lighthouseFlash.material.opacity=0;
  document.querySelector('#skip-lighthouse').hidden=true;
}
document.querySelector('#skip-lighthouse').addEventListener('click',skipLighthouseMoment);

let renderer, scene, camera, player, dog, clock, ambientSynth, worldRoot, daylight, skyClock;
let welcomeRenderer, welcomeScene, welcomeCamera, welcomeWorld;
let lighthouseBeam, lighthouseCone, lighthouseFlash, lighthouseTarget;
const loader = new GLTFLoader();
const glows = new Map();
const clickTargets = [];
const cameraTarget = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const groundRaycaster = new THREE.Raycaster();
const navigationPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.74);
const navigationPoint = new THREE.Vector3();
const pointer = new THREE.Vector2();
const walkableMeshes = [];
const navigationMeshes = [];
const cameraObstacleMeshes = [];
const solidColliders = [];
const swayingPlants = [];
const waterSurfaces = [];
const shoreRocks = [];
const waterFoamRings = [];
const bridgeDecks = [];
const swingSeats = [];
const bottleParts = [];
const environmentLights = [];
let plantGlow;
let lastFootstep = 0;
const moveTarget = new THREE.Vector3();
const moveWaypoints = [];
const motionDirection = new THREE.Vector2();
const travelVelocity=new THREE.Vector2();
let detectSurface=()=>"land";
let hasMoveTarget = false;
let destinationMarker;
let currentMusicKey = null;
let waterNormalTexture;
const surfaceTextures = new Map();
const cameraPointer = { active: false, dragging: false, x: 0, y: 0 };
let dogLegBones = [];
let memoryPreview = null;

initWelcomePreview();

async function initWelcomePreview() {
  const canvas = document.querySelector("#welcome-world");
  if (!canvas) return;
  welcomeScene = new THREE.Scene();
  welcomeCamera = new THREE.PerspectiveCamera(35, 1, .1, 180);
  welcomeCamera.position.set(0, 67, 88);
  welcomeCamera.lookAt(0, 0, 0);
  welcomeRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  welcomeRenderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  welcomeRenderer.outputColorSpace = THREE.SRGBColorSpace;
  welcomeRenderer.toneMapping = THREE.NoToneMapping;
  welcomeScene.add(new THREE.HemisphereLight(0xfff3df, 0x8882ac, 1.05));
  const key = new THREE.DirectionalLight(0xfff6dd, 1.6);
  key.position.set(-18, 34, 25);
  welcomeScene.add(key);
  const rim = new THREE.PointLight(0xc9a7ff, 80, 100, 2);
  rim.position.set(25, 22, -20);
  welcomeScene.add(rim);

  let dragging = false;
  let lastX = 0;
  let turn = -.12;
  canvas.addEventListener("pointerdown", (event) => { dragging = true; lastX = event.clientX; canvas.setPointerCapture(event.pointerId); });
  canvas.addEventListener("pointermove", (event) => {
    if (!dragging || !welcomeWorld) return;
    turn += (event.clientX - lastX) * .008;
    lastX = event.clientX;
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointercancel", () => { dragging = false; });

  const resizePreview = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    welcomeRenderer.setSize(rect.width, rect.height, false);
    welcomeCamera.aspect = rect.width / rect.height;
    welcomeCamera.updateProjectionMatrix();
  };

  try {
    const gltf = await loader.loadAsync("/assets/models/memory-islands-world.glb");
    welcomeWorld = gltf.scene;
    welcomeWorld.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = false;
        object.receiveShadow = false;
        const previewMaterials = (Array.isArray(object.material) ? object.material : [object.material]).filter(Boolean);
        if (/Ocean|Sea Cove|Spring River|Fountain Water|Basin_Water|^平面$/i.test(object.name)
          || previewMaterials.some((material) => /Deep Sea|WaterBlue|Clear Water|Lake Ice/i.test(material.name))) object.visible = false;
      }
    });
    paintScene(welcomeWorld);
    welcomeScene.add(welcomeWorld);
  } catch (error) {
    console.error("Could not load the island preview", error);
  }

  const renderPreview = () => {
    if (state.started || !welcomeRenderer) return;
    requestAnimationFrame(renderPreview);
    resizePreview();
    if (welcomeWorld) {
      if (!dragging && !state.reducedMotion && !settingsOpen) turn += .0007;
      welcomeWorld.rotation.y += (turn - welcomeWorld.rotation.y) * .08;
    }
    renderIllustrated(welcomeRenderer,welcomeScene,welcomeCamera);
  };
  renderPreview();
}

async function start(roleId) {
  if(state.started || state.loading) return;
  state.loading=true;
  state.selectedRole = roleId;
  welcome.hidden = true;
  game.hidden = false;
  if (welcomeRenderer) {
    disposeIllustration(welcomeRenderer);
    welcomeRenderer.dispose();
    welcomeRenderer.forceContextLoss?.();
    welcomeRenderer = null;
    welcomeScene = null;
    welcomeWorld = null;
  }
  initScene();
  if (state.sound) startAmbient();
  try {
    const [worldGltf, roleGltf] = await Promise.all([
      loader.loadAsync("/assets/models/memory-islands-world.glb"),
      loader.loadAsync(`/assets/models/role-${roleId}.glb`),
    ]);
    worldRoot = worldGltf.scene;
    scene.add(worldRoot);
    prepareWorld(worldRoot);
    detectSurface=createSurfaceDetector(worldRoot,groundAt,bridgeSegments,pointSegmentDistance);
    for (const surface of walkableMeshes) {
      if (!/Step|Walkway|Memory Upper Ring|Memory Plinth|Coastal Road/i.test(surface.name)) continue;
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(surface.geometry,35), new THREE.LineBasicMaterial({color:0x59624d,transparent:true,opacity:.55}));
      edge.raycast = () => {}; surface.add(edge);
    }
    player = new THREE.Group();
    const roleModel = roleGltf.scene;
    roleModel.updateMatrixWorld(true);
    const roleBounds = new THREE.Box3().setFromObject(roleModel);
    const roleSize = roleBounds.getSize(new THREE.Vector3());
    const roleCenter = roleBounds.getCenter(new THREE.Vector3());
    const roleFit = .65 / Math.max(roleSize.x, roleSize.y, roleSize.z);
    roleModel.scale.setScalar(roleFit);
    roleModel.position.set(-roleCenter.x * roleFit, -roleBounds.min.y * roleFit, -roleCenter.z * roleFit);
    player.add(roleModel);
    const footing = new THREE.Mesh(new THREE.RingGeometry(.28,.34,32), new THREE.MeshBasicMaterial({color:0x354d54,transparent:true,opacity:.65,side:THREE.DoubleSide,depthWrite:false}));
    footing.rotation.x = -Math.PI/2; footing.position.y = -.05; player.add(footing);
    const [x, z] = roles[roleId].spawn;
    const spawnGround = groundAt(x, z);
    player.position.set(x, (spawnGround?.y ?? .9) + .12, z);
    renderer.domElement.dataset.playerPosition = `${x.toFixed(2)},${z.toFixed(2)}`;
    scene.add(player);
    prepareDog(worldGltf.scene);
    createMemoryGlows();
    createLighthouseLight();
    createEnvironmentLights();
    paintScene(scene);
    plantGlow=createPlantGlow(scene,swayingPlants);

    state.started = true;
    loading.classList.add("is-hidden");
    clock.start();
    animate();
  } catch (error) {
    state.loading=false;
    console.error(error);
    loading.innerHTML = `<div class="loading-box">The islands could not appear just now.<br><button class="secondary" onclick="location.reload()">Try again</button></div>`;
  }
}

function initScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe9bdc5);
  scene.fog = new THREE.Fog(0xe9bdc5,55,135);
  camera = new THREE.PerspectiveCamera(52, innerWidth / innerHeight, 0.08, 220);
  camera.position.set(5.2, 4.8, 7.4);
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-label", "Interactive view of the Memory Islands");
  game.prepend(renderer.domElement);
  const ambient=new THREE.HemisphereLight(0xfff5e1, 0x817f9f, .72);scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffedcf, 1.25);
  sun.position.set(-15.8, 24.7, 6.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -38;
  sun.shadow.camera.right = 38;
  sun.shadow.camera.top = 38;
  sun.shadow.camera.bottom = -38;
  sun.shadow.bias = -.00015;
  scene.add(sun);
  const fill = new THREE.SpotLight(0xffffff, 80, 130, .78, 1, 2);
  fill.position.set(-22, 49.1876, 26);
  fill.target.position.set(0, 0, 0);
  scene.add(fill.target);
  scene.add(fill);
  daylight=createDaylight(scene,ambient,sun,fill);
  skyClock=createSkyClock(()=>daylight);
  clock = new THREE.Clock(false);
  window.addEventListener("resize", resize);
  window.addEventListener("keydown", keyDown);
  renderer.domElement.addEventListener("pointerdown", beginScenePointer);
  renderer.domElement.addEventListener("pointermove", moveScenePointer);
  renderer.domElement.addEventListener("pointerup", endScenePointer);
  renderer.domElement.addEventListener("pointercancel", cancelScenePointer);
  renderer.domElement.addEventListener("wheel", onCameraWheel, { passive: false });
  createDestinationMarker();
  createNavigationLayer();
}

function createNavigationLayer() {
  const material = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false,
    side: THREE.DoubleSide,
  });

  for (const zone of islandZones) {
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(1, 64), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(zone.rx, zone.rz, 1);
    mesh.position.set(zone.x, .72, zone.z);
    mesh.userData.navigationSurface = true;
    scene.add(mesh);
    navigationMeshes.push(mesh);
  }

  for (const [start, end] of bridgeSegments) {
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(length, .08, 2.15), material);
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.position.set((start[0] + end[0]) / 2, .76, (start[1] + end[1]) / 2);
    mesh.userData.navigationSurface = true;
    scene.add(mesh);
    navigationMeshes.push(mesh);
  }
}

function prepareWorld(world) {
  world.updateMatrixWorld(true);
  // GLTFLoader sanitizes spaces in Blender names to underscores.
  world.traverse((object) => { if (!/^(COLLECTIBLE|SPAWN|Basin_|Cairn_|Dandelion_)/.test(object.name)) object.name = object.name.replaceAll('_', ' '); });
  world.traverse(o=>{if(!o.isMesh)return;let p=o.parent;while(p&&p!==world){if(/Main Cliff|Source Terrace|Beach Shelf|Forest Floor|Forest Shelf|Lighthouse Hill|Rolling Ground|Riverbank|Walkway|Memory Path|Memory Upper Ring|Memory Plinth|Dune|Step|Platform/.test(p.name)){o.name=p.name+' Surface '+o.id;break;}p=p.parent;}});
  fitSummerRoad(world);
  repairTrees(world,bridgeSegments,isNavigablePosition,pointSegmentDistance);
  world.updateMatrixWorld(true);
  const swingPivot=new THREE.Group();
  const swingBeam=world.getObjectByName('Swing Top Beam');
  const swingSeat=world.getObjectByName('Swing Seat');
  if(swingBeam && swingSeat){
    const pivot=new THREE.Box3().setFromObject(swingBeam).getCenter(new THREE.Vector3());
    world.add(swingPivot);swingPivot.position.copy(pivot);swingPivot.updateMatrixWorld(true);
    const moving=[];world.traverse(o=>{if(/^Swing (Seat|Rope)/.test(o.name))moving.push(o);});
    moving.forEach(o=>swingPivot.attach(o));
    swingSeats.push({object:swingPivot,base:swingPivot.position.clone(),rotation:swingPivot.rotation.clone(),center:pivot});
  }
  world.traverse((obj) => {
    if (!obj.isMesh) return;
    if(/^Cairn_/.test(obj.name)){obj.visible=false;return;}
    const bounds = new THREE.Box3().setFromObject(obj);
    const centre = bounds.getCenter(new THREE.Vector3());
    const blocksBridge = bridgeSegments.some(([a,b]) => {
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
      return pointSegmentDistance(centre.x,centre.z,a[0]-dx*3,a[1]-dz*3,b[0]+dx*3,b[1]+dz*3) < 2.3;
    });
    if ((/Rock|Boulder|Fence|Barrier|Woodland Rise|Snow Rise|Shrub/i.test(obj.name) && blocksBridge) || /Summer Coast Rock/i.test(obj.name)) {
      obj.visible = false;
      return;
    }
    if (/Rock|Boulder/i.test(obj.name) && centre.z < -12 && Math.abs(centre.x) < 12 && !/Shore|Basin|Cairn/i.test(obj.name)) {
      obj.visible = false;
      return;
    }
    const worldPosition = centre;
    enhanceSeasonalMaterial(obj, worldPosition);
    if (/Tree|Trunk|Rock|Boulder|Lighthouse/i.test(obj.name) && !/Ground|Floor|Cliff|Shore Rock|Edge Rock/i.test(obj.name)) cameraObstacleMeshes.push(obj);
    obj.receiveShadow = !/Dandelion.*(?:Stem|Flower|Puff)|Grass Blade|Reed/i.test(obj.name);
    obj.castShadow = !/Ocean|River|Water|Sea|Frozen|^平面$|Dandelion.*(?:Stem|Flower|Puff)|Grass Blade|Reed|Rope/i.test(obj.name);
    if (/Main Cliff|Source Terrace|Beach Shelf|Coastal Road|Forest Floor|Forest Shelf|Frozen Lake|Lighthouse Hill|Rolling Ground|Riverbank|Plank|Walkway|Memory Path|Memory Upper Ring|Memory Plinth|Dune|Step|Platform/i.test(obj.name)) {
      walkableMeshes.push(obj);
    }
    if (/Dandelion.*(?:Stem|Flower|Puff)|Coastal Grass|Grass Blade|Reed|Flower Stem/i.test(obj.name)) {
      const plantGroup = obj.name.match(/Dandelion[ _]?(\d+)/i)?.[1] || obj.name.replace(/(?:Stem|Flower|Puff).*/i, "");
      swayingPlants.push({ object: obj, center: centre.clone(), baseX: obj.rotation.x, baseZ: obj.rotation.z, phase: memoryHash(plantGroup) * .73 });
    }
    if (/Shore Rock|Edge Rock|Boulder/i.test(obj.name)) {
      const rockBox = new THREE.Box3().setFromObject(obj);
      if (!rockBox.isEmpty()) shoreRocks.push({ box: rockBox, size: rockBox.getSize(new THREE.Vector3()) });
    }
    if (/Ocean|Spring River$|Spring Source Pool|Sea Cove|Fountain Water|Basin_Water|^平面$/i.test(obj.name) && !/Frozen|Ice/i.test(obj.name)) {
      prepareWater(obj);
    }
    if (/Mountain|Trunk|Rock|Boulder|Lighthouse Tower|Fountain Basin|Bicycle|Bike|Snowman|Bench|Swing Frame|Fence|Log|Stump|ploygon/i.test(obj.name)
      && obj.name !== "ploygon144"
      && !/Snow Layer|Cairn_|COLLECTIBLE|SPAWN|Shore Rock/i.test(obj.name)) {
      const box = new THREE.Box3().setFromObject(obj);
      if (!box.isEmpty()) {
        const centre = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const inset = Math.min(.22, Math.min(size.x, size.z) * .18);
        box.min.x += inset;
        box.min.z += inset;
        box.max.x -= inset;
        box.max.z -= inset;
        if (size.x > .16 && size.z > .16 && size.y > .2 && box.min.x < box.max.x && box.min.z < box.max.z) {
          solidColliders.push({ box, centre, radius: Math.hypot(size.x, size.z) * .38 });
        }
      }
    }
  });
  for (const [a,b] of bridgeSegments) {
    const planks = walkableMeshes.filter(o => /Plank/.test(o.name)).map(o => new THREE.Box3().setFromObject(o)).filter(box => {
      const c=box.getCenter(new THREE.Vector3());
      return pointSegmentDistance(c.x,c.z,a[0],a[1],b[0],b[1]) < 1.2;
    });
    if (planks.length) bridgeDecks.push({a,b,y:Math.max(...planks.map(box=>box.max.y))+.025});
  }
  createShoreFoam();
}

function enhanceSeasonalMaterial(object, position) {
  if (/Ocean|Spring River$|Water|Sea Cove|Basin_Water|^平面$|COLLECTIBLE|SPAWN/i.test(object.name)) return;
  const season = Math.abs(position.x) < 12 && position.z < -11 ? "spring"
    : position.x < -11 && Math.abs(position.z) < 13 ? "summer"
      : Math.abs(position.x) < 13 && position.z > 11 ? "autumn"
        : position.x > 11 && Math.abs(position.z) < 13 ? "winter" : "center";
  const name = object.name;
  const isSurface = /Ground|Floor|Shelf|Terrace|Riverbank|Cliff|Road|Path|Dune|Beach|Snow Layer|Frozen Lake|Ice/i.test(name);
  const isPlant = /Tree|Trunk|Grass|Reed|Dandelion|Flower|Mushroom/i.test(name);
  if (!isSurface && !isPlant) return;
  const sources = Array.isArray(object.material) ? object.material : [object.material];
  const materials = sources.map((source) => {
    if (!source) return source;
    if (/Frozen Lake|Ice/i.test(name)) {
      const ice = new THREE.MeshPhysicalMaterial({
        color: 0xaed9e8, roughness: .13, metalness: 0, transmission: .22,
        thickness: .32, ior: 1.31, clearcoat: 1, clearcoatRoughness: .08,
        transparent: true, opacity: .94, side: source.side,
      });
      ice.normalMap = makeSurfaceTexture("ice");
      ice.normalScale = new THREE.Vector2(.08, .08);
      return ice;
    }
    const material = source.clone();
    if (isSurface) {
      const palette = {
        spring: [0x5f9462, "grass", .86],
        summer: [0xddbf87, "sand", .91],
        autumn: [0xa66d32, "forest", .88],
        winter: [0xdde8f1, "snow", .72],
        center: [0xd8d7ca, "stone", .62],
      }[season];
      material.color?.set(palette[0]);
      material.roughness = palette[2];
      material.metalness = 0;
      material.bumpMap = makeSurfaceTexture(palette[1]);
      material.map = material.bumpMap;
      material.bumpScale = palette[1] === "sand" ? .09 : .045;
      if (season === "summer" && /Road|Path|Walkway|Marble/i.test(name)) {
        material.color?.set(/Road.?Line/i.test(source.name) ? 0xf2c343 : 0x50555b);
        if(/Road.?Line/i.test(source.name)){material.map=null;material.bumpMap=null;}
        material.roughness = .92;
        if ("clearcoat" in material) material.clearcoat = .42;
      }
    } else if (isPlant) {
      if (/Trunk/i.test(name)) material.color?.multiplyScalar(.82);
      else material.color?.offsetHSL(0, .12, -.015);
      material.roughness = .9;
    }
    material.needsUpdate = true;
    return material;
  });
  object.material = Array.isArray(object.material) ? materials : materials[0];
}

function makeSurfaceTexture(kind) {
  if (surfaceTextures.has(kind)) return surfaceTextures.get(kind);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const image = context.createImageData(128, 128);
  const scale = { grass: .19, sand: .08, forest: .14, snow: .055, stone: .09, ice: .035 }[kind] || .1;
  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 128; x += 1) {
      const index = (y * 128 + x) * 4;
      const hash = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      const grain = (hash - Math.floor(hash)) * 2 - 1;
      const value = Math.round(215 + grain * (kind === "ice" ? 12 : 32));
      image.data[index] = image.data[index + 1] = image.data[index + 2] = value;
      image.data[index + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(kind === "sand" ? 13 : 8, kind === "sand" ? 13 : 8);
  surfaceTextures.set(kind, texture);
  return texture;
}

function prepareWater(object) {
  const toonMaterial=paintedWater(object);
  waterSurfaces.push({object,baseY:object.position.y,tidal:/Ocean|Sea Cove/.test(object.name),materials:[toonMaterial],phase:memoryHash(object.name),flow:[.002,.003]});
  return;
}

function configureWaterShader(material, config) {
  material.userData.waterFlow = config.flow;
  material.userData.baseRoughness = config.roughness;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = { value: 0 };
    shader.uniforms.uShallowColor = { value: new THREE.Color(config.shallow) };
    shader.uniforms.uDeepColor = { value: new THREE.Color(config.deep) };
    shader.vertexShader = `varying vec3 vWaterWorldPosition;\n${shader.vertexShader}`.replace(
      "#include <worldpos_vertex>",
      "#include <worldpos_vertex>\nvWaterWorldPosition = worldPosition.xyz;",
    );
    shader.fragmentShader = `uniform float uWaterTime;\nuniform vec3 uShallowColor;\nuniform vec3 uDeepColor;\nvarying vec3 vWaterWorldPosition;\n${shader.fragmentShader}`.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      vec2 waterP = vWaterWorldPosition.xz * 0.34;
      float broad = sin(waterP.x * 0.72 + uWaterTime * 0.38) * sin(waterP.y * 0.61 - uWaterTime * 0.29);
      float fineA = sin((waterP.x + waterP.y) * 3.7 + uWaterTime * 1.18);
      float fineB = sin((waterP.x * 1.4 - waterP.y) * 4.9 - uWaterTime * 1.43);
      float depthMix = smoothstep(-0.68, 0.76, broad + fineA * 0.12);
      float caustic = pow(max(0.0, fineA * fineB), 7.0);
      vec3 livingWater = mix(uDeepColor, uShallowColor, depthMix * 0.72);
      diffuseColor.rgb = mix(diffuseColor.rgb, livingWater, 0.76) + caustic * vec3(0.16, 0.23, 0.19);`,
    );
    material.userData.waterShader = shader;
  };
  material.customProgramCacheKey = () => `living-water-${config.deep}-${config.shallow}`;
}

function createShoreFoam() {
  const openWater = waterSurfaces.find((surface) => /Ocean|^平面$/i.test(surface.object.name));
  if (!openWater) return;
  const waterBox = new THREE.Box3().setFromObject(openWater.object);
  const waterY = waterBox.max.y + .035;
  const baseMaterial = new THREE.MeshBasicMaterial({ color: 0xdffef5, transparent: true, opacity: .17, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  let count = 0;

  const shoreGeometry = new THREE.RingGeometry(.965, 1, 128);
  for (const zone of islandZones) {
    const shore = new THREE.Mesh(shoreGeometry, baseMaterial.clone());
    shore.rotation.x = -Math.PI / 2;
    shore.position.set(zone.x, waterY, zone.z);
    shore.scale.set(zone.rx + .72, zone.rz + .72, 1);
    shore.material.opacity = .115;
    scene.add(shore);
    waterFoamRings.push({ object: shore, phase: count * .91, baseScale: shore.scale.clone(), ellipse: true });
    count += 1;
  }

  const rockGeometry = new THREE.RingGeometry(.55, .84, 32);
  for (const rock of shoreRocks) {
    if (count >= 42 || rock.box.min.y > waterY + 1.2 || rock.box.max.y < waterY - .35) continue;
    const centre = rock.box.getCenter(new THREE.Vector3());
    const size = Math.max(.48, Math.min(2.2, Math.max(rock.size.x, rock.size.z) * .72));
    const ring = new THREE.Mesh(rockGeometry, baseMaterial.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(centre.x, waterY, centre.z);
    ring.scale.setScalar(size);
    scene.add(ring);
    waterFoamRings.push({ object: ring, phase: count * .71, baseScale: size });
    count += 1;
  }
}

function makeWaterNormalTexture() {
  if (waterNormalTexture) return waterNormalTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d");
  const image = context.createImageData(256, 256);
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const index = (y * 256 + x) * 4;
      const nx = Math.sin(x * .115 + y * .041) * .31 + Math.sin(x * .037 - y * .091) * .22 + Math.sin(x * .23 + y * .19) * .08;
      const ny = Math.cos(y * .104 - x * .039) * .3 + Math.cos(x * .071 + y * .052) * .2 + Math.cos(y * .21 - x * .17) * .08;
      image.data[index] = 128 + nx * 82;
      image.data[index + 1] = 128 + ny * 82;
      image.data[index + 2] = 244;
      image.data[index + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  waterNormalTexture = new THREE.CanvasTexture(canvas);
  waterNormalTexture.wrapS = waterNormalTexture.wrapT = THREE.RepeatWrapping;
  return waterNormalTexture;
}

function createDestinationMarker() {
  destinationMarker = new THREE.Mesh(
    new THREE.RingGeometry(.16, .24, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: .76, depthWrite: false, side: THREE.DoubleSide }),
  );
  destinationMarker.rotation.x = -Math.PI / 2;
  destinationMarker.visible = false;
  scene.add(destinationMarker);
}

function prepareDog(world) {
  const source = world.getObjectByName("ploygon144");
  if (!source?.isMesh) return;
  source.visible = false;
  const geometry = source.geometry.clone();
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  const size = bounds.getSize(new THREE.Vector3());
  const root = new THREE.Bone();
  root.name = "DogRoot";
  dogLegBones = [
    ["FrontLeft", 1, 1], ["FrontRight", -1, 1],
    ["BackLeft", 1, -1], ["BackRight", -1, -1],
  ].map(([name, side, front]) => {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(side * size.x * .2, bounds.min.y + size.y * .34, front * size.z * .27);
    root.add(bone);
    return bone;
  });
  const positions = geometry.attributes.position;
  const skinIndices = new Uint16Array(positions.count * 4);
  const skinWeights = new Float32Array(positions.count * 4);
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const z = positions.getZ(index);
    let boneIndex = 0;
    if (y < bounds.min.y + size.y * .43) boneIndex = z >= 0 ? (x >= 0 ? 1 : 2) : (x >= 0 ? 3 : 4);
    skinIndices[index * 4] = boneIndex;
    skinWeights[index * 4] = 1;
  }
  geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeights, 4));
  const materials = Array.isArray(source.material) ? source.material.map((material) => material.clone()) : source.material.clone();
  const skinned = new THREE.SkinnedMesh(geometry, materials);
  skinned.castShadow = true;
  skinned.receiveShadow = true;
  skinned.add(root);
  skinned.bind(new THREE.Skeleton([root, ...dogLegBones]));
  skinned.rotation.set(0, 0, 0);
  skinned.scale.copy(source.scale);
  dog = new THREE.Group();
  dog.add(skinned);
  dog.position.set(18.4, 1.05, -1.2);
  dog.scale.multiplyScalar(.82);
  dog.visible = false;
  dog.userData.baseY = dog.position.y;
  scene.add(dog);
}

function makeGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 62);
  gradient.addColorStop(0, "rgba(255,255,224,0.98)");
  gradient.addColorStop(.25, "rgba(255,232,140,0.78)");
  gradient.addColorStop(.62, "rgba(255,208,95,0.28)");
  gradient.addColorStop(1, "rgba(255,208,95,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createMemoryGlows() {

  const targetGeometry = new THREE.SphereGeometry(1.28, 14, 10);
  for (const [id, memory] of Object.entries(memories)) {
    const previewVisuals = memoryParts(worldRoot,id);
    const modelBox = new THREE.Box3();
    previewVisuals.forEach(object=>modelBox.expandByObject(object));
    if (!modelBox.isEmpty()) { const center=modelBox.getCenter(new THREE.Vector3()); memory.pos=[center.x,center.z]; }
    const ground = groundAt(memory.pos[0],memory.pos[1]);
    const halo=makeProximityLight(scene,new THREE.Vector3(memory.pos[0],(ground?.y??.88)+.035,memory.pos[1]));
    const {ring,outer,light}=halo;

    const target = new THREE.Mesh(targetGeometry, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
    target.position.set(memory.pos[0], 1.45, memory.pos[1]);
    target.userData.memoryId = id;
    scene.add(target);
    previewVisuals.forEach(object=>{object.userData.memoryId=id;clickTargets.push(object);});
    // One shared pivot preserves the relationship between all authored pieces.
    const visual = new THREE.Group();
    visual.name = `Keepsake ${id}`;
    if(!modelBox.isEmpty())visual.position.copy(modelBox.getCenter(new THREE.Vector3()));
    scene.add(visual);visual.updateMatrixWorld(true);
    previewVisuals.forEach(object=>visual.attach(object));
    if(id==='summer_bottle' && !modelBox.isEmpty()) {
      const bottle=anchorBottle(visual,groundAt,waterSurfaces);bottleParts.push(bottle);
      const box=new THREE.Box3().setFromObject(visual),center=box.getCenter(new THREE.Vector3());
      memory.pos=[center.x,center.z];ring.position.set(center.x,box.min.y-.025,center.z);outer.position.copy(ring.position);target.position.copy(center);light.position.set(center.x,box.min.y+.6,center.z);
    }
    if(id==='winter_scarf' && !modelBox.isEmpty()) {
      // Keep the whole scarf together, upright with its lowest edge resting on the snow.
      visual.rotation.set(0,0,0);
      visual.scale.set(1,1,1);
      visual.updateWorldMatrix(true,true);
      const placed=new THREE.Box3().setFromObject(visual),center=placed.getCenter(new THREE.Vector3());
      const ground=groundAt(center.x,center.z);
      if(ground)visual.position.y+=ground.y+.035-placed.min.y;
      visual.updateWorldMatrix(true,true);
      const finalBox=new THREE.Box3().setFromObject(visual),at=finalBox.getCenter(new THREE.Vector3());
      memory.pos=[at.x,at.z];ring.position.set(at.x,(ground?.y??finalBox.min.y)+.04,at.z);outer.position.copy(ring.position);target.position.copy(at);light.position.set(at.x,ring.position.y+1.25,at.z);
    }
    glows.set(id, { ...halo, target, visual, previewVisuals, baseScale: visual?.scale.clone(), parts: previewVisuals.map(object => ({object,scale:object.scale.clone()})), popStart: 0 });
  }
}

function findMemoryVisuals(memory) {
  const matches = [];
  worldRoot?.updateMatrixWorld(true);
  worldRoot?.traverse((object) => {
    if (!object.isMesh || !object.visible || /Ground|Floor|Shelf|Terrace|River|Ocean|Water|Sea|Cliff|Rock|Tree|Trunk|Grass|Road|Path|Bridge|Plank|Lighthouse|SPAWN/i.test(object.name)) return;
    const box = new THREE.Box3().setFromObject(object);
    if (box.isEmpty()) return;
    const centre = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const distance = Math.hypot(centre.x - memory.pos[0], centre.z - memory.pos[1]);
    if (distance < 1.65 && Math.max(size.x, size.y, size.z) < 4.5) matches.push({ object, distance });
  });
  return matches.sort((a, b) => a.distance - b.distance).slice(0, 18).map((entry) => entry.object);
}

function findMemoryVisual(memory) {
  let best = null;
  let bestDistance = 3.2;
  worldRoot?.traverse((object) => {
    if (!object.isMesh || !object.visible || /Ground|Floor|Shelf|Terrace|River|Ocean|Water|Sea|Cliff|Rock|Tree|Trunk|Grass|Road|Path|Bridge|Plank|Lighthouse|SPAWN/i.test(object.name)) return;
    const box = new THREE.Box3().setFromObject(object);
    if (box.isEmpty()) return;
    const centre = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    if (Math.max(size.x, size.y, size.z) > 5.5) return;
    const distance = Math.hypot(centre.x - memory.pos[0], centre.z - memory.pos[1]);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = object;
    }
  });
  return best;
}

function createLighthouseLight() {
  lighthouseBeam = new THREE.PointLight(0xffe89b, 0.55 + state.collected.size * .3, 18, 1.5);
  lighthouseBeam.position.set(0, 8.6, .5);
  scene.add(lighthouseBeam);
  lighthouseCone = new THREE.Mesh(
    new THREE.CylinderGeometry(.25, 1.5, 12, 28, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffedb0, transparent: true, opacity: Math.min(.035 + state.collected.size * .012, .18), side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  lighthouseCone.position.set(0, 14.2, .5);
  lighthouseCone.visible = false;
  scene.add(lighthouseCone);
  lighthouseFlash = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeGlowTexture(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  lighthouseFlash.position.set(0, 8.6, .5);
  lighthouseFlash.scale.set(1, 1, 1);
  scene.add(lighthouseFlash);
  lighthouseTarget = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.35, 10, 16),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false }),
  );
  lighthouseTarget.position.set(0, 5.1, .45);
  scene.add(lighthouseTarget);
}

function keyDown(event) {
  if (settingsOpen) return;
  if(state.cinematic && ['Escape','Space','Enter'].includes(event.code)){event.preventDefault();skipLighthouseMoment();return;}
  if (state.modal && event.code === 'Tab') {
    const buttons = [...modal.querySelectorAll('button:not([disabled])')];
    const first=buttons[0],last=buttons.at(-1);
    if (event.shiftKey && document.activeElement===first) {event.preventDefault();last?.focus();}
    else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first?.focus();}
  }
  if (event.code === "Escape") state.modal ? closeModal() : showPause();
  if (event.code === "KeyE" && state.started && !state.modal && !state.paused && state.nearest) collectMemory(state.nearest);
  if (event.code === "KeyV" && state.started && !state.modal) cycleCameraView();
}

function cycleCameraView() {
  state.cameraView = (state.cameraView + 1) % 4;
  state.cameraAngle += Math.PI / 2;
}

function beginScenePointer(event) {
  if(state.sound){startAmbient();ambientSynth?.unlock();}
  if(state.cinematic && !state.modal && !settingsOpen){skipLighthouseMoment();return;}
  if (event.button !== 0 || state.modal || state.paused || state.cinematic) return;
  cameraPointer.active = true;
  cameraPointer.dragging = false;
  cameraPointer.x = event.clientX;
  cameraPointer.y = event.clientY;
  renderer.domElement.setPointerCapture?.(event.pointerId);
}

function moveScenePointer(event) {
  if (!cameraPointer.active) {
    onWorldPointerMove(event);
    return;
  }
  const dx = event.clientX - cameraPointer.x;
  const dy = event.clientY - cameraPointer.y;
  if (!cameraPointer.dragging && Math.hypot(dx, dy) > 4) cameraPointer.dragging = true;
  if (cameraPointer.dragging) {
    state.cameraAngle -= dx * .008;
    state.cameraElevation = THREE.MathUtils.clamp(state.cameraElevation + dy * .012, 3.4, 7.2);
    cameraPointer.x = event.clientX;
    cameraPointer.y = event.clientY;
    renderer.domElement.style.cursor = "grabbing";
  }
}

function endScenePointer(event) {
  if (!cameraPointer.active) return;
  const wasDragging = cameraPointer.dragging;
  cameraPointer.active = false;
  cameraPointer.dragging = false;
  renderer.domElement.releasePointerCapture?.(event.pointerId);
  renderer.domElement.style.cursor = "crosshair";
  if (!wasDragging) onWorldPointerDown(event);
}

function cancelScenePointer() {
  cameraPointer.active = false;
  cameraPointer.dragging = false;
  renderer.domElement.style.cursor = "crosshair";
}

function onCameraWheel(event) {
  if (state.modal || state.paused || state.cinematic) return;
  event.preventDefault();
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY) * .45) state.cameraAngle -= event.deltaX * .0035;
  else state.cameraDistance = THREE.MathUtils.clamp(state.cameraDistance + event.deltaY * .008, 4.8, 10.5);
}

function animate() {
  requestAnimationFrame(animate);
  if (!state.started) {
    renderIllustrated(renderer,scene,camera);
    return;
  }
  const dt = Math.min(clock.getDelta(), .04);
  const active = !state.paused && !state.modal && !settingsOpen && !document.hidden;
  ambientSynth?.tick(active,displaySettings);
  daylight?.update(dt,active&&!skyClock?.dragging,state.reducedMotion);
  skyClock?.sync();
  if (active) animationMs += dt * 1000;
  const now = animationMs;
  if (active && pendingLighthouse && now >= pendingLighthouse) { pendingLighthouse = 0; beginLighthouseCinematic(); }
  if (active && state.cinematic) updateLighthouseCinematic(now);
  if (active && !state.cinematic) {
    updateMovement(dt);
    updateNearby(dt);
    updateDog(dt);
    updateCamera(dt);
  }
  updateLighthousePulse(now);
  const t = now * .001;
  for (const [id, glow] of glows) {
    if (glow.popStart && glow.visual && glow.baseScale) {
      const progress = Math.min(1, (now - glow.popStart) / 720);
      const elastic = state.reducedMotion ? 1 : 1 + Math.sin(progress * Math.PI) * .08;
      glow.visual.scale.copy(glow.baseScale).multiplyScalar(elastic);
      if (progress >= 1) {
        glow.visual.scale.copy(glow.baseScale);
        glow.popStart = 0;
      }
    }
  }
  if (active) updateEnvironmentMotion(t);
  if (destinationMarker?.visible && !state.reducedMotion) {
    const pulse = .92 + Math.sin(t * 4) * .08;
    destinationMarker.scale.setScalar(pulse);
  }
  boundaryNote.classList.toggle("is-visible", performance.now() < state.boundaryNoticeUntil);
  renderIllustrated(renderer,scene,camera);
  renderMemoryPreview(t);
}

function updateMovement(dt) {
  if (!hasMoveTarget) {travelVelocity.set(0,0);return;}
  motionDirection.set(moveTarget.x - player.position.x, moveTarget.z - player.position.z);
  const remaining = motionDirection.length();
  if (remaining < .12) {
    if (moveWaypoints.length) {
      moveTarget.copy(moveWaypoints.shift());
    } else {
      hasMoveTarget = false;
      destinationMarker.visible = false;
    }
    return;
  }
  motionDirection.normalize();
  const surface=detectSurface(player.position.x,player.position.z);
  renderer.domElement.dataset.movementSurface=surface;
  advanceSurfaceVelocity(travelVelocity,motionDirection,remaining,surface,dt);
  const distance = Math.min(remaining, travelVelocity.length() * dt);
  if(travelVelocity.lengthSq()>.000001)motionDirection.copy(travelVelocity).normalize();
  let nextX = player.position.x + motionDirection.x * distance;
  let nextZ = player.position.z + motionDirection.y * distance;
  if (collidesAt(nextX, nextZ) || !groundAt(nextX, nextZ)) {
    const candidateAngles = [Math.PI / 6, -Math.PI / 6, Math.PI / 3, -Math.PI / 3, Math.PI / 2, -Math.PI / 2, Math.PI];
    const steers = candidateAngles.map((angle) => motionDirection.clone().rotateAround(new THREE.Vector2(), angle));
    const steer = steers.find((direction) => {
      const x = player.position.x + direction.x * distance;
      const z = player.position.z + direction.y * distance;
      return !collidesAt(x, z) && groundAt(x, z);
    });
    if (!steer) {
      hasMoveTarget = false;
      destinationMarker.visible = false;
      state.boundaryNoticeUntil = performance.now() + 1200;
      return;
    }
    travelVelocity.copy(steer).multiplyScalar(travelVelocity.length());
    nextX = player.position.x + steer.x * distance;
    nextZ = player.position.z + steer.y * distance;
  }
  const ground = groundAt(nextX, nextZ);
  if (ground) {
    hasWandered=true;
    player.position.x = nextX;
    player.position.z = nextZ;
    renderer.domElement.dataset.playerPosition = `${nextX.toFixed(2)},${nextZ.toFixed(2)}`;
    player.position.y = Math.max(ground.y + .045, THREE.MathUtils.lerp(player.position.y, ground.y + .045, 1 - Math.exp(-dt * 20)));
    playFootstep();
    const targetAngle = Math.atan2(motionDirection.x, motionDirection.y);
    player.rotation.y = lerpAngle(player.rotation.y, targetAngle, .14);
  } else {
    hasMoveTarget = false;
    destinationMarker.visible = false;
    state.boundaryNoticeUntil = performance.now() + 1400;
  }
}

function groundAt(x, z) {
  if (!isNavigablePosition(x, z)) return null;
  const deck = bridgeDecks.find(({a,b}) => pointSegmentDistance(x,z,a[0],a[1],b[0],b[1]) <= 1.075);
  if (walkableMeshes.length) {
    groundRaycaster.set(new THREE.Vector3(x, 50, z), new THREE.Vector3(0, -1, 0));
    groundRaycaster.near = 0;
    groundRaycaster.far = 100;
    const hit = groundRaycaster.intersectObjects(walkableMeshes, false)[0];
    if (hit) return new THREE.Vector3(x, Math.max(hit.point.y, deck?.y ?? -Infinity), z);
  }
  if (deck) return new THREE.Vector3(x,deck.y,z);
  const onBridge = bridgeSegments.some(([start, end]) => pointSegmentDistance(x, z, start[0], start[1], end[0], end[1]) <= 1.075);
  if (onBridge) return new THREE.Vector3(x, .62, z);
  const onIsland = islandZones.some((zone) => (((x - zone.x) / zone.rx) ** 2 + ((z - zone.z) / zone.rz) ** 2) <= 1);
  return onIsland ? new THREE.Vector3(x, .9, z) : null;
}

function isNavigablePosition(x, z) {
  const onIsland = islandZones.some((zone) => (((x - zone.x) / zone.rx) ** 2 + ((z - zone.z) / zone.rz) ** 2) <= 1);
  if (onIsland) return true;
  return bridgeSegments.some(([start, end]) => pointSegmentDistance(x, z, start[0], start[1], end[0], end[1]) <= 1.075);
}

function lineIsNavigable(a, b) {
  const distance = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.max(2, Math.ceil(distance / .04));
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps;
    const x=THREE.MathUtils.lerp(a.x,b.x,t),z=THREE.MathUtils.lerp(a.z,b.z,t);
    if (!isNavigablePosition(x,z)||collidesAt(x,z)||collidesAt(x+.04,z)||collidesAt(x-.04,z)||collidesAt(x,z+.04)||collidesAt(x,z-.04)) return false;
  }
  return true;
}

function buildNavigationPath(start, destination) {
  const flatStart=new THREE.Vector3(start.x,0,start.z),flatEnd=new THREE.Vector3(destination.x,0,destination.z);
  return findRoute(flatStart,flatEnd,(x,z)=>isNavigablePosition(x,z)&&!collidesAt(x,z),lineIsNavigable);
}

function collidesAt(x, z) {
  if (Math.hypot(x, z - .45) < 1.72) return true;
  const onBridge = bridgeSegments.some(([start, end]) => pointSegmentDistance(x, z, start[0], start[1], end[0], end[1]) <= 1.075);
  if (onBridge) return false;
  if (Math.hypot(x, z) < 8.8) return false;
  const radius = .24;
  return solidColliders.some((collider) => {
    if (Math.hypot(x - collider.centre.x, z - collider.centre.z) > collider.radius + 1.5) return false;
    return x > collider.box.min.x - radius && x < collider.box.max.x + radius
      && z > collider.box.min.z - radius && z < collider.box.max.z + radius;
  });
}

function pointSegmentDistance(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lengthSq = dx * dx + dz * dz;
  const t = lengthSq ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lengthSq)) : 0;
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

function createEnvironmentLights() {
  for(const swing of swingSeats){
    const center=swing.center.clone();center.y=(groundAt(center.x,center.z)?.y??.8)+.04;
    environmentLights.push({halo:makeProximityLight(scene,center,1),center,label:'Sway · Swing'});
  }
  const center=new THREE.Vector3(0,(groundAt(0,.45)?.y??.8)+.04,.45);
  environmentLights.push({halo:makeProximityLight(scene,center,1.6),center,label:''});

}
function updateNearby(dt) {
  document.querySelector("#lighthouse-welcome").hidden=!(state.started&&!state.modal&&!state.paused&&!state.cinematic&&Math.hypot(player.position.x,player.position.z-.45)<INTERACTION_DISTANCE);
  let nearest=null,nearestDistance=Infinity;
  for(const [id,memory]of Object.entries(memories)){
    if(state.collected.has(id))continue;
    const distance=Math.hypot(player.position.x-memory.pos[0],player.position.z-memory.pos[1]);
    if(distance<nearestDistance){nearest=id;nearestDistance=distance;}
  }
  state.nearest=nearestDistance<INTERACTION_DISTANCE?nearest:null;
  if(state.hoveredMemory && !state.collected.has(state.hoveredMemory)){
    const m=memories[state.hoveredMemory];if(m&&Math.hypot(player.position.x-m.pos[0],player.position.z-m.pos[1])<INTERACTION_DISTANCE)state.nearest=state.hoveredMemory;
  }
  for(const [id,memory]of Object.entries(memories)){
    const distance=state.collected.has(id)?Infinity:Math.hypot(player.position.x-memory.pos[0],player.position.z-memory.pos[1]);
    updateProximityLight(glows.get(id),distance,displaySettings.glow,state.reducedMotion,dt,id===state.nearest);
  }
  let hint=state.nearest?'Collect · '+memories[state.nearest].name+' · Click or E':'';
  for(const item of environmentLights){
    const distance=Math.hypot(player.position.x-item.center.x,player.position.z-item.center.z);
    updateProximityLight(item.halo,distance,displaySettings.glow,state.reducedMotion,dt);
    if(!hint&&distance<INTERACTION_DISTANCE)hint=item.label;
  }
  let closestPlant=null,plantDistance=1.5;
  for(const plant of swayingPlants){if(plant.object.userData.memoryId)continue;const distance=Math.hypot(player.position.x-plant.center.x,player.position.z-plant.center.z);if(distance<plantDistance){plantDistance=distance;closestPlant=plant;}}
  if(!hint&&closestPlant)hint='Walk nearby · Let the plants sway';
  if(hint)interaction.querySelector('span').textContent=hint;
  interaction.dataset.action=hint.split(' · ')[0].toLowerCase().replaceAll(' ','-');
  interaction.classList.toggle('is-visible',Boolean(hint)&&!helpDismissed&&hasWandered);
  const island=currentIsland(player.position.x,player.position.z);locationLabel.textContent=island.label;
  if(island.key!==currentMusicKey){currentMusicKey=island.key;ambientSynth?.setIsland(island.key);}
}

function onWorldPointerMove(event) {
  if(state.cinematic){renderer.domElement.style.cursor="pointer";return;}
  const hit = pickMemory(event);
  state.hoveredMemory = hit?.userData.memoryId || null;
  renderer.domElement.style.cursor = hit || pickLighthouse(event) ? "pointer" : "crosshair";
}

function onWorldPointerDown(event) {
  renderer.domElement.dataset.pointerReceived = "true";
  setPointer(event);raycaster.setFromCamera(pointer,camera);
  const swingHit=raycaster.intersectObjects(swingSeats.map(s=>s.object),true)[0];
  if(swingHit){const swing=swingSeats.find(s=>s.object===swingHit.object.parent);if(swing && Math.hypot(player.position.x-swing.center.x,player.position.z-swing.center.z)<INTERACTION_DISTANCE){swing.started=animationMs*.001;playActionTone('click');return;}}
  const hit = pickMemory(event);
  if (hit) {
    collectMemory(hit.userData.memoryId);
    return;
  }
  if (pickLighthouse(event)) {
    document.querySelector("#lighthouse-welcome").hidden=false;
    return;
  }
  setPointer(event);
  raycaster.setFromCamera(pointer, camera);
  const planeHit = raycaster.ray.intersectPlane(navigationPlane, navigationPoint);
  const navigableHit = Boolean(planeHit && isNavigablePosition(planeHit.x, planeHit.z));
  renderer.domElement.dataset.navigationHit = navigableHit ? "true" : "false";
  if (!navigableHit) return;
  const safeGround = groundAt(planeHit.x, planeHit.z);
  if (!safeGround) return;
  const destination = new THREE.Vector3(planeHit.x, safeGround.y, planeHit.z);
  const path = buildNavigationPath(player.position, destination);
  if (!path.length) return;
  playActionTone('click');
  renderer.domElement.dataset.pathLength = String(path.length);
  moveWaypoints.splice(0, moveWaypoints.length, ...path.slice(1));
  moveTarget.copy(path[0]);
  hasMoveTarget = true;
  destinationMarker.position.set(destination.x, destination.y + .045, destination.z);
  destinationMarker.visible = true;
}

function pickLighthouse(event) {
  if (!lighthouseTarget || !player || state.modal || state.paused || state.cinematic) return null;
  if(Math.hypot(player.position.x,player.position.z-.45)>=INTERACTION_DISTANCE)return null;
  setPointer(event);
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObject(lighthouseTarget, false)[0] || null;
}

function setPointer(event) {
  raycaster.near = 0;
  raycaster.far = Infinity;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function pickMemory(event) {
  if (!player || state.modal || state.paused || state.cinematic) return null;
  setPointer(event);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickTargets, false);
  const occluder = raycaster.intersectObject(worldRoot,true).find(hit=>{
    let node=hit.object;while(node){if(!node.visible)return false;node=node.parent;}
    return !/Ocean|River|Water|Sea Cove|平面/.test(hit.object.name);
  });
  for (const hit of hits) {
    if (occluder && occluder.distance < hit.distance-.04 && occluder.object.userData.memoryId!==hit.object.userData.memoryId) return null;
    const id = hit.object.userData.memoryId;
    if (state.collected.has(id)) continue;
    const memory = memories[id];
    if (Math.hypot(player.position.x - memory.pos[0], player.position.z - memory.pos[1]) < INTERACTION_DISTANCE) return hit.object;
  }
  return null;
}

function updateDog(dt) {
  if (!dog) return;
  const onWinter = player.position.x > 10 && Math.abs(player.position.z) < 12;
  dog.visible = onWinter && state.dogEnabled;
  if (!dog.visible) return;
  const away = dog.position.clone().sub(player.position).setY(0);
  if (away.lengthSq() < .01) away.set(1, 0, 0);
  away.normalize();
  const candidateAngles = [0, .7, -.7, 1.35, -1.35];
  let target = null;
  for (const angle of candidateAngles) {
    const direction = away.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    const candidate = player.position.clone().addScaledVector(direction, 1.58);
    if (!collidesAt(candidate.x, candidate.z) && isNavigablePosition(candidate.x, candidate.z)) {
      target = candidate;
      break;
    }
  }
  if (!target) target = dog.position.clone();
  const targetGround = groundAt(target.x, target.z);
  target.y = (targetGround?.y ?? player.position.y - .12) + .08;
  const delta = target.clone().sub(dog.position);
  const speed = delta.length();
  if (delta.length() > .25) {
    const nextDogPosition = dog.position.clone().lerp(target, Math.min(1, dt * 2.4));
    const clearance = .48;
    const clear = [[0,0],[clearance,0],[-clearance,0],[0,clearance],[0,-clearance]].every(([x,z]) =>
      !collidesAt(nextDogPosition.x+x, nextDogPosition.z+z) && isNavigablePosition(nextDogPosition.x+x, nextDogPosition.z+z));
    if (clear && nextDogPosition.distanceTo(player.position) > 1.15) dog.position.copy(nextDogPosition);
  }
  const facePlayer = player.position.clone().sub(dog.position);
  dog.rotation.y = Math.atan2(facePlayer.x, facePlayer.z);
  const gait = THREE.MathUtils.clamp((speed - .12) * 1.5, 0, 1);
  const stride = (state.reducedMotion ? 0 : Math.sin(animationMs * .012) * .36 * gait);
  dogLegBones.forEach((bone, index) => { bone.rotation.x = stride * (index % 2 ? -1 : 1); });
  const actualGround = groundAt(dog.position.x, dog.position.z);
  dog.position.y = (actualGround?.y ?? player.position.y - .12) + .08;
  dog.updateMatrixWorld(true);
  const dogBounds = new THREE.Box3().setFromObject(dog);
  dog.position.y += (actualGround?.y ?? player.position.y - .12) + .04 - dogBounds.min.y;
}

function updateCamera(dt) {
  const focus = new THREE.Vector3(player.position.x, player.position.y + .3, player.position.z);
  const angle = Math.atan2(4.2, 5.55) + state.cameraAngle;
  const offsetX = Math.sin(angle) * state.cameraDistance;
  const offsetZ = Math.cos(angle) * state.cameraDistance;
  cameraTarget.set(player.position.x + offsetX, player.position.y + state.cameraElevation, player.position.z + offsetZ);
  cameraOcclusion.update(focus,cameraTarget,cameraObstacleMeshes,dt);
  camera.position.lerp(cameraTarget, 1 - Math.pow(.002, dt));
  camera.lookAt(focus);
}

function collectMemory(id) {
  if (!id || state.collected.has(id) || state.modal || state.cinematic) return;
  const memory = memories[id];
  state.collected.add(id);
  localStorage.setItem("memory-islands-collected", JSON.stringify([...state.collected]));
  const glow = glows.get(id);
  glow.ring.visible = false;
  glow.outer.visible = false;
  glow.light.intensity = 0;
  glow.popStart = animationMs;
  renderer.domElement.style.cursor = "default";
  playCollectSound();
  if (!state.reducedMotion && displaySettings.lighthouse === 'always') pendingLighthouse = animationMs + 600;
  else state.lighthousePulse = animationMs;
  showMemoryCaption(memory, glow.previewVisuals?.length ? glow.previewVisuals : glow.visual);
}

function showMemoryCaption(memory, visual) {
  disposeMemoryPreview();
  memoryCaption.innerHTML = `<canvas class="memory-preview" aria-label="Model of ${memory.name}"></canvas><div class="memory-copy"><small>${memory.season} · ${memoryChapter(memory.season)}</small><strong>${memory.name}</strong><p>${memory.story}</p><span>A warm light has returned to the lighthouse.</span></div><button class="caption-close" aria-label="Close memory story">${icon("close")}</button>`;
  initMemoryPreview(visual);
  memoryCaption.classList.add("is-visible");
  gameUi.classList.add("has-memory-caption");
  memoryCaption.querySelector('.caption-close').onclick = () => {
    memoryCaption.classList.remove('is-visible');
    gameUi.classList.remove('has-memory-caption');
    disposeMemoryPreview();
  };
}

function initMemoryPreview(visual) {
  const canvas = memoryCaption.querySelector(".memory-preview");
  const visuals = portraitParts((Array.isArray(visual) ? visual : [visual]).filter((object) => object?.geometry));
  if (!canvas || !visuals.length) return;
  const previewRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  previewRenderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  previewRenderer.setSize(118, 106, false);
  previewRenderer.outputColorSpace = THREE.SRGBColorSpace;
  const previewScene = new THREE.Scene();
  const previewCamera = new THREE.PerspectiveCamera(32, 118 / 106, .01, 100);
  previewCamera.position.set(2.6, 1.75, 3.4);
  previewScene.add(new THREE.HemisphereLight(0xfffbef, 0x82738b, .72));
  const key = new THREE.DirectionalLight(0xffffff, 1.25);
  key.position.set(3, 5, 4);
  previewScene.add(key);
  const pivot = new THREE.Group();
  for (const source of visuals) {
    const geometry = source.geometry.clone();
    geometry.applyMatrix4(source.matrixWorld);
    const materials = Array.isArray(source.material) ? source.material.map((material) => material.clone()) : source.material.clone();
    pivot.add(new THREE.Mesh(geometry, materials));
  }
  const box = new THREE.Box3().setFromObject(pivot);
  const centre = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  pivot.children.forEach((model) => model.position.sub(centre));
  const fit = 1.65 / Math.max(size.x, size.y, size.z, .01);
  pivot.scale.setScalar(fit);
  previewScene.add(pivot);
  previewCamera.lookAt(0, 0, 0);
  memoryPreview = { renderer: previewRenderer, scene: previewScene, camera: previewCamera, pivot };
}

function renderMemoryPreview(time) {
  if (!memoryPreview || !memoryCaption.classList.contains("is-visible")) return;
  if (!state.reducedMotion) { memoryPreview.pivot.rotation.y = time * .25; memoryPreview.pivot.rotation.x = 0; }
  renderIllustrated(memoryPreview.renderer, memoryPreview.scene, memoryPreview.camera);
}

function disposeMemoryPreview() {
  if (!memoryPreview) return;
  memoryPreview.scene.traverse((object) => {
    object.geometry?.dispose?.();
    if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose?.());
    else object.material?.dispose?.();
  });
  disposeIllustration(memoryPreview.renderer);
  memoryPreview.renderer.dispose();
  memoryPreview = null;
}

function beginLighthouseCinematic() {
  document.querySelector("#lighthouse-welcome").hidden=true;
  cameraOcclusion.reset();
  document.querySelector('#skip-lighthouse').hidden = false;
  state.cinematic = {
    start: animationMs,
    from: camera.position.clone(),
    to: new THREE.Vector3(7.5, 8.4, 10.2),
    chimed: false,
  };
}

function updateLighthouseCinematic(now) {
  const cinematic = state.cinematic;
  const elapsed = now - cinematic.start;
  const progress = Math.min(1, elapsed / 1500);
  const eased = 1 - Math.pow(1 - progress, 3);
  camera.position.lerpVectors(cinematic.from, cinematic.to, eased);
  camera.lookAt(0, 5.2, .25);
  if (progress > .52 && !cinematic.chimed) {
    cinematic.chimed = true;
    state.lighthousePulse = now;
    playLighthouseChime();
  }
  if (elapsed >= 4600) {state.cinematic = null;document.querySelector('#skip-lighthouse').hidden = true;}
}

function updateLighthousePulse(now) {
  if (!displaySettings.glow || state.reducedMotion) {
    lighthouseBeam.intensity = .55; lighthouseCone.material.opacity = 0;
    lighthouseFlash.material.opacity = 0; state.lighthousePulse = 0; return;
  }
  const baseIntensity = .55 + state.collected.size * .3;
  const baseOpacity = Math.min(.035 + state.collected.size * .012, .18);
  if (!state.lighthousePulse) {
    lighthouseBeam.intensity = baseIntensity;
    lighthouseCone.material.opacity = baseOpacity;
    return;
  }
  const progress = Math.min(1, (now - state.lighthousePulse) / 2800);
  const pulse = Math.sin(progress * Math.PI) * (1 - progress * .25);
  lighthouseBeam.intensity = baseIntensity + pulse * 2;
  lighthouseCone.material.opacity = Math.min(.52, baseOpacity + pulse * .32);
  lighthouseFlash.material.opacity = pulse * .25;
  const size = 2 + pulse * 2;
  lighthouseFlash.scale.set(size, size, 1);
  if (progress >= 1) {
    state.lighthousePulse = 0;
    lighthouseFlash.material.opacity = 0;
  }
}

function updateEnvironmentMotion(time) {
  for (const swing of swingSeats) {
    const elapsed = swing.started === undefined ? 100 : time-swing.started;
    const angle=state.reducedMotion || elapsed>8 ? 0 : Math.sin(elapsed*2.4)*.22*Math.exp(-elapsed*.45);
    swing.object.position.copy(swing.base);
    swing.object.rotation.x=swing.rotation.x+angle;
  }
  for (const bottle of bottleParts) {
    const near=player?THREE.MathUtils.clamp(1-player.position.distanceTo(bottle.center)/5,0,1):0;
    bottle.object.position.copy(bottle.base);
    if(!state.reducedMotion){bottle.object.position.x+=near*.22*(.5+.5*Math.sin(time*.65));bottle.object.position.y+=.015*(1+Math.sin(time*1.4));bottle.object.rotation.z=bottle.rotation.z+.018*Math.sin(time);}
    bottle.object.updateWorldMatrix(true,true);
    const at=new THREE.Box3().setFromObject(bottle.object).getCenter(new THREE.Vector3());
    memories.summer_bottle.pos=[at.x,at.z];const glow=glows.get('summer_bottle');if(glow){glow.ring.position.x=glow.outer.position.x=glow.light.position.x=at.x;glow.ring.position.z=glow.outer.position.z=glow.light.position.z=at.z;glow.target.position.copy(at);}
  }
  plantGlow?.update(time,player,daylight?.night||0,displaySettings.glow);
  for (const water of waterSurfaces) {
    if(water.tidal)water.object.position.y=water.baseY+(state.reducedMotion?0:.055*(1+Math.sin(time*.12))+.025*(1+Math.sin(time*.071+1.7)));
    for (const material of water.materials) {
      if(material.userData.paintTime)material.userData.paintTime.value=state.reducedMotion?0:time;
      if (!material) continue;
      const irregularTime=time*.3+Math.sin(time*.11+water.phase)*.55;
      const [flowX, flowY] = water.flow;
      if (material.normalMap && !state.reducedMotion) {
        material.normalMap.offset.x = (irregularTime * flowX + water.phase * .03) % 1;
        material.normalMap.offset.y = (irregularTime * flowY + water.phase * .02) % 1;
      }
      if (material.clearcoatNormalMap && !state.reducedMotion) {
        material.clearcoatNormalMap.offset.x = (-time * flowY * .72 + water.phase * .015) % 1;
        material.clearcoatNormalMap.offset.y = (time * flowX * .55 + water.phase * .011) % 1;
      }
      if (material.userData.waterShader) material.userData.waterShader.uniforms.uWaterTime.value = irregularTime;
      if ("roughness" in material && !state.reducedMotion) {
        material.roughness = THREE.MathUtils.clamp(material.userData.baseRoughness + Math.sin(time * .55 + water.phase) * .018, .045, .2);
      }
    }
  }
  for (const foam of waterFoamRings) {
    const pulse = state.reducedMotion ? 1 : 1 + Math.sin(time * 1.45 + foam.phase) * .1;
    if (foam.ellipse) foam.object.scale.set(foam.baseScale.x * pulse, foam.baseScale.y * pulse, 1);
    else foam.object.scale.setScalar(foam.baseScale * pulse);
    foam.object.material.opacity = state.reducedMotion ? .14 : .12 + Math.sin(time * 1.2 + foam.phase) * .055;
    foam.object.rotation.z += state.reducedMotion ? 0 : .0016;
  }
}

function showRestart() {
  state.paused = true;
  showModal(`<div class="rest-emblem" aria-hidden="true">${icon("leaf")}</div><p class="season">A NEW JOURNEY</p><h2>Begin again?</h2><p class="story-text">This will clear your collected memories and return you to character selection. Your current progress cannot be restored.</p><div class="modal-actions"><button class="primary" data-cancel-restart>Keep exploring</button><button class="secondary" data-confirm-restart>Clear progress and start again</button></div>`);
  modal.querySelector("[data-cancel-restart]").addEventListener("click", closeModal);
  modal.querySelector("[data-confirm-restart]").addEventListener("click", () => {
    localStorage.removeItem("memory-islands-collected");
    sessionStorage.setItem("memory-islands-select-role", "true");
    location.reload();
  });
}

if (sessionStorage.getItem("memory-islands-select-role") === "true") {
  sessionStorage.removeItem("memory-islands-select-role");
  document.querySelector(".intro-step").classList.add("is-hidden");
  document.querySelector(".character-step").classList.add("is-visible");
  openRolePicker();
}

function showPause() {
  state.paused = true;
  showModal(`<div class="rest-emblem" aria-hidden="true">${icon("heart")}</div><p class="season">A LITTLE BREATHING SPACE</p><h2>Rest here for a moment</h2><p class="story-text">The islands will wait quietly for you. Continue when you are ready, adjust the sound, or leave safely.</p><div class="modal-actions"><button class="primary" data-resume>Continue exploring</button><button class="secondary" data-help>${helpDismissed?"Show hints":"Hide hints"}</button><button class="secondary" data-display>Display settings</button><button class="secondary" data-sound>${state.sound ? "Turn sound off" : "Turn sound on"}</button><button class="secondary" data-restart>Start a new journey</button><button class="secondary" data-exit>Leave the game</button></div>`);
}

function showLighthouseGuide() {
  state.paused=true;
  showModal(`<div class="rest-emblem">${icon('lighthouse')}</div><p class="season">A LIGHT TO COME HOME TO</p><h2>Find the lighthouse</h2><p class="story-text">The wooden bridges lead to the central island. Walk close to the lighthouse to discover where your memories are kept. Then choose Open journal to revisit them.</p><div class="modal-actions"><button class="primary" data-walk-home>Walk to the lighthouse</button><button class="secondary" data-resume>Keep wandering</button></div>`);
  modal.querySelector('[data-walk-home]').onclick=()=>{
    const ground=groundAt(0,3.6),destination=new THREE.Vector3(0,ground?.y??.8,3.6);
    const path=buildNavigationPath(player.position,destination);
    if(!path.length){modal.querySelector('.story-text').textContent='Follow a wooden bridge towards the central island, then choose Open journal beside the lighthouse to read your memories.';return;}
    closeModal();moveWaypoints.splice(0,moveWaypoints.length,...path.slice(1));moveTarget.copy(path[0]);hasMoveTarget=true;
    destinationMarker.position.copy(destination).add(new THREE.Vector3(0,.045,0));destinationMarker.visible=true;
  };
}

function showGallery() {
  document.querySelector("#lighthouse-welcome").hidden=true;
  state.paused = true;
  openKeepsakeGallery({modal,memories,collected:state.collected,glows,showModal});
}

function showModal(html) {
  document.querySelector("#lighthouse-welcome").hidden=true;
  modal.classList.remove("keepsake-journal");
  if (!state.modal) modalReturnFocus = document.activeElement;
  modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
  state.modal = true;
  modal.innerHTML = html;
  const title = modal.querySelector('h2'); if(title){title.id='game-dialog-title';modal.setAttribute('aria-labelledby',title.id);}
  modal.querySelectorAll('[data-memory]').forEach(button=>button.addEventListener('click',()=>{
    const id=button.dataset.memory;closeModal();showMemoryCaption(memories[id],glows.get(id).previewVisuals);
  }));
  modalLayer.classList.add("is-visible");
  modal.querySelector("[data-close]")?.addEventListener("click", closeModal);
  modal.querySelector("[data-resume]")?.addEventListener("click", closeModal);
  modal.querySelector("[data-gallery]")?.addEventListener("click", showGallery);
  modal.querySelector("[data-help]")?.addEventListener("click",()=>{setHelpHidden(!helpDismissed);showPause();});
  modal.querySelector("[data-display]")?.addEventListener("click", openDisplaySettings);
  modal.querySelector("[data-sound]")?.addEventListener("click", () => { toggleSound(); showPause(); });
  modal.querySelector("[data-restart]")?.addEventListener("click",showRestart);
  modal.querySelector("[data-exit]")?.addEventListener("click", () => location.reload());
  modal.querySelector("button")?.focus();
}

function closeModal() {
  state.modal = null;
  state.paused = false;
  state.cinematic = null;
  document.querySelector('#skip-lighthouse').hidden = true;
  modalLayer.classList.remove("is-visible");
  modalReturnFocus?.focus();
  clock.getDelta();
}

function toggleSound() {
  state.sound = !state.sound;
  const soundButton = document.querySelector("#sound");
  soundButton.innerHTML = buttonFace(state.sound ? "sound" : "mute",state.sound ? "Sound on" : "Sound off");
  soundButton.setAttribute("aria-label", state.sound ? "Turn sound off" : "Turn sound on");
  if (state.sound) startAmbient(); else stopAmbient();
}

function startAmbient() {
  if (!ambientSynth) { ambientSynth=createIslandAudio();ambientSynth?.setIsland(currentMusicKey||'center'); }
  ambientSynth?.setEnabled(state.sound);ambientSynth?.unlock();
}

function playLighthouseChime() {
  if (!state.sound) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  startAmbient();
  const ctx = ambientSynth?.ctx;
  if (!ctx) return;
  const start = ctx.currentTime;
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, start + index * .13);
    gain.gain.exponentialRampToValueAtTime(.055, start + index * .13 + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, start + index * .13 + .9);
    oscillator.connect(gain);
    gain.connect(ambientSynth?.effectOutput || ctx.destination);
    oscillator.start(start + index * .13);
    oscillator.stop(start + index * .13 + 1);
  });
}

function playCollectSound() {
  if (!state.sound) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  startAmbient();
  const ctx = ambientSynth?.ctx;
  if (!ctx) return;
  const start = ctx.currentTime;
  [392, 587.33].forEach((frequency, index) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, start + index * .055);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.035, start + .24 + index * .055);
    gain.gain.setValueAtTime(.0001, start + index * .055);
    gain.gain.exponentialRampToValueAtTime(.07 - index * .018, start + .025 + index * .055);
    gain.gain.exponentialRampToValueAtTime(.0001, start + .42 + index * .055);
    oscillator.connect(gain);
    gain.connect(ambientSynth?.effectOutput || ctx.destination);
    oscillator.start(start + index * .055);
    oscillator.stop(start + .46 + index * .055);
  });
}

function playActionTone(kind) {
  if(!state.sound)return;
  if(kind==='click')ambientSynth?.click();else ambientSynth?.step(kind);
}

function playFootstep() {
  const now=performance.now();
  if(now-lastFootstep<390)return;
  lastFootstep=now;playActionTone(state.selectedRole);
}

function stopAmbient() { ambientSynth?.setEnabled(false); }

function resize() {
  if (!camera || !renderer) return;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}

function currentIsland(x, z) {
  if (Math.hypot(x, z) < 10) return { key: "center", label: "Central Island · Lighthouse" };
  if (z < -10) return { key: "spring", label: "Spring Island" };
  if (x < -10) return { key: "summer", label: "Summer Island" };
  if (z > 10) return { key: "autumn", label: "Autumn Island" };
  if (x > 10) return { key: "winter", label: "Winter Island" };
  return { key: "center", label: "Between the islands" };
}

function lerpAngle(a, b, t) {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}

function memoryHash(value) {
  return [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 7;
}
