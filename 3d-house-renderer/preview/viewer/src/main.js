// twinhaus viewer: isometric dollhouse with home view, room view, device state and taps.
// Behaviour spec: wiki/concepts/product-vision.md. Bridge API: viewer/BRIDGE.md.

import { Color, LinearFilter, MeshBasicMaterial, MultiplyBlending, PCFSoftShadowMap, PMREMGenerator, Raycaster, Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { BRIDGE_VERSION, emit } from "./bridge.js";
import { IsoCamera } from "./camera.js";
import { Device } from "./devices.js";

const DEFAULT_BACKGROUND = "#f4f1ec";
const TAP_MAX_MOVE_PX = 8;
const ROTATE_DEG_PER_PX = 0.35;
const DIM_AMOUNT = 0.4; // how much other rooms darken in room view
const FADED_WALL_OPACITY = 0.1;
const FACING_THRESHOLD = 0.2;
const GROUND_LIGHTMAP_FACTOR = Math.PI; // three.js applies 1/PI to lightmaps, also on MeshBasicMaterial
const GROUND_OPEN_MARGIN = 1.04; // open ground lands slightly above 1 and is clamped, hiding bake noise
const TALL_WALL = 1.6; // walls above this height fade in the home view when they face the camera
const EASE_PER_SECOND = 7;
const HOME_MARGIN = 0.35; // meters of air around the house in the home view
const ROOM_MARGIN = 0.55;
const MAX_SHADOW_LIGHTS = 3; // lit lamps that cast shadows at the same time (mobile GPU budget)
const NIGHT_LEVEL = 0.16; // share of the baked daylight that remains at setDaylight(0)

const params = new URLSearchParams(window.location.search);
const options = {
  manifest: params.get("manifest") || "../manifest.json",
  background: params.get("background") || DEFAULT_BACKGROUND,
  demo: params.get("demo") === "1",
  rotation: params.get("rotate") === "1",
  autoFocus: params.get("autofocus") !== "0",
};

const canvas = document.getElementById("twinhaus-canvas");
const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: params.get("capture") === "1" });
renderer.outputColorSpace = SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFSoftShadowMap;

const scene = new Scene();
const raycaster = new Raycaster();
const state = {
  manifest: null,
  camera: null,
  rooms: new Map(), // roomId -> { entry, meshes[], centroid }
  parts: [], // every static mesh: { mesh, roomId|null, kind, base color, dim/fade values }
  partByMesh: new Map(),
  devices: new Map(),
  focusedRoom: null,
  ground: null,
  background: null,
  houseCenter: null,
  wallRooms: new Map(), // wall node name -> centers of the rooms it borders
  daylight: 1,
  rotationEnabled: options.rotation,
  dirty: true,
  lastFrame: performance.now(),
  idleResolvers: [],
};

function setBackground(value) {
  state.background = !value || value === "transparent" ? null : new Color(value);
  if (state.background) {
    renderer.setClearColor(state.background, 1);
  } else {
    renderer.setClearColor(0x000000, 0);
  }
  updateGround();
  state.dirty = true;
}

/** The ground only shows the shadow of the house. Without a background color there is nothing to darken. */
function updateGround() {
  const ground = state.ground;
  const light = state.manifest?.house?.ground?.light;
  if (!ground || !light) return;
  ground.node.visible = Boolean(state.background) && Boolean(ground.material.lightMap);
  ground.material.color.setRGB(GROUND_OPEN_MARGIN / light[0], GROUND_OPEN_MARGIN / light[1], GROUND_OPEN_MARGIN / light[2]);
  const part = state.partByMesh.get(ground.node);
  if (part) part.baseColor.copy(ground.material.color);
}

function resize() {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);
  state.camera?.setViewport(width, height);
  state.dirty = true;
}

// --- loading -------------------------------------------------------------------

function loadGltf(loader, url) {
  return new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
}

function loadTexture(url) {
  return new Promise((resolve, reject) => new TextureLoader().load(url, resolve, undefined, reject));
}

function roomIdOf(object) {
  for (let node = object; node; node = node.parent) {
    if (node.userData?.twinhaus_kind === "room") return node.userData.roomId;
  }
  return null;
}

const GLOSS_ROUGHNESS = 0.4; // house materials at or below this roughness, and metals, reflect the surroundings

