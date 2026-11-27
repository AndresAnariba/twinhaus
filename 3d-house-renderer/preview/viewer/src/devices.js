// Device instances: placement, hit proxies, and the visual feedback for their state.
//
// Product vision: a lamp that is on looks really on (it lights its surroundings in the
// bulb's color and intensity, and things cast shadows in its light). A playing speaker and a
// heating radiator show a small, subtle animation. No text is ever drawn in 3D.

import { AdditiveBlending, Box3, BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PointLight, Sprite, SpriteMaterial, Vector3 } from "three";

const POINT_LIGHT_GAIN = 2.4;
const SHADOW_MAP_SIZE = 512;
const HIT_PADDING = 0.14;
const DIM_FACTOR = 0.65;
const ENV_INTENSITY = 0.95;
const COLOR_KEYS = ["rgb", "color", "colorTempKelvin"];
const EFFECT_COLORS = {
  climate: new Color("#ff8a4d"),
  media_player: new Color("#5aa9ff"),
  vacuum: new Color("#7fe0c0"),
  switch: new Color("#ffe2a8"),
  cover: new Color("#ffffff"),
  sensor: new Color("#ffffff"),
};

const textures = {};

function canvasTexture(name, draw) {
  if (!textures[name]) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    draw(canvas.getContext("2d"), size);
    textures[name] = new CanvasTexture(canvas);
  }
  return textures[name];
}

function softDot() {
  return canvasTexture("dot", (context, size) => {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.42)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  });
}

