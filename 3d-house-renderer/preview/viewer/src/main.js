// twinhaus viewer: isometric dollhouse with home view, room view, device state and taps.
// Behaviour spec: wiki/concepts/product-vision.md. Bridge API: viewer/BRIDGE.md.

import { Box3, Color, LinearFilter, MathUtils, MeshBasicMaterial, MultiplyBlending, PCFShadowMap, PMREMGenerator, PointLight, Ray, Raycaster, Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { BRIDGE_VERSION, emit } from "./bridge.js";
import { CAMERA_DISTANCE, IsoCamera, SIDE_ELEVATION, TOP_ELEVATION } from "./camera.js";
import { Device } from "./devices.js";
import { startLab } from "./lab.js";
import { LampLight } from "./lamplight.js";
import { Outdoors } from "./outdoors.js";

const DEFAULT_BACKGROUND = "#f4f1ec";
const TAP_MAX_MOVE_PX = 8;
const ROTATE_DEG_PER_PX = 0.35;
const TILT_DEG_PER_PX = 0.25; // two fingers dragged up or down
const PAIR_SLOP_PX = 12; // movement before a two-finger gesture is read as zoom or as tilt
const ZOOM_RESET_MS = 380;
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_PX = 32;
const WHEEL_ZOOM = 0.0016; // zoom per wheel pixel (desktop)
const STEEP_VIEW = 70; // from this elevation up nothing stands in front of a room, so no wall fades
const DIM_AMOUNT = 0.4; // how much other rooms darken in room view
const FADED_WALL_OPACITY = 0.1;
const GHOST_OPACITY = 0.1; // furniture of another room that hides a device of the open room
const SIGHT_WALL_OPACITY = 0.04; // a wall right in front of a device of the open room: all but gone
const FADED_WALL_TINT = 0.35; // a faded wall is also darkened, or lamp light would turn it into a glowing pane
const FACING_THRESHOLD = 0.2;
const GROUND_LIGHTMAP_FACTOR = Math.PI; // three.js applies 1/PI to lightmaps, also on MeshBasicMaterial
const GROUND_OPEN_MARGIN = 1.04; // open ground lands slightly above 1 and is clamped, hiding bake noise
const TALL_WALL = 1.6; // walls above this height fade in the home view when they face the camera
const EASE_PER_SECOND = 7;
const TOWARD_CAMERA = new Vector3(); // reused every frame
const SIGHT = new Ray(); // the line from a device to the camera
const HOME_MARGIN = 0.35; // meters of air around the house in the home view
const ROOM_MARGIN = 0.55;
// The scene has a fixed set of lamp lights that the lamps which are on share. Their number
// never changes, so the shaders are built once and the shadow maps are allocated once.
const MAX_LAMP_LIGHTS = 8; // lamps that light the room at the same time; more only glow
const MAX_SHADOW_LIGHTS = 2; // of those, the lamps whose light casts shadows (mobile GPU budget)
const SHADOW_MAP_SIZE = 512;
const DAYLIGHT_FADE_SECONDS = 0.6; // how long day turns into night
const DEVICE_TAP_REACH_PX = 34; // a finger is not a pointer: a tap this near to a device means the device
const NIGHT_LEVEL = 0.16; // share of the baked daylight that remains at setDaylight(0)

const params = new URLSearchParams(window.location.search);
const options = {
  manifest: params.get("manifest") || "../manifest.json",
  background: params.get("background") || DEFAULT_BACKGROUND,
  nightBackground: params.get("nightBackground"),
  demo: params.get("demo") === "1",
  rotation: params.get("rotate") === "1",
  autoFocus: params.get("autofocus") !== "0",
  surroundings: params.get("surroundings") || "grass",
  weather: params.get("weather"),
  wind: params.has("wind") ? Number(params.get("wind")) : null,
  lab: params.get("lab") === "1",
};
const WHITE = new Color(1, 1, 1);

const canvas = document.getElementById("twinhaus-canvas");
const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: params.get("capture") === "1" });
renderer.outputColorSpace = SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = PCFShadowMap;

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
  daylightTarget: 1,
  nightBackground: null,
  lampLights: [], // lights for lamps that were not baked
  lampLight: null, // the baked lamp light and the night tint of the house
  outdoors: null, // sun, weather, lawn (outdoors.js)
  frames: 0, // pictures drawn, for tests: a still scene draws none
  contextLost: false,
  rotationEnabled: options.rotation,
  dirty: true,
  lastFrame: performance.now(),
  cameraWasMoving: false,
  idleResolvers: [],
};