async function setupHouse(manifest, baseUrl, loader, environment) {
  const gltf = await loadGltf(loader, new URL(manifest.house.model, baseUrl).href);
  let lightMap = null;
  if (manifest.house.lightmap) {
    lightMap = await loadTexture(new URL(manifest.house.lightmap.texture, baseUrl).href);
    lightMap.flipY = false; // glTF UV convention
    lightMap.colorSpace = SRGBColorSpace;
    lightMap.channel = manifest.house.lightmap.texCoord;
    // No mipmaps: averaging across atlas islands would bleed dark texels onto edges.
    lightMap.generateMipmaps = false;
    lightMap.minFilter = LinearFilter;
  }

  gltf.scene.traverse((node) => {
    if (!node.isMesh) return;
    // A wall with several finishes is exported as a group of meshes: kind and name live on the group.
    const parentKind = node.parent?.userData?.twinhaus_kind;
    const owner = !node.userData.twinhaus_kind && parentKind && parentKind !== "room" ? node.parent : node;
    const kind = owner.userData.twinhaus_kind || "static";
    let material = node.material.clone();
    if (material.map) material.map.anisotropy = renderer.capabilities.getMaxAnisotropy(); // keeps floor patterns crisp at a flat angle
    if (kind === "window") {
      material = new MeshBasicMaterial({ color: material.color, transparent: true, opacity: material.opacity, depthWrite: false });
    } else if (kind === "ground") {
      // Shadow catcher: multiplies what is behind it by (baked light / light on open ground),
      // clamped at 1. Open ground therefore keeps the background exactly; only shadow darkens it.
      material = new MeshBasicMaterial({ color: 0xffffff, blending: MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false });
      if (lightMap && manifest.house.ground) {
        material.lightMap = lightMap;
        material.lightMapIntensity = manifest.house.lightmap.intensity * GROUND_LIGHTMAP_FACTOR;
      } else {
        node.visible = false;
      }
      state.ground = { material, node };
    } else if (lightMap) {
      if (material.roughness <= GLOSS_ROUGHNESS || material.metalness > 0.5) {
        material.envMap = environment;
        material.envMapIntensity = material.metalness > 0.5 ? 0.6 : 0.22;
      }
      material.lightMap = lightMap;
      // three.js treats the lightmap as irradiance and applies the Lambert 1/PI itself.
      material.lightMapIntensity = manifest.house.lightmap.intensity * Math.PI;
    } else {
      material.emissive = material.color.clone();
      material.emissiveIntensity = 0.75; // unlit fallback for --no-bake builds
    }
    node.material = material;
    node.castShadow = kind !== "window" && kind !== "ground";
    node.receiveShadow = kind !== "window" && kind !== "ground";
    const part = {
      mesh: node,
      kind,
      roomId: roomIdOf(node),
      baseColor: material.color.clone(),
      baseOpacity: material.opacity,
      baseLightMapIntensity: material.lightMap ? material.lightMapIntensity : 0,
      dim: 0,
      dimTarget: 0,
      fade: 1,
      fadeTarget: 1,
      center: null,
    };
    state.parts.push(part);
    part.name = owner.name;
    state.partByMesh.set(node, part);
  });
  scene.add(gltf.scene);
  gltf.scene.updateMatrixWorld(true);

  for (const part of state.parts) {
    part.mesh.geometry.computeBoundingBox();
    part.center = part.mesh.geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(part.mesh.matrixWorld);
    part.top = part.mesh.geometry.boundingBox.max.clone().applyMatrix4(part.mesh.matrixWorld).y;
  }
  const bounds = manifest.house.bounds;
  state.houseCenter = new Vector3((bounds.min[0] + bounds.max[0]) / 2, 0, (bounds.min[2] + bounds.max[2]) / 2);
  updateGround();
  for (const entry of manifest.rooms) {
    const target = new Vector3().fromArray(entry.camera.target);
    state.rooms.set(entry.id, { entry, centroid: target, walls: new Set(entry.walls) });
    for (const wall of entry.walls) {
      if (!state.wallRooms.has(wall)) state.wallRooms.set(wall, []);
      state.wallRooms.get(wall).push(target);
    }
  }
}

function createEnvironment() {
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return environment;
}

async function setupDevices(manifest, baseUrl, loader, environment) {
  const models = new Map();
  for (const entry of manifest.devices) {
    if (!models.has(entry.model)) {
      models.set(entry.model, loadGltf(loader, new URL(entry.model, baseUrl).href));
    }
  }
  for (const entry of manifest.devices) {
    const gltf = await models.get(entry.model);
    const device = new Device(entry, gltf.scene, environment);
    device.refresh();
    scene.add(...device.objects());
    state.devices.set(entry.id, device);
  }
}