function softRing() {
  return canvasTexture("ring", (context, size) => {
    const gradient = context.createRadialGradient(size / 2, size / 2, size * 0.3, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,0)");
    gradient.addColorStop(0.72, "rgba(255,255,255,0.9)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  });
}

function sprite(texture, { additive = true } = {}) {
  const material = new SpriteMaterial({ map: texture, blending: additive ? AdditiveBlending : undefined, transparent: true, opacity: 0, depthWrite: false });
  const result = new Sprite(material);
  result.visible = false;
  result.renderOrder = 10;
  return result;
}

/** Color temperature in Kelvin to RGB (Tanner Helland approximation, good for 1000-12000 K). */
export function kelvinToColor(kelvin, out = new Color()) {
  const t = Math.min(12000, Math.max(1000, kelvin)) / 100;
  const red = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const green = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const blue = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const clamp = (value) => Math.min(255, Math.max(0, value)) / 255;
  return out.setRGB(clamp(red), clamp(green), clamp(blue), "srgb");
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
    this.dimTarget = 0;
    this.effect = null;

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
      node.material.envMapIntensity = ENV_INTENSITY;
      node.material.userData.baseColor = node.material.color.clone();
      node.castShadow = true;
      node.receiveShadow = true;
      this.materials.push(node.material);
    });
    this.group.add(instance);
    this.group.updateMatrixWorld(true);

    this.box = new Box3().setFromObject(this.group);
    this.center = this.box.getCenter(new Vector3());
    this.size = this.box.getSize(new Vector3());
    const padded = this.size.clone().addScalar(HIT_PADDING * 2);
    this.hitProxy = new Mesh(new BoxGeometry(padded.x, padded.y, padded.z), new MeshBasicMaterial());
    this.hitProxy.position.copy(this.center);
    this.hitProxy.updateMatrixWorld(true);
    this.hitProxy.userData.deviceId = this.id;

    // Effects are added to an unrotated, unscaled group so "up" stays up.
    this.effects = new Group();
    this.effects.position.copy(this.center);

    this.emitter = null;
    if (entry.emitter) this.setupEmitter(instance, entry.emitter);
  }

  /** Objects to add to the scene. */
  objects() {
    return [this.group, this.effects];
  }

  setupEmitter(instance, settings) {
    const mesh = instance.getObjectByName(settings.node);
    if (!mesh || !mesh.isMesh) {
      console.warn(`twinhaus: device '${this.id}' has no emitter node '${settings.node}'`);
      return;
    }
    // The bulb sits inside the shade: the shade must not block its own light.
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    const center = new Box3().setFromObject(mesh).getCenter(new Vector3());
    const local = center.clone().sub(this.center);
    const glow = sprite(softDot());
    glow.scale.setScalar(Math.min(1.1, Math.max(0.55, settings.range * 0.26)));
    glow.position.copy(local);
    this.effects.add(glow);
    let light = null;
    if (settings.castsLight) {
      light = new PointLight(0xffffff, 0, settings.range, 2);
      light.position.copy(local);
      light.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
      light.shadow.camera.near = 0.05;
      light.shadow.camera.far = settings.range;
      light.shadow.bias = -0.004;
      light.shadow.normalBias = 0.03;
      light.shadow.radius = 4;
      light.visible = false;
      this.effects.add(light);
    }
    this.emitter = { mesh, glow, light, settings, defaultColor: new Color(settings.defaultColor), color: new Color(), level: 0 };
  }

  /** Merge a partial state (Home Assistant-like attributes) and update the visuals. */
  setState(partial) {
    const next = { ...this.state };
    // A new color in any form replaces the previous one (rgb, hex or color temperature).
    if (COLOR_KEYS.some((key) => key in partial)) for (const key of COLOR_KEYS) delete next[key];
    this.state = { ...next, ...partial };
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

  /** True when this device is a lamp that currently lights its surroundings. */
  isLit() {
    return Boolean(this.emitter?.light) && this.emitter.level > 0;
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
    const visibility = 1 - DIM_FACTOR * this.dim;

    if (this.emitter) {
      const emitter = this.emitter;
      const { mesh, glow, light, settings, color } = emitter;
      emitter.level = active ? this.brightness() : 0;
      const level = emitter.level;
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
    } else if (active && !this.effect) {
      this.effect = this.createEffect();
    }
    if (this.effect) this.effect.group.visible = active;

    for (const material of this.materials) {
      if (this.emitter && material === this.emitter.mesh.material) continue;
      material.color.copy(material.userData.baseColor).multiplyScalar(visibility);
    }
  }

  /** Small state animations. Speakers: sound rings. Radiators: rising warmth. Others: a soft pulse. */
  createEffect() {
    const group = new Group();
    this.effects.add(group);
    const color = EFFECT_COLORS[this.type] ?? EFFECT_COLORS.sensor;
    const reach = Math.max(this.size.x, this.size.y, this.size.z);
    const sprites = [];
    const add = (texture, count) => {
      for (let index = 0; index < count; index += 1) {
        const item = sprite(texture);
        item.visible = true;
        item.material.color.copy(color);
        group.add(item);
        sprites.push(item);
      }
    };

    if (this.type === "media_player") {
      add(softRing(), 3);
      return {
        group,
        update: (seconds, visibility) => {
          sprites.forEach((item, index) => {
            const phase = (seconds / 2.4 + index / sprites.length) % 1; // each ring grows and fades out
            item.scale.setScalar(reach * (1.1 + 1.9 * phase));
            item.material.opacity = 0.34 * (1 - phase) * Math.min(1, phase * 6) * visibility;
          });
        },
      };
    }
    if (this.type === "climate") {
      add(softDot(), 4);
      const width = Math.max(this.size.x, this.size.z);
      return {
        group,
        update: (seconds, visibility) => {
          sprites.forEach((item, index) => {
            const phase = (seconds / 3.2 + index / sprites.length) % 1; // warm air drifting upwards
            const side = (index / (sprites.length - 1) - 0.5) * width * 0.7;
            item.position.set(side * (this.size.x >= this.size.z ? 1 : 0), this.size.y * 0.5 + 0.38 * phase, side * (this.size.x >= this.size.z ? 0 : 1));
            item.scale.setScalar(0.3 + 0.28 * phase);
            item.material.opacity = 0.3 * Math.sin(Math.PI * phase) * visibility;
          });
        },
      };
    }
    add(softDot(), 1);
    return {
      group,
      update: (seconds, visibility) => {
        sprites[0].scale.setScalar(reach * 1.9);
        sprites[0].material.opacity = (0.16 + 0.14 * (0.5 + 0.5 * Math.sin(seconds * 3.5))) * visibility;
      },
    };
  }

  /** Per-frame animation. Returns true while something is animating. */
  animate(now) {
    if (!this.effect || !this.effect.group.visible) return false;
    this.effect.update(now / 1000, 1 - DIM_FACTOR * this.dim);
    return true;
  }

  /** Ambient light level of the scene (1 = day, lower = evening), so unlit devices darken with the room. */
  setAmbient(level) {
    for (const material of this.materials) material.envMapIntensity = ENV_INTENSITY * level;
  }

  setDim(value) {
    if (value === this.dim) return; // exact: a tolerance here would leave the easing in main.js unfinished forever
    this.dim = value;
    this.refresh();
  }
}