const backgroundNow = new Color();

/**
 * The page background: the day color, turning into the night color (if one is set) as daylight
 * goes, a little greyer under clouds and darker in the rain. The lawn fades into it.
 */
function updateBackground() {
  if (state.background) {
    backgroundNow.copy(state.background);
    if (state.nightBackground) backgroundNow.lerp(state.nightBackground, 1 - state.daylight);
    state.outdoors?.tintBackground(backgroundNow);
    renderer.setClearColor(backgroundNow, 1);
    state.outdoors?.setBackground(backgroundNow);
  } else {
    renderer.setClearColor(0x000000, 0);
    state.outdoors?.setBackground(null);
  }
  state.dirty = true;
}

function setBackground(value) {
  state.background = !value || value === "transparent" ? null : new Color(value);
  updateBackground();
  updateGround();
}

function setNightBackground(value) {
  state.nightBackground = value ? new Color(value) : null;
  updateBackground();
}

/**
 * The ground only shows the baked shadow of the house: on the lawn, or on the background.
 * Without either there is nothing to darken.
 */
function updateGround() {
  const ground = state.ground;
  const light = state.manifest?.house?.ground?.light;
  if (!ground || !light) return;
  const lawn = state.outdoors?.surroundings === "grass";
  ground.node.visible = (Boolean(state.background) || lawn) && Boolean(ground.material.lightMap);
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
    const baked = manifest.house.lampLight ?? null;
    const lampMaps = baked ? await Promise.all(baked.maps.map((path) => loadTexture(new URL(path, baseUrl).href))) : [];
    state.lampLight = new LampLight(baked, lampMaps);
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
      state.lampLight.apply(material);
      state.outdoors.shadeHouseMaterial(material); // the live sun, and the clouds that drift over it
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
      baseEnvMapIntensity: material.envMap ? material.envMapIntensity : 0,
      dim: 0,
      dimTarget: 0,
      fade: 1,
      fadeTarget: 1,
      center: null,
    };
    state.parts.push(part);
    part.name = owner.name;
    part.wall = kind === "decor" ? owner.userData.wall ?? null : null; // the wall a painted shape is on
    state.partByMesh.set(node, part);
  });
  scene.add(gltf.scene);
  gltf.scene.updateMatrixWorld(true);

  for (const part of state.parts) {
    part.mesh.geometry.computeBoundingBox();
    part.center = part.mesh.geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(part.mesh.matrixWorld);
    part.box = new Box3().setFromObject(part.mesh);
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
    const device = new Device(entry, gltf.scene, environment, state.lampLight);
    device.roomCenter = state.rooms.get(entry.roomId)?.centroid ?? null; // a cleaning robot works towards it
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
  const steep = state.camera.state.elevation >= STEEP_VIEW;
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
        if (!steep && offset.lengthSq() > 1e-6 && offset.normalize().dot(flat) > FACING_THRESHOLD) part.fadeTarget = FADED_WALL_OPACITY;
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
        if (!steep && offset.lengthSq() > 1e-6 && offset.normalize().dot(flat) > FACING_THRESHOLD) part.fadeTarget = FADED_WALL_OPACITY;
      }
    } else {
      part.dimTarget = part.roomId === state.focusedRoom ? 0 : 1;
    }
  }
  // No wall may hide a device of the open room. A wall of the next room can do that too, for
  // example a short wall piece in front of a corner.
  if (focused && !steep) {
    SIGHT.direction.copy(toCamera);
    for (const device of state.devices.values()) {
      if (device.roomId !== state.focusedRoom) continue;
      for (const point of device.sightPoints()) {
        SIGHT.origin.copy(point);
        for (const part of state.parts) {
          if (!SIGHT.intersectsBox(part.box)) continue;
          if (part.kind === "wall" || part.kind === "window") part.fadeTarget = Math.min(part.fadeTarget, SIGHT_WALL_OPACITY);
          // Furniture of another room can stand in the way too (for example a tall cabinet).
          else if (part.kind === "furniture" && part.roomId !== state.focusedRoom) part.fadeTarget = Math.min(part.fadeTarget, GHOST_OPACITY);
        }
      }
    }
  }
  // A wall or a piece of furniture fades as a whole. Its trim, its second finish and its
  // handles are meshes of their own: left solid, they would float in the air.
  const pieces = new Map();
  for (const part of state.parts) {
    if (part.fadeTarget < 1 && (part.kind === "wall" || part.kind === "furniture")) pieces.set(part.name, Math.min(pieces.get(part.name) ?? 1, part.fadeTarget));
  }
  for (const part of state.parts) {
    const lowest = pieces.get(part.name);
    if (lowest !== undefined && lowest < part.fadeTarget) part.fadeTarget = lowest;
  }
  // Paint belongs to its wall: seen from behind through a faded wall it would be a solid screen.
  const fadedWalls = new Set(state.parts.filter((part) => part.fadeTarget < 1).map((part) => part.name));
  for (const part of state.parts) {
    if (part.wall && fadedWalls.has(part.wall)) part.fadeTarget = 0;
  }
  for (const device of state.devices.values()) {
    device.dimTarget = focused && device.roomId !== state.focusedRoom ? 1 : 0;
    device.presenceTarget = !device.ceiling || device.roomId === state.focusedRoom ? 1 : 0;
  }
}

