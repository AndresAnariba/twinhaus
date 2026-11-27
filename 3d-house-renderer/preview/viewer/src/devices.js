// Device instances: placement, hit proxies, and the visual feedback for their state.
// Lights glow in exactly the chosen color and brightness. Heating radiators and playing
// speakers get a subtle halo. No text is ever drawn in 3D.

import { AdditiveBlending, Box3, BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PointLight, Sprite, SpriteMaterial, Vector3 } from "three";

const POINT_LIGHT_GAIN = 1.6;
const HIT_PADDING = 0.14;
const HALO_COLORS = {
  climate: new Color("#ff8a4d"),
  media_player: new Color("#6fb6ff"),
  vacuum: new Color("#7fe0c0"),
  switch: new Color("#ffe2a8"),
  cover: new Color("#ffffff"),
  sensor: new Color("#ffffff"),
};

let glowTexture = null;

function radialTexture() {
  if (glowTexture) return glowTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.42)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  glowTexture = new CanvasTexture(canvas);
  return glowTexture;
}

/** Color temperature in Kelvin to linear-ish RGB (Tanner Helland approximation, good for 1000-12000 K). */
export function kelvinToColor(kelvin, out = new Color()) {
  const t = Math.min(12000, Math.max(1000, kelvin)) / 100;
  const red = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const green = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const blue = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const clamp = (value) => Math.min(255, Math.max(0, value)) / 255;
  return out.setRGB(clamp(red), clamp(green), clamp(blue), "srgb");
}

function sprite(scale) {
  const material = new SpriteMaterial({ map: radialTexture(), blending: AdditiveBlending, transparent: true, opacity: 0, depthWrite: false });
  const result = new Sprite(material);
  result.scale.setScalar(scale);
  result.visible = false;
  result.renderOrder = 10;
  return result;
}

export class Device {
  constructor(entry, model, environment) {
    this.entry = entry;
    this.id = entry.id;
    this.type = entry.type;
    this.roomId = entry.roomId;
    this.state = {};
    this.materials = [];
    this.dim = 0;

    this.group = new Group();
    this.group.name = `device_${entry.id}`;
    this.group.position.fromArray(entry.transform.position);
    this.group.quaternion.fromArray(entry.transform.rotation);
    this.group.scale.fromArray(entry.transform.scale);

    const instance = model.clone(true);
    instance.traverse((node) => {
      if (!node.isMesh) return;
      node.material = node.material.clone();
      node.material.envMap = environment;
      node.material.envMapIntensity = 0.95;
      node.material.userData.baseColor = node.material.color.clone();
      this.materials.push(node.material);
    });
    this.group.add(instance);
    this.group.updateMatrixWorld(true);

    const box = new Box3().setFromObject(this.group);
    this.center = box.getCenter(new Vector3());
    const size = box.getSize(new Vector3()).addScalar(HIT_PADDING * 2);
    this.hitProxy = new Mesh(new BoxGeometry(size.x, size.y, size.z), new MeshBasicMaterial());
    this.hitProxy.position.copy(this.center);
    this.hitProxy.updateMatrixWorld(true);
    this.hitProxy.userData.deviceId = this.id;

    const haloScale = Math.max(size.x, size.y, size.z) * 1.9;
    this.halo = sprite(haloScale);
    this.halo.position.copy(this.group.worldToLocal(this.center.clone()));
    this.group.add(this.halo);

    this.emitter = null;
    if (entry.emitter) this.setupEmitter(instance, entry.emitter);
  }

  setupEmitter(instance, settings) {
    const mesh = instance.getObjectByName(settings.node);
    if (!mesh || !mesh.isMesh) {
      console.warn(`twinhaus: device '${this.id}' has no emitter node '${settings.node}'`);
      return;
    }
    const center = new Box3().setFromObject(mesh).getCenter(new Vector3());
    const local = this.group.worldToLocal(center.clone());
    const glow = sprite(Math.min(1.1, Math.max(0.55, settings.range * 0.26)));
    glow.position.copy(local);
    this.group.add(glow);
    let light = null;
    if (settings.castsLight) {
      light = new PointLight(0xffffff, 0, settings.range, 2);
      light.position.copy(local);
      this.group.add(light);
    }
    this.emitter = { mesh, glow, light, settings, defaultColor: new Color(settings.defaultColor), color: new Color() };
  }

  /** Merge a partial state (Home Assistant-like attributes) and update the visuals. */
  setState(partial) {
    this.state = { ...this.state, ...partial };
    this.refresh();
  }

  isActive() {
    const state = this.state;
    switch (this.type) {
      case "light":
      case "switch":
        return state.on === true || state.state === "on";
      case "climate":
        return state.hvacAction === "heating" || state.hvac_action === "heating";
      case "media_player":
        return state.state === "playing";
      case "vacuum":
        return state.state === "cleaning" || state.state === "returning";
      default:
        return false;
    }
  }

  brightness() {
    const state = this.state;
    if (typeof state.brightnessPct === "number") return Math.min(1, Math.max(0, state.brightnessPct / 100));
    if (typeof state.brightness === "number") return Math.min(1, Math.max(0, state.brightness / 255));
    return 1;
  }

  lightColor(out) {
    const state = this.state;
    if (Array.isArray(state.rgb)) return out.setRGB(state.rgb[0] / 255, state.rgb[1] / 255, state.rgb[2] / 255, "srgb");
    if (typeof state.color === "string") return out.set(state.color);
    if (typeof state.colorTempKelvin === "number") return kelvinToColor(state.colorTempKelvin, out);
    return out.copy(this.emitter.defaultColor);
  }

  refresh() {
    const active = this.isActive();
    const visibility = 1 - 0.65 * this.dim;

    if (this.emitter) {
      const { mesh, glow, light, settings, color } = this.emitter;
      const level = active ? this.brightness() : 0;
      this.lightColor(color);
      const material = mesh.material;
      if (level > 0) {
        // The shade shows exactly the chosen color, scaled by brightness.
        material.color.setScalar(0.04);
        material.emissive.copy(color);
        material.emissiveIntensity = (0.3 + 0.7 * level) * visibility;
      } else {
        material.color.copy(material.userData.baseColor).multiplyScalar(visibility);
        material.emissive.setScalar(0);
        material.emissiveIntensity = 0;
      }
      glow.visible = level > 0;
      glow.material.color.copy(color);
      glow.material.opacity = (0.1 + 0.22 * level) * visibility;
      if (light) {
        light.color.copy(color);
        light.intensity = level * settings.intensity * POINT_LIGHT_GAIN * visibility;
        light.visible = level > 0;
      }
    } else {
      this.halo.material.color.copy(HALO_COLORS[this.type] ?? HALO_COLORS.sensor);
      this.halo.visible = active;
    }

    for (const material of this.materials) {
      if (this.emitter && material === this.emitter.mesh.material) continue;
      material.color.copy(material.userData.baseColor).multiplyScalar(visibility);
    }
  }

  /** Per-frame animation. Returns true while something is animating. */
  animate(now) {
    if (this.emitter || !this.halo.visible) return false;
    const pulse = 0.5 + 0.5 * Math.sin(now / 900);
    this.halo.material.opacity = (0.16 + 0.14 * pulse) * (1 - 0.65 * this.dim);
    return true;
  }

  setDim(value) {
    if (Math.abs(value - this.dim) < 0.001) return;
    this.dim = value;
    this.refresh();
  }
}