// --- room focus, dimming, wall fading -------------------------------------------

function updateTargets() {
  const focused = state.focusedRoom ? state.rooms.get(state.focusedRoom) : null;
  const toCamera = state.camera.direction();
  const flat = new Vector2(toCamera.x, toCamera.z).normalize();
  const offset = new Vector2();
  for (const part of state.parts) {
    part.dimTarget = 0;
    part.fadeTarget = 1;
    if (part.kind === "ground") continue;
    if (!focused) {
      // Home view: a full-height wall between the camera and the house would hide the rooms
      // (only happens after rotating away from the default corner).
      const inside = state.wallRooms.get(part.name);
      if ((part.kind === "wall" || part.kind === "window") && part.top > TALL_WALL && inside?.length === 1) {
        // An outer wall hides its room when the camera looks at it from outside.
        offset.set(part.center.x - inside[0].x, part.center.z - inside[0].z);
        if (offset.lengthSq() > 1e-6 && offset.normalize().dot(flat) > FACING_THRESHOLD) part.fadeTarget = FADED_WALL_OPACITY;
      }
      continue;
    }
    const isBoundary = part.kind === "wall" || part.kind === "window" || part.kind === "threshold";
    if (isBoundary) {
      const borders = focused.walls.has(part.name);
      part.dimTarget = borders ? 0 : 1;
      if (borders && part.kind !== "threshold") {
        // A wall between the room and the camera hides the room: fade it out.
        offset.set(part.center.x - focused.centroid.x, part.center.z - focused.centroid.z);
        if (offset.lengthSq() > 1e-6 && offset.normalize().dot(flat) > FACING_THRESHOLD) part.fadeTarget = FADED_WALL_OPACITY;
      }
    } else {
      part.dimTarget = part.roomId === state.focusedRoom ? 0 : 1;
    }
  }
  for (const device of state.devices.values()) {
    device.dimTarget = focused && device.roomId !== state.focusedRoom ? 1 : 0;
  }
}

function applyPart(part) {
  const material = part.mesh.material;
  const brightness = 1 - DIM_AMOUNT * part.dim;
  material.color.copy(part.baseColor).multiplyScalar(brightness);
  if (material.lightMap) material.lightMapIntensity = part.baseLightMapIntensity * (NIGHT_LEVEL + (1 - NIGHT_LEVEL) * state.daylight);
  const opacity = part.baseOpacity * part.fade;
  const transparent = opacity < 0.995;
  if (material.transparent !== transparent) {
    material.transparent = transparent;
    material.needsUpdate = true;
  }
  material.opacity = opacity;
  material.depthWrite = !transparent;
  part.mesh.renderOrder = transparent ? 5 : 0;
}

function easeValues(dt) {
  const k = 1 - Math.exp(-EASE_PER_SECOND * dt);
  let moving = false;
  const step = (current, target) => {
    if (Math.abs(target - current) < 0.002) return target;
    moving = true;
    return current + (target - current) * k;
  };
  for (const part of state.parts) {
    const dim = step(part.dim, part.dimTarget);
    const fade = step(part.fade, part.fadeTarget);
    if (dim !== part.dim || fade !== part.fade) {
      part.dim = dim;
      part.fade = fade;
      applyPart(part);
    }
  }
  for (const device of state.devices.values()) {
    device.setDim(step(device.dim, device.dimTarget ?? 0));
  }
  return moving;
}

/** Give shadow casting to the lit lamps that matter most: the focused room first. */
function updateShadowBudget() {
  const lit = [...state.devices.values()].filter((device) => device.isLit());
  lit.sort((a, b) => Number(b.roomId === state.focusedRoom) - Number(a.roomId === state.focusedRoom));
  let changed = false;
  lit.forEach((device, index) => {
    const cast = index < MAX_SHADOW_LIGHTS;
    if (device.emitter.light.castShadow !== cast) {
      device.emitter.light.castShadow = cast;
      changed = true;
    }
  });
  if (changed) {
    // The number of shadow-casting lights is compiled into the shaders.
    for (const part of state.parts) part.mesh.material.needsUpdate = true;
    for (const device of state.devices.values()) for (const material of device.materials) material.needsUpdate = true;
  }
}