function applyPart(part) {
  const material = part.mesh.material;
  const solid = Math.min(1, Math.max(0, (part.fade - FADED_WALL_OPACITY) / (1 - FADED_WALL_OPACITY)));
  // A faded wall is darkened too. Ghosted furniture is not: dark, it would stand there as a black box.
  const tint = part.kind === "furniture" ? 1 : FADED_WALL_TINT + (1 - FADED_WALL_TINT) * solid;
  const brightness = (1 - DIM_AMOUNT * part.dim) * tint;
  material.color.copy(part.baseColor).multiplyScalar(brightness);
  const ambient = NIGHT_LEVEL + (1 - NIGHT_LEVEL) * state.daylight;
  // Window glass has no light of its own to lose at night: it would stay a pale pane in the dark.
  if (part.kind === "window") material.color.multiplyScalar(0.25 + 0.75 * state.daylight);
  if (material.lightMap) {
    // The ground only darkens the background where the house shades it; the background itself does not get darker in the evening.
    material.lightMapIntensity = part.baseLightMapIntensity * (part.kind === "ground" ? 1 : ambient);
  }
  if (material.envMap) material.envMapIntensity = part.baseEnvMapIntensity * ambient; // reflections of the bright day fade with it
  if (material.userData.lampShare) material.userData.lampShare.value = solid;
  // At night a pane of glass in front of a lit room would be a milky box: half as visible.
  const opacity = part.baseOpacity * part.fade * (1 - 0.5 * (1 - solid) * (1 - state.daylight));
  const transparent = opacity < 0.995;
  if (material.transparent !== transparent) {
    material.transparent = transparent;
    material.needsUpdate = true;
  }
  material.opacity = opacity;
  material.depthWrite = !transparent;
  part.mesh.renderOrder = transparent ? 5 : 0;
  // A wall that has faded out throws no shadow: the sun would show a wall that is not there.
  const casts = part.kind !== "window" && part.kind !== "ground" && part.fade > 0.5;
  if (part.mesh.castShadow !== casts) {
    part.mesh.castShadow = casts;
    state.outdoors?.shadowsChanged();
  }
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
      moving = true; // the last step, onto the target, has to be drawn too
    }
  }
  for (const device of state.devices.values()) {
    const dim = step(device.dim, device.dimTarget ?? 0);
    const presence = step(device.presence, device.presenceTarget);
    if (dim !== device.dim || presence !== device.presence) moving = true;
    device.setDim(dim);
    device.setPresence(presence);
    if (device.fade(dt)) moving = true;
  }
  if (state.daylight !== state.daylightTarget) {
    const reach = dt / DAYLIGHT_FADE_SECONDS;
    const gap = state.daylightTarget - state.daylight;
    applyDaylight(Math.abs(gap) <= reach ? state.daylightTarget : state.daylight + Math.sign(gap) * reach);
    moving = true;
  }
  return moving;
}

/** Create the fixed set of lights for the lamps whose light was not baked. The first ones cast shadows. */
function createLampLights() {
  const lamps = [...state.devices.values()].filter((device) => device.emitter?.settings.castsLight && !device.emitter.baked).length;
  for (let index = 0; index < Math.min(lamps, MAX_LAMP_LIGHTS); index += 1) {
    const light = new PointLight(0xffffff, 0, 1, 2);
    if (index < MAX_SHADOW_LIGHTS) {
      light.castShadow = true;
      light.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
      light.shadow.camera.near = 0.05;
      light.shadow.bias = -0.004;
      light.shadow.normalBias = 0.03;
      light.shadow.radius = 4;
      light.shadow.autoUpdate = false; // only drawn while a lamp uses this light
    }
    scene.add(light);
    state.lampLights.push(light);
  }
}

/** Hand the lamp lights to the lamps that are on. Shadows go to the open room first, then to the lamps switched on last. */
function assignLampLights() {
  const wanting = [...state.devices.values()].filter((device) => device.wantsLight());
  wanting.sort((a, b) => Number(b.roomId === state.focusedRoom) - Number(a.roomId === state.focusedRoom) || b.litSince - a.litSince);
  const inUse = new Set();
  for (const device of state.devices.values()) if (!device.wantsLight()) device.attachLight(null);
  wanting.forEach((device, index) => {
    const light = state.lampLights[index] ?? null;
    device.attachLight(light);
    if (light) inUse.add(light);
  });
  for (const light of state.lampLights) {
    const used = inUse.has(light);
    if (!used) light.intensity = 0;
    if (light.castShadow) {
      light.shadow.autoUpdate = used;
      light.shadow.needsUpdate = used;
    }
  }
  state.dirty = true;
}

function ambientLevel() {
  return NIGHT_LEVEL + (1 - NIGHT_LEVEL) * state.daylight;
}

function applyDaylight(level) {
  state.daylight = level;
  for (const part of state.parts) applyPart(part);
  applySky();
}

/** The light of the sky as day and weather make it: on the house, the devices and the background. */
function applySky() {
  const sky = state.outdoors?.sky ?? { tint: WHITE, level: 1 };
  for (const device of state.devices.values()) device.setAmbient(ambientLevel() * sky.level, state.daylight);
  state.lampLight?.setDaylight(state.daylight, sky.tint);
  updateBackground();
}

/** 1 = day, 0 = night. The change fades unless animate is false. */
function setDaylight(level, { animate = true } = {}) {
  state.daylightTarget = Math.min(1, Math.max(0, Number(level)));
  if (!animate) applyDaylight(state.daylightTarget);
  state.dirty = true;
}

/** The real sun, as Home Assistant's sun entity gives it. Day and night follow its height. */
function setSun(sun, { animate = true } = {}) {
  setDaylight(state.outdoors.setSun(sun, { animate }), { animate });
  if (!animate) updateOutdoors(0);
  state.dirty = true;
  return true;
}

function setWeather(weather, { animate = true } = {}) {
  const accepted = state.outdoors.setWeather(weather, { animate });
  if (!animate) updateOutdoors(0);
  state.dirty = true;
  return accepted;
}

const VIEW = { toCamera: new Vector3(0, 1, 0), right: new Vector3(1, 0, 0), up: new Vector3(0, 0, -1), center: new Vector3(), halfWidth: 10, halfHeight: 10, unitsPerPixel: 0.01, pixelRatio: 1 };

/** The camera as the outdoors needs it: its directions, where it looks, and how much it shows. */
function currentView() {
  const camera = state.camera;
  VIEW.pixelRatio = renderer.getPixelRatio();
  if (!camera) return VIEW;
  const azimuth = MathUtils.degToRad(camera.state.azimuth);
  camera.direction(VIEW.toCamera);
  VIEW.right.set(Math.cos(azimuth), 0, -Math.sin(azimuth));
  VIEW.up.crossVectors(VIEW.toCamera, VIEW.right);
  VIEW.center.copy(camera.camera.position).addScaledVector(VIEW.toCamera, -CAMERA_DISTANCE);
  VIEW.halfWidth = (camera.camera.right - camera.camera.left) / 2;
  VIEW.halfHeight = (camera.camera.top - camera.camera.bottom) / 2;
  VIEW.unitsPerPixel = camera.unitsPerPixel;
  return VIEW;
}