function setDaylight(level) {
  state.daylight = Math.min(1, Math.max(0, Number(level)));
  for (const part of state.parts) applyPart(part);
  for (const device of state.devices.values()) device.setAmbient(NIGHT_LEVEL + (1 - NIGHT_LEVEL) * state.daylight);
  state.dirty = true;
}

// --- public API (inbound half of the bridge) -------------------------------------

function focusRoom(roomId, { animate = true } = {}) {
  const manifest = state.manifest;
  if (roomId !== null && roomId !== undefined && !state.rooms.has(roomId)) {
    console.warn(`twinhaus: unknown room '${roomId}'`);
    return false;
  }
  state.focusedRoom = roomId ?? null;
  const framing = state.focusedRoom
    ? { bounds: state.rooms.get(state.focusedRoom).entry.bounds, margin: ROOM_MARGIN }
    : { bounds: manifest.house.bounds, margin: HOME_MARGIN };
  state.camera.moveTo(framing, animate ? undefined : 0);
  updateTargets();
  updateShadowBudget();
  state.dirty = true;
  return true;
}

function resetCamera({ animate = true } = {}) {
  state.camera.moveTo({ azimuth: state.camera.defaults.azimuth, elevation: state.camera.defaults.elevation }, animate ? undefined : 0);
  state.dirty = true;
  emitCamera();
}

/** Look at the house from another side. Any of azimuth and elevation (degrees) may be given. */
function setView(view, { animate = true } = {}) {
  const next = {};
  if (typeof view?.azimuth === "number") next.azimuth = view.azimuth;
  if (typeof view?.elevation === "number") next.elevation = Math.min(90, Math.max(10, view.elevation));
  state.camera.moveTo(next, animate ? undefined : 0);
  updateTargets();
  state.dirty = true;
  emitCamera();
}

function setDeviceState(deviceId, partial) {
  const device = state.devices.get(deviceId);
  if (!device) {
    console.warn(`twinhaus: unknown device '${deviceId}'`);
    return false;
  }
  device.setState(partial || {});
  updateShadowBudget();
  state.dirty = true;
  return true;
}

function setDeviceStates(states) {
  for (const [deviceId, partial] of Object.entries(states || {})) setDeviceState(deviceId, partial);
}

function emitCamera() {
  emit("cameraChanged", { azimuth: Math.round(state.camera.state.azimuth * 10) / 10, isDefault: state.camera.isDefaultAngle && !state.camera.transition, focusedRoom: state.focusedRoom });
}

function whenIdle() {
  return new Promise((resolve) => {
    state.idleResolvers.push(resolve);
    state.dirty = true;
  });
}

const api = {
  version: BRIDGE_VERSION,
  ready: false,
  setDeviceState,
  setDeviceStates,
  focusRoom: (roomId, settings) => focusRoom(roomId, settings),
  resetCamera,
  setView,
  setRotationEnabled(enabled) {
    state.rotationEnabled = Boolean(enabled);
  },
  setBackground,
  setDaylight,
  setPadding(padding) {
    state.camera?.setPadding(padding || {});
    state.dirty = true;
  },
  getState() {
    return {
      focusedRoom: state.focusedRoom,
      daylight: state.daylight,
      azimuth: state.camera?.state.azimuth,
      rooms: [...state.rooms.keys()],
      devices: Object.fromEntries([...state.devices].map(([id, device]) => [id, { ...device.state }])),
    };
  },
  whenIdle,
  // Assignable callbacks, mainly for browsers and tests. Native hosts receive the same events
  // through TwinhausNative / webkit.messageHandlers (see BRIDGE.md).
  onReady: null,
  onDeviceTapped: null,
  onRoomTapped: null,
  onBackgroundTapped: null,
  onCameraChanged: null,
  onError: null,
};
window.twinhaus = Object.assign(window.twinhaus || {}, api);

// --- input -----------------------------------------------------------------------

const pointer = { id: null, startX: 0, startY: 0, lastX: 0, moved: false };

function pick(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const ndc = new Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, state.camera.camera);

  // In room view the devices of that room are tappable. In home view a tap selects the room.
  if (state.focusedRoom) {
    const proxies = [...state.devices.values()].filter((device) => device.roomId === state.focusedRoom).map((device) => device.hitProxy);
    const hit = raycaster.intersectObjects(proxies, false)[0];
    if (hit) return { type: "device", device: state.devices.get(hit.object.userData.deviceId) };
  }
  const roomMeshes = state.parts.filter((part) => part.roomId).map((part) => part.mesh);
  const hit = raycaster.intersectObjects(roomMeshes, false)[0];
  if (hit) return { type: "room", roomId: state.partByMesh.get(hit.object).roomId };
  return { type: "background" };
}