/**
 * Move the sun, the weather and the garden on by dt seconds. Returns true when that changed
 * the picture: the outdoors moves on its own slow clock (outdoors.js), not on every frame.
 */
function updateOutdoors(dt) {
  const outdoors = state.outdoors;
  const { changed } = outdoors.update(dt, { daylight: state.daylight, ambient: ambientLevel(), view: currentView() });
  if (outdoors.sky.changed) {
    outdoors.sky.changed = false;
    applySky();
  }
  return changed;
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
  assignLampLights();
  state.dirty = true;
  return true;
}

function resetCamera({ animate = true } = {}) {
  state.camera.moveTo({ azimuth: state.camera.defaults.azimuth, elevation: state.camera.defaults.elevation, zoom: 1 }, animate ? undefined : 0);
  updateTargets();
  state.dirty = true;
  emitCamera();
}

/** Look at the house from another side, or closer. Any of azimuth, elevation (degrees) and zoom may be given. */
function setView(view, { animate = true } = {}) {
  const next = {};
  if (typeof view?.azimuth === "number") next.azimuth = view.azimuth;
  if (typeof view?.elevation === "number") next.elevation = Math.min(TOP_ELEVATION, Math.max(SIDE_ELEVATION, view.elevation));
  if (typeof view?.zoom === "number") next.zoom = Math.max(1, view.zoom);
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
  assignLampLights();
  state.dirty = true;
  return true;
}

function setDeviceStates(states) {
  for (const [deviceId, partial] of Object.entries(states || {})) setDeviceState(deviceId, partial);
}

function emitCamera() {
  const camera = state.camera;
  emit("cameraChanged", {
    azimuth: Math.round(camera.state.azimuth * 10) / 10,
    elevation: Math.round(camera.state.elevation * 10) / 10,
    zoom: Math.round(camera.state.zoom * 100) / 100,
    view: camera.view,
    isDefault: camera.isDefaultView && !camera.transition,
    focusedRoom: state.focusedRoom,
  });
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
  setNightBackground,
  setDaylight: (level, settings) => setDaylight(level, settings),
  setSun: (sun, settings) => setSun(sun, settings),
  setWeather: (weather, settings) => setWeather(weather, settings),
  setSurroundings(name) {
    const accepted = state.outdoors.setSurroundings(name);
    updateGround();
    state.dirty = true;
    return accepted;
  },
  setOrientation(upBearing) {
    const accepted = state.outdoors.setOrientation(upBearing);
    updateOutdoors(0);
    state.dirty = true;
    return accepted;
  },
  setPadding(padding) {
    state.camera?.setPadding(padding || {});
    state.dirty = true;
  },
  /** Where a device is on the canvas, in CSS pixels: for native UI that points at it, and for tests. */
  getScreenPosition(deviceId) {
    const device = state.devices.get(deviceId);
    return device && state.camera ? screenPoint(device.center) : null;
  },
  /** Where a point of the model ([x, y, z], glTF meters) is on the canvas, in CSS pixels. */
  getScreenPoint(point) {
    return Array.isArray(point) && state.camera ? screenPoint(new Vector3().fromArray(point)) : null;
  },
  getState() {
    return {
      focusedRoom: state.focusedRoom,
      daylight: state.daylightTarget,
      ...state.outdoors?.getState(),
      background: state.background ? `#${backgroundNow.getHexString()}` : null,
      frames: state.frames,
      drawCalls: renderer.info.render.calls, // of the last picture, shadow maps included: what the phone has to do
      triangles: renderer.info.render.triangles,
      lampLights: state.lampLights.length,
      shaderPrograms: renderer.info.programs?.length ?? 0, // must stay the same whichever lamps are on
      hiddenDevices: [...state.devices.values()].filter((device) => !device.group.visible).map((device) => device.id),
      animating: [...state.devices.values()].filter((device) => device.effectLevel > 0).map((device) => device.id), // devices whose working animation runs
      fadedWalls: [...new Set(state.parts.filter((part) => part.fadeTarget < 1).map((part) => part.name))], // walls, and the paint on them, made see-through for the current view
      azimuth: state.camera?.state.azimuth,
      elevation: state.camera?.state.elevation,
      view: state.camera?.view,
      zoom: state.camera?.state.zoom,
      maxZoom: state.camera?.maxZoom,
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

// One finger: tap, or drag sideways to rotate. Two fingers: pinch to zoom and to move the
// zoomed view, or drag both up or down to tilt between the view along the floor and the top view.

const touches = new Map(); // pointerId -> { x, y, startX, startY } in canvas pixels
const gesture = { mode: "idle" }; // idle | single | pair (two fingers, not read yet) | zoom | tilt | spent
let pendingTap = null; // a tap that waits to see whether a second one follows

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

const projected = new Vector3();

/** Where a point of the scene is on the canvas, in CSS pixels. */
function screenPoint(point, rect = canvas.getBoundingClientRect()) {
  projected.copy(point).project(state.camera.camera);
  return { x: ((projected.x + 1) / 2) * rect.width, y: ((1 - projected.y) / 2) * rect.height };
}

function pick(x, y) {
  const rect = canvas.getBoundingClientRect();
  const ndc = new Vector2((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, state.camera.camera);

  // In room view the devices of that room are tappable. In home view a tap selects the room.
  if (state.focusedRoom) {
    const candidates = [...state.devices.values()].filter((device) => device.roomId === state.focusedRoom);
    const hit = raycaster.intersectObjects(candidates.map((device) => device.hitProxy), false)[0];
    if (hit) return { type: "device", device: state.devices.get(hit.object.userData.deviceId) };
    // Near enough counts: a tap beside a small device should not leave the room.
    let nearest = null;
    let reach = DEVICE_TAP_REACH_PX;
    for (const device of candidates) {
      for (const point of device.tapPoints()) {
        const screen = screenPoint(point, rect);
        const distance = Math.hypot(screen.x - x, screen.y - y);
        if (distance < reach) {
          reach = distance;
          nearest = device;
        }
      }
    }
    if (nearest) return { type: "device", device: nearest };
  }
  const roomMeshes = state.parts.filter((part) => part.roomId).map((part) => part.mesh);
  const hit = raycaster.intersectObjects(roomMeshes, false)[0];
  if (hit) return { type: "room", roomId: state.partByMesh.get(hit.object).roomId };
  return { type: "background" };
}

/** Standalone demo: a tap switches the device, the way Home Assistant's answer to a real tap would. */
function switchDevice(device) {
  const on = !device.isActive();
  const next = {
    light: { on },
    switch: { on },
    climate: { hvacAction: on ? "heating" : "idle" },
    media_player: { state: on ? "playing" : "idle" },
    vacuum: { state: on ? "cleaning" : "docked" },
  }[device.type];
  if (next) setDeviceState(device.id, next);
}

function handleTap(x, y) {
  const result = pick(x, y);
  if (result.type === "device") {
    const device = result.device;
    emit("deviceTapped", { deviceId: device.id, entityId: device.entry.entityId, type: device.type, roomId: device.roomId });
    if (options.demo) switchDevice(device);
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

function resetZoom() {
  state.camera.moveTo({ zoom: 1 }, ZOOM_RESET_MS);
  state.dirty = true;
  emitCamera();
}

/** A tap acts at once. Only while zoomed in it waits a moment: a second tap there means "zoom back out". */
function tap(x, y) {
  const earlier = pendingTap;
  if (earlier) {
    clearTimeout(earlier.timer);
    pendingTap = null;
    if (Math.hypot(x - earlier.x, y - earlier.y) < DOUBLE_TAP_PX) {
      resetZoom();
      return;
    }
    handleTap(earlier.x, earlier.y); // two quick taps in different places are two taps
  }
  if (!state.camera.isZoomed) {
    handleTap(x, y);
    return;
  }
  const timer = setTimeout(() => {
    pendingTap = null;
    handleTap(x, y);
  }, DOUBLE_TAP_MS);
  pendingTap = { x, y, timer };
}

function pairOfTouches() {
  const [a, b] = [...touches.values()];
  return { a, b, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** Start measuring the two fingers from where they are now. */
function startPair(mode) {
  const pair = pairOfTouches();
  for (const touch of touches.values()) {
    touch.startX = touch.x;
    touch.startY = touch.y;
  }
  Object.assign(gesture, { mode, changed: false, distance: pair.distance, x: pair.x, y: pair.y });
}

/** Two fingers that move the same way, up or down, tilt the view. Anything else zooms. */
function readPair(pair) {
  const spread = Math.abs(pair.distance - gesture.distance);
  const dx = pair.x - gesture.x;
  const dy = pair.y - gesture.y;
  const moveA = pair.a.y - pair.a.startY;
  const moveB = pair.b.y - pair.b.startY;
  const together = moveA * moveB > 0 && Math.min(Math.abs(moveA), Math.abs(moveB)) > PAIR_SLOP_PX / 2;
  if (together && Math.abs(dy) > PAIR_SLOP_PX && Math.abs(dy) > 1.5 * spread && Math.abs(dy) > 1.5 * Math.abs(dx)) {
    startPair("tilt");
  } else if (spread > PAIR_SLOP_PX || Math.hypot(dx, dy) > PAIR_SLOP_PX * 2) {
    startPair("zoom");
  }
}

/** Runs once per frame, so both fingers have reported their new place before the gesture is read. */
function updatePair() {
  if (!gesture.changed || touches.size < 2) return;
  gesture.changed = false;
  const camera = state.camera;
  const pair = pairOfTouches();
  if (gesture.mode === "pair") readPair(pair);
  if (gesture.mode === "zoom") {
    camera.zoomAbout(camera.state.zoom * (pair.distance / gesture.distance), gesture.x, gesture.y, pair.x, pair.y);
  } else if (gesture.mode === "tilt") {
    // Dragging up lays the view flatter, dragging down lifts it towards the top view.
    camera.tiltTo(camera.state.elevation + (pair.y - gesture.y) * TILT_DEG_PER_PX);
    updateTargets();
  } else {
    return;
  }
  Object.assign(gesture, { distance: pair.distance, x: pair.x, y: pair.y });
  state.dirty = true;
}

canvas.addEventListener("pointerdown", (event) => {
  if (touches.size >= 2 || !state.camera) return;
  const point = canvasPoint(event);
  touches.set(event.pointerId, { x: point.x, y: point.y, startX: point.x, startY: point.y });
  try {
    canvas.setPointerCapture?.(event.pointerId);
  } catch {
    // Only events dispatched by a script have no pointer to capture. The gesture works without it.
  }
  if (touches.size === 1) {
    Object.assign(gesture, { mode: "single", moved: false });
  } else if (state.rotationEnabled) {
    startPair("pair");
  } else {
    gesture.mode = "spent";
  }
});

canvas.addEventListener("pointermove", (event) => {
  const touch = touches.get(event.pointerId);
  if (!touch || !state.camera) return;
  const point = canvasPoint(event);
  const previousX = touch.x;
  touch.x = point.x;
  touch.y = point.y;
  if (gesture.mode !== "single") {
    gesture.changed = true;
    return;
  }
  if (!gesture.moved && Math.hypot(touch.x - touch.startX, touch.y - touch.startY) > TAP_MAX_MOVE_PX) gesture.moved = true;
  if (gesture.moved && state.rotationEnabled) {
    state.camera.rotateBy(-(touch.x - previousX) * ROTATE_DEG_PER_PX);
    updateTargets();
    state.dirty = true;
  }
});

function endTouch(event, cancelled) {
  if (!touches.has(event.pointerId)) return;
  if (state.camera) updatePair(); // the last movement counts
  touches.delete(event.pointerId);
  const mode = gesture.mode;
  gesture.mode = touches.size ? "spent" : "idle"; // a finger that stays down after a gesture does nothing
  if (!state.camera) return;
  if (mode === "single") {
    if (gesture.moved) {
      if (state.rotationEnabled) emitCamera();
    } else if (!cancelled) {
      const point = canvasPoint(event);
      tap(point.x, point.y);
    }
  } else if (mode === "tilt" || mode === "zoom") {
    emitCamera(); // the view stays where the fingers left it
  }
}
canvas.addEventListener("pointerup", (event) => endTouch(event, false));
canvas.addEventListener("pointercancel", (event) => endTouch(event, true));
canvas.addEventListener("lostpointercapture", (event) => endTouch(event, true));
canvas.addEventListener(
  "wheel",
  (event) => {
    if (!state.camera || !state.rotationEnabled) return;
    event.preventDefault();
    const point = canvasPoint(event);
    state.camera.zoomAbout(state.camera.state.zoom * Math.exp(-event.deltaY * WHEEL_ZOOM), point.x, point.y);
    state.dirty = true;
    emitCamera();
  },
  { passive: false },
);
window.addEventListener("resize", resize);

// A phone can take the graphics context away (memory pressure, the app in the background).
// Without this the canvas stays blank for good; with it the picture comes back by itself.
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  state.contextLost = true;
  emit("error", { message: "graphics context lost; waiting for it to come back" });
});
canvas.addEventListener("webglcontextrestored", () => {
  state.contextLost = false;
  // Textures come back from their images. The reflection environment was drawn on the
  // graphics card, so it has to be drawn again.
  const environment = createEnvironment();
  for (const part of state.parts) if (part.mesh.material.envMap) part.mesh.material.envMap = environment;
  for (const device of state.devices.values()) for (const material of device.materials) material.envMap = environment;
  for (const light of state.lampLights) if (light.castShadow && light.shadow.autoUpdate) light.shadow.needsUpdate = true;
  state.outdoors?.shadowsChanged(); // the sun's shadow map too
  updateBackground(); // the clear color is part of what was lost
  updateGround();
  state.dirty = true;
});

// --- render loop: draws only while something changes --------------------------------

function frame(now) {
  requestAnimationFrame(frame);
  if (!state.camera) return;
  const dt = Math.min(0.1, (now - state.lastFrame) / 1000);
  state.lastFrame = now;

  updatePair();
  const cameraMoving = state.camera.update(now);
  if (cameraMoving) updateTargets();
  if (state.cameraWasMoving && !cameraMoving) emitCamera(); // tells the app where the camera came to rest
  state.cameraWasMoving = cameraMoving;
  const easing = easeValues(dt);
  const outside = updateOutdoors(dt); // wind, rain and snow keep the picture moving
  let pulsing = false;
  const towardCamera = state.camera.direction(TOWARD_CAMERA);
  for (const device of state.devices.values()) pulsing = device.animate(now, towardCamera, state.camera.unitsPerPixel) || pulsing;

  if ((state.dirty || cameraMoving || easing || pulsing || outside) && !state.contextLost) {
    renderer.render(scene, state.camera.camera);
    state.frames += 1;
    state.dirty = false;
  }
  if (!cameraMoving && !easing && !pendingTap && state.idleResolvers.length) {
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
  const bounds = manifest.house.bounds;
  // Older builds have the sun in their lightmap (no house.sun): they get the weather, not a live sun.
  state.outdoors = new Outdoors({
    scene,
    renderer,
    house: { bounds, groundY: bounds.min[1] - 0.004, groundLight: manifest.house.ground?.light ?? null, rooms: manifest.rooms },
    sun: manifest.house.sun ?? null,
    upBearing: manifest.site?.upBearing ?? 0,
    cameraAzimuth: manifest.camera.azimuth,
    cameraDistance: CAMERA_DISTANCE,
  });
  await setupHouse(manifest, manifestUrl, loader, environment);
  await setupDevices(manifest, manifestUrl, loader, environment);
  createLampLights();
  if (options.nightBackground) setNightBackground(options.nightBackground);
  state.outdoors.setSurroundings(options.surroundings);
  if (options.weather || options.wind !== null) state.outdoors.setWeather({ ...(options.weather ? { condition: options.weather } : {}), ...(options.wind !== null ? { windSpeed: options.wind } : {}) }, { animate: false });
  updateGround();

  state.camera = new IsoCamera(manifest.camera, manifest.house.bounds);
  state.camera.moveTo({ bounds: manifest.house.bounds, margin: HOME_MARGIN }, 0);
  resize();
  updateTargets();
  for (const part of state.parts) applyPart(part);
  updateOutdoors(0);
  requestAnimationFrame(frame);

  window.twinhaus.ready = true;
  if (options.lab) startLab(window.twinhaus, { manifest, canvas });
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