function handleTap(clientX, clientY) {
  const result = pick(clientX, clientY);
  if (result.type === "device") {
    const device = result.device;
    emit("deviceTapped", { deviceId: device.id, entityId: device.entry.entityId, type: device.type, roomId: device.roomId });
    if (options.demo && device.type === "light") setDeviceState(device.id, { on: !device.isActive() });
  } else if (result.type === "room") {
    // Tapping the room you are in takes you back out to the whole house.
    const leaving = result.roomId === state.focusedRoom;
    emit("roomTapped", { roomId: result.roomId, wasFocused: leaving });
    if (options.autoFocus) focusRoom(leaving ? null : result.roomId);
  } else {
    emit("backgroundTapped", { focusedRoom: state.focusedRoom });
    if (options.demo) focusRoom(null);
  }
}

canvas.addEventListener("pointerdown", (event) => {
  if (pointer.id !== null) return;
  pointer.id = event.pointerId;
  pointer.startX = pointer.lastX = event.clientX;
  pointer.startY = event.clientY;
  pointer.moved = false;
  canvas.setPointerCapture?.(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (event.pointerId !== pointer.id || !state.camera) return;
  if (!pointer.moved && Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) > TAP_MAX_MOVE_PX) pointer.moved = true;
  if (pointer.moved && state.rotationEnabled) {
    state.camera.rotateBy(-(event.clientX - pointer.lastX) * ROTATE_DEG_PER_PX);
    updateTargets();
    state.dirty = true;
  }
  pointer.lastX = event.clientX;
});

function endPointer(event, cancelled) {
  if (event.pointerId !== pointer.id) return;
  pointer.id = null;
  if (!state.camera) return;
  if (pointer.moved) {
    if (state.rotationEnabled) emitCamera();
  } else if (!cancelled) {
    handleTap(event.clientX, event.clientY);
  }
}
canvas.addEventListener("pointerup", (event) => endPointer(event, false));
canvas.addEventListener("pointercancel", (event) => endPointer(event, true));
window.addEventListener("resize", resize);

// --- render loop: draws only while something changes --------------------------------

function frame(now) {
  requestAnimationFrame(frame);
  if (!state.camera) return;
  const dt = Math.min(0.1, (now - state.lastFrame) / 1000);
  state.lastFrame = now;

  const cameraMoving = state.camera.update(now);
  if (cameraMoving) updateTargets();
  const easing = easeValues(dt);
  let pulsing = false;
  for (const device of state.devices.values()) pulsing = device.animate(now) || pulsing;

  if (state.dirty || cameraMoving || easing || pulsing) {
    renderer.render(scene, state.camera.camera);
    state.dirty = false;
  }
  if (!cameraMoving && !easing && state.idleResolvers.length) {
    const resolvers = state.idleResolvers.splice(0);
    requestAnimationFrame(() => resolvers.forEach((resolve) => resolve()));
  }
}

async function start() {
  setBackground(options.background);
  const manifestUrl = new URL(options.manifest, window.location.href);
  const response = await fetch(manifestUrl);
  if (!response.ok) throw new Error(`cannot load manifest (${response.status}): ${manifestUrl}`);
  const manifest = await response.json();
  state.manifest = manifest;

  const loader = new GLTFLoader();
  const environment = createEnvironment();
  await setupHouse(manifest, manifestUrl, loader, environment);
  await setupDevices(manifest, manifestUrl, loader, environment);

  state.camera = new IsoCamera(manifest.camera, manifest.house.bounds);
  state.camera.moveTo({ bounds: manifest.house.bounds, margin: HOME_MARGIN }, 0);
  resize();
  updateTargets();
  for (const part of state.parts) applyPart(part);
  requestAnimationFrame(frame);

  window.twinhaus.ready = true;
  emit("ready", {
    bridgeVersion: BRIDGE_VERSION,
    rooms: manifest.rooms.map((room) => ({ id: room.id, name: room.name, haArea: room.haArea ?? null })),
    devices: manifest.devices.map((device) => ({ id: device.id, entityId: device.entityId, type: device.type, roomId: device.roomId })),
  });
}

start().catch((error) => {
  console.error("twinhaus viewer failed to start", error);
  emit("error", { message: String(error?.message || error) });
});
