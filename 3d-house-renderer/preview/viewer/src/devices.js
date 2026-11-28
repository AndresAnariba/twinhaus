// Device instances: placement, hit proxies, and the visual feedback for their state.
//
// Product vision: a lamp that is on looks really on (it lights its surroundings in the
// bulb's color and intensity, and things cast shadows in its light). A playing speaker, a
// heating radiator and a cleaning robot show a calm animation. No text is ever drawn in 3D.

import { AdditiveBlending, Box3, BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Sprite, SpriteMaterial, Vector3 } from "three";

const POINT_LIGHT_GAIN = 2.4;
const DAYLIGHT_LAMP_SHARE = 0.5; // in full daylight a lamp adds this share of its light: the eye is used to the bright room
const HIT_PADDING = 0.2; // meters added around a device for taps
const MIN_HIT_SIZE = 0.6; // a device is never a smaller target than this, however thin it is
const LAMP_FADE_SECONDS = 0.28; // a lamp comes on and goes off softly
const SHADE_TINT = 0.8; // how much of its own color a lit shade keeps: bamboo glows amber, smoked glass grey
const SHADE_BODY = 0.3; // how much of the shade's own shading stays visible under its glow
const BULB_SIZE = 0.14; // an emitter smaller than this is a bare bulb, a larger one is a shade
const CORE_SIZE = 0.2; // the bright dot of the bulb seen through a shade or in the mouth of a spot
const ROOM_WHITE_SHARE = 0.25; // colored light still lights the room: this share of it counts as white
const WHITE = new Color(1, 1, 1);
const DIM_FACTOR = 0.65;
const EFFECT_FADE_IN = 0.45; // seconds for a working animation to come in
const EFFECT_FADE_OUT = 0.7;
const EFFECT_LIFT = 0.3; // meters an animation is drawn in front of its device, towards the camera
const HEAT_RISE_SECONDS = 3.0; // one line of heat takes this long to rise and fade
const HEAT_LINE_HEIGHT = 0.19;
const HEAT_GLOW = new Color("#ffb066"); // the faint glow of a radiator that heats: warm amber, not pink
const HEAT_POOL_DAY = new Color("#f59a5c");
const HEAT_LINE_DAY = new Color("#ee661c"); // burnt orange: reads on a bright wall or a wooden floor
const HEAT_LINE_NIGHT = new Color("#ff9a4d");
const HEAT_POOL_NIGHT = new Color("#e89a72"); // the warm light on the floor, calmer in the dark
const MIN_LINE_PIXELS = 28; // working animations keep at least this size on screen when the view is zoomed out
const MIN_RING_PIXELS = 30;
const MIN_POOL_PIXELS = 46;
const ROBOT_OUT = 0.55; // meters the cleaning robot drives out of its dock
const ROBOT_ASIDE = 0.35; // and at most this far sideways, towards the middle of the room
const ENV_INTENSITY = 0.95;
const COLOR_KEYS = ["rgb", "color", "colorTempKelvin"];
const EFFECT_COLORS = {
  climate: new Color("#ff8232"), // amber
  media_player: new Color("#4a93f5"),
  vacuum: new Color("#45bfa3"),
  switch: new Color("#ffe2a8"),
  cover: new Color("#ffffff"),
  sensor: new Color("#ffffff"),
};

const textures = {};
let litCounter = 0; // counts lamps as they are switched on: the latest get the shadows

/**
 * Devices are lit by the ambient light of the room only. Lamp light does not fall on them, so
 * a device looks the same whichever lamps are on, and its thin parts get no blocky shadows.
 */
function ignoreLampLight(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>",
      "#include <lights_fragment_end>\n\treflectedLight.directDiffuse = vec3( 0.0 );\n\treflectedLight.directSpecular = vec3( 0.0 );",
    );
  };
  material.customProgramCacheKey = () => "twinhaus-device";
}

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
    const gradient = context.createRadialGradient(size / 2, size / 2, size * 0.36, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,0)");
    gradient.addColorStop(0.3, "rgba(255,255,255,0)");
    gradient.addColorStop(0.6, "rgba(255,255,255,0.95)"); // a thin, clear ring
    gradient.addColorStop(0.9, "rgba(255,255,255,0)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  });
}

/** A pool of light on the floor: even in the middle, where the thing standing on it hides it, soft at the rim. */
function lightPool() {
  return canvasTexture("pool", (context, size) => {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.9)");
    gradient.addColorStop(0.72, "rgba(255,255,255,0.4)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  });
}

/** One wavy line, as in the sign for "hot": soft at both ends. Drawn tall and narrow by its sprite. */
function heatLine() {
  return canvasTexture("heat", (context, size) => {
    const fade = context.createLinearGradient(0, 0, 0, size);
    fade.addColorStop(0, "rgba(255,255,255,0)");
    fade.addColorStop(0.3, "rgba(255,255,255,0.95)");
    fade.addColorStop(0.72, "rgba(255,255,255,0.95)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    context.strokeStyle = fade;
    context.lineWidth = size * 0.15;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    const steps = 48;
    for (let step = 0; step <= steps; step += 1) {
      const along = step / steps;
      const x = size / 2 + Math.sin(along * Math.PI * 2.5) * size * 0.24;
      const y = size * (0.06 + 0.88 * (1 - along));
      if (step === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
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
  constructor(entry, model, environment, lampLight = null) {
    this.entry = entry;
    this.lampLight = lampLight; // the baked lamp light of the house, if it has one
    this.id = entry.id;
    this.type = entry.type;
    this.roomId = entry.roomId;
    this.state = {};
    this.materials = [];
    this.dim = 0;
    this.dimTarget = 0;
    this.daylight = 1;
    this.effect = null;
    this.effectLevel = 0; // 0 = at rest, 1 = the working animation is fully there
    // A ceiling device is shown only while its room is open. Its light shows always.
    this.ceiling = entry.mount === "ceiling";
    this.presence = this.ceiling ? 0 : 1;
    this.presenceTarget = this.presence;
    this.litSince = 0;

    this.group = new Group();
    this.group.name = `device_${entry.id}`;
    this.group.position.fromArray(entry.transform.position);
    this.group.quaternion.fromArray(entry.transform.rotation);
    this.group.scale.fromArray(entry.transform.scale);
    this.restScale = this.group.scale.clone();

    const instance = model.clone(true);
    instance.traverse((node) => {
      if (!node.isMesh) return;
      node.material = node.material.clone();
      node.material.envMap = environment;
      node.material.envMapIntensity = ENV_INTENSITY;
      node.material.userData.baseColor = node.material.color.clone();
      node.material.userData.baseOpacity = node.material.opacity;
      node.material.userData.baseTransparent = node.material.transparent;
      ignoreLampLight(node.material);
      // A ceiling device is hidden most of the time. If it threw shadows, the light in the
      // room would change whenever it appears.
      node.castShadow = !this.ceiling;
      node.receiveShadow = false;
      this.materials.push(node.material);
    });
    this.group.add(instance);
    this.group.updateMatrixWorld(true);

    this.box = new Box3().setFromObject(this.group);
    this.center = this.box.getCenter(new Vector3());
    this.size = this.box.getSize(new Vector3());
    const padded = this.size.clone().addScalar(HIT_PADDING * 2);
    padded.set(Math.max(padded.x, MIN_HIT_SIZE), Math.max(padded.y, MIN_HIT_SIZE), Math.max(padded.z, MIN_HIT_SIZE));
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
    const box = new Box3().setFromObject(mesh);
    const center = box.getCenter(new Vector3());
    const extent = box.getSize(new Vector3());
    const size = Math.max(extent.x, extent.y, extent.z);
    // A soft halo around the lamp: small around a bare bulb, wider around a glowing shade.
    const glow = sprite(softDot());
    glow.scale.setScalar(size < BULB_SIZE ? 0.34 : Math.min(0.9, Math.max(0.5, size * 1.5)));
    glow.position.copy(center).sub(this.center);
    this.effects.add(glow);
    // The bright core: one dot at every `glow` node of the model (the bulb behind a shade, each lens of a spot bar).
    const cores = [];
    instance.traverse((node) => {
      if (!node.name.startsWith("glow")) return;
      const core = sprite(softDot());
      core.scale.setScalar(CORE_SIZE);
      core.position.copy(node.getWorldPosition(new Vector3())).sub(this.center);
      this.effects.add(core);
      cores.push(core);
    });
    if (cores.length > 1) cores.forEach((core) => core.scale.setScalar(CORE_SIZE * 0.7)); // several small heads, not several suns
    // The light on the room is baked (settings.baked, shown through lampLight). A lamp that was
    // not baked borrows one of the scene's fixed lamp lights while it is on (attachLight).
    this.emitter = {
      mesh,
      glow,
      cores,
      shadeGlow: new Color(),
      roomColor: new Color(),
      light: null,
      baked: this.lampLight && settings.baked ? settings.baked : null,
      position: center,
      settings,
      defaultColor: new Color(settings.defaultColor),
      color: new Color(), // what the lamp shows now
      level: 0,
      targetColor: new Color(), // what it is fading to
      target: 0,
    };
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
        return state.state === "cleaning"; // "returning" drives it back into the dock
      default:
        return false;
    }
  }

  /** True when this device is a lamp that is on and needs one of the scene's lamp lights. */
  wantsLight() {
    return Boolean(this.emitter?.settings.castsLight) && !this.emitter.baked && this.emitter.target > 0;
  }

  /** Points a tap can be near to mean this device: its middle and, for a lamp, its light. */
  /** Points of the device that must stay in sight: its middle and, for a long device, both ends. */
  sightPoints() {
    if (!this.sight) {
      this.sight = [this.center];
      const alongX = this.size.x >= this.size.z;
      const half = (alongX ? this.size.x : this.size.z) / 2;
      if (half > 0.35) {
        const offset = alongX ? new Vector3(half * 0.8, 0, 0) : new Vector3(0, 0, half * 0.8);
        this.sight.push(this.center.clone().add(offset), this.center.clone().sub(offset));
      }
    }
    return this.sight;
  }

  tapPoints() {
    return this.emitter ? [this.center, this.emitter.position] : [this.center];
  }

  /** Lend this lamp one of the scene's lamp lights, or take it back (null). */
  attachLight(light) {
    if (!this.emitter || this.emitter.light === light) return;
    this.emitter.light = light;
    if (light) {
      light.position.copy(this.emitter.position);
      light.distance = this.emitter.settings.range;
    }
    this.refresh();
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
      const wasOn = emitter.target > 0;
      emitter.target = active ? this.brightness() : 0;
      if (emitter.target > 0 && !wasOn) this.litSince = ++litCounter;
      this.lightColor(emitter.targetColor);
      if (emitter.level === 0) emitter.color.copy(emitter.targetColor); // a lamp comes on in its color
      this.applyEmitter();
    } else if (active && !this.effect) {
      this.effect = this.createEffect();
    }

    for (const material of this.materials) {
      if (this.emitter && material === this.emitter.mesh.material) continue;
      material.color.copy(material.userData.baseColor).multiplyScalar(visibility);
    }
    this.group.visible = this.presence > 0;
    for (const material of this.materials) {
      const transparent = material.userData.baseTransparent || this.presence < 1;
      if (material.transparent !== transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
      material.opacity = material.userData.baseOpacity * this.presence;
    }
  }

  /** Show the lamp as bright as it is at this moment: shade, halo and its light on the room. */
  applyEmitter() {
    const visibility = 1 - DIM_FACTOR * this.dim;
    const { mesh, glow, cores, shadeGlow, roomColor, light, baked, settings, color, level } = this.emitter;
    const lit = Math.min(1, level / 0.15); // how far the lamp has come on: the first 15 % of brightness
    const material = mesh.material;
    const base = material.userData.baseColor;
    // A lit shade glows in the light color filtered by its own material, and keeps some of
    // its own shading, so it stays a lamp shade and does not turn into a white blob.
    shadeGlow.copy(base).lerp(WHITE, 1 - SHADE_TINT).multiply(color);
    // By day the shade is already bright from the room. It keeps most of that and the glow
    // comes on top, a little weaker: a lit shade must never be darker than the same shade off.
    material.color.copy(base).multiplyScalar(visibility * (1 - (1 - SHADE_BODY) * lit * (1 - 0.6 * this.daylight)));
    material.emissive.copy(shadeGlow);
    material.emissiveIntensity = (0.25 + 0.45 * level) * visibility * lit * (1 - 0.35 * this.daylight);
    // Halo and core belong to the lamp: a hidden ceiling lamp only shows its light on the room.
    const shown = level > 0 && this.presence > 0;
    glow.visible = shown;
    glow.material.color.copy(color);
    glow.material.opacity = (0.07 + 0.15 * level) * visibility * this.presence * lit * (1 - 0.3 * this.daylight);
    for (const core of cores) {
      core.visible = shown;
      core.material.color.copy(color).lerp(WHITE, 0.45);
      core.material.opacity = (0.5 + 0.45 * level) * visibility * this.presence * lit;
    }
    // In full daylight a lamp adds less: the eye is used to the bright room.
    const strength = level * settings.intensity * visibility * (1 - (1 - DAYLIGHT_LAMP_SHARE) * this.daylight);
    // Strongly colored light would leave surfaces of another color almost dark. Part of it counts as white.
    const grey = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
    roomColor.setRGB(grey, grey, grey).lerp(color, 1 - ROOM_WHITE_SHARE);
    if (baked) this.lampLight.setLamp(baked, roomColor, strength);
    if (light) {
      light.color.copy(roomColor);
      light.intensity = strength * POINT_LIGHT_GAIN;
    }
  }

  /** Move the lamp towards the brightness and color it should have, or another device's animation in or out. Returns true while it is still changing. */
  fade(dt) {
    const emitter = this.emitter;
    if (!emitter) return this.fadeEffect(dt);
    const recolor = emitter.level > 0 && !emitter.color.equals(emitter.targetColor);
    if (emitter.level === emitter.target && !recolor) return false;
    const step = dt / LAMP_FADE_SECONDS;
    const gap = emitter.target - emitter.level;
    emitter.level = Math.abs(gap) <= step ? emitter.target : emitter.level + Math.sign(gap) * step;
    if (recolor) {
      const { color, targetColor } = emitter;
      color.lerp(targetColor, Math.min(1, step * 2));
      if (Math.abs(color.r - targetColor.r) + Math.abs(color.g - targetColor.g) + Math.abs(color.b - targetColor.b) < 0.01) color.copy(targetColor);
    }
    this.applyEmitter();
    return true;
  }

  /** Let the working animation come in and go out softly. Returns true while it is still changing. */
  fadeEffect(dt) {
    const effect = this.effect;
    if (!effect) return false;
    const target = this.isActive() ? 1 : 0;
    if (this.effectLevel === target) return false;
    const step = dt / (target ? effect.fadeIn : effect.fadeOut);
    const gap = target - this.effectLevel;
    this.effectLevel = Math.abs(gap) <= step ? target : this.effectLevel + Math.sign(gap) * step;
    effect.group.visible = this.effectLevel > 0;
    if (this.effectLevel === 0) effect.rest();
    return true;
  }

  /**
   * The animation that shows a device working. A speaker sends out rings of sound and thumps
   * lightly. A radiator turns warm and lines of heat rise from it. A robot vacuum leaves its
   * dock and works the floor in front of it. Everything else breathes a slow halo.
   *
   * `update(seconds, visibility, level)` draws one moment: `level` runs from 0 to 1 while the
   * animation comes in, `visibility` also holds the dimming of other rooms. `rest` puts the
   * device back as it was.
   */
  createEffect() {
    const group = new Group();
    group.visible = false; // fadeEffect shows it
    this.effects.add(group);
    const color = EFFECT_COLORS[this.type] ?? EFFECT_COLORS.sensor;
    const reach = Math.max(this.size.x, this.size.y, this.size.z);
    const add = (texture, count) => {
      const created = [];
      for (let index = 0; index < count; index += 1) {
        const item = sprite(texture, { additive: false }); // plain color: additive light would vanish on a bright daytime wall
        item.visible = true;
        item.material.color.copy(color);
        group.add(item);
        created.push(item);
      }
      return created;
    };
    const base = { group, fadeIn: EFFECT_FADE_IN, fadeOut: EFFECT_FADE_OUT, lift: EFFECT_LIFT };

    /** A soft pool of light on the floor, as a child of `parent`. `forward` moves it out from the wall. */
    const floorPool = (parent, forward = 0, texture = lightPool()) => {
      const pool = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: texture, color: color.clone(), transparent: true, opacity: 0, depthWrite: false }));
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(0, 0.006, forward); // just above the floor
      pool.renderOrder = 10;
      parent.add(pool);
      return pool;
    };
    const night = () => 1 - this.daylight;

    /** How much larger to draw something of `size` meters, so it is at least `pixels` tall on screen. */
    const grow = (pixels, size, metersPerPixel, most) => Math.min(most, Math.max(1, (pixels * metersPerPixel) / size));

    if (this.type === "media_player") {
      const rings = add(softRing(), 3);
      for (const item of rings) item.material.depthTest = false; // always whole: a shelf board above the speaker must not cut them
      const first = Math.min(0.5, Math.max(0.24, reach * 0.6));
      return {
        ...base,
        update: (seconds, visibility, level, metersPerPixel) => {
          const larger = grow(MIN_RING_PIXELS, first, metersPerPixel, 1.8);
          rings.forEach((item, index) => {
            const phase = (seconds / 2.1 + index / rings.length) % 1; // each ring leaves, grows and fades
            item.scale.setScalar((first + 0.5 * phase) * larger);
            // In the dark a ring glows by itself: it needs less.
            item.material.opacity = 0.8 * (1 - 0.2 * night()) * Math.pow(1 - phase, 1.5) * Math.min(1, phase * 8) * visibility;
          });
          // The speaker thumps: a short swell a little under twice a second.
          const beat = Math.pow(Math.max(0, Math.sin(seconds * Math.PI * 3.4)), 8);
          this.group.scale.copy(this.restScale).multiplyScalar(1 + 0.035 * beat * level);
        },
        rest: () => this.group.scale.copy(this.restScale),
      };
    }

    if (this.type === "climate") {
      // Heat: a few thin wavy lines rise from the top of the radiator and fade, the radiator
      // glows faintly, and warm light lies on the floor in front of it. That pool is what
      // one sees from far away. The lines start at times spread by the golden ratio, so no
      // two of them move in step.
      const alongX = this.size.x >= this.size.z;
      const width = alongX ? this.size.x : this.size.z;
      const top = this.size.y / 2;
      const lines = add(heatLine(), Math.min(5, Math.max(2, Math.round(width / 0.32))));
      // The models stand with their back at the wall and reach into the room along +Z.
      const pool = floorPool(this.group, 0.32, softDot());
      pool.scale.set(width + 1.3, 1.9, 1);
      // Only the heating body glows: not its shelf, valve or thermostat.
      const glowing = [];
      this.group.getObjectByName("body")?.traverse((node) => {
        if (node.isMesh) glowing.push(node.material);
      });
      if (!glowing.length) glowing.push(...this.materials);
      return {
        ...base,
        lift: 0.15, // the lines stand close above the radiator, in front of the wall behind it
        update: (seconds, visibility, level, metersPerPixel) => {
          const larger = grow(MIN_LINE_PIXELS, HEAT_LINE_HEIGHT, metersPerPixel, 3.2);
          lines.forEach((item, index) => {
            const phase = (seconds / HEAT_RISE_SECONDS + index * 0.618) % 1;
            const sway = 0.01 * Math.sin(seconds * 1.7 + index * 2.4);
            const side = ((index + 0.5) / lines.length - 0.5) * width * 0.8 + sway;
            const height = HEAT_LINE_HEIGHT * (0.85 + 0.3 * phase) * larger;
            item.position.set(alongX ? side : 0, top + height / 2 - 0.02 + 0.1 * larger * phase, alongX ? 0 : side);
            item.scale.set(0.068 * Math.pow(larger, 0.7), height, 1);
            // By day the lines stand against bright walls and floors: darker and denser.
            item.material.color.lerpColors(HEAT_LINE_NIGHT, HEAT_LINE_DAY, this.daylight);
            item.material.opacity = (0.78 + 0.17 * this.daylight) * Math.sin(Math.PI * phase) * visibility;
          });
          const breath = 0.5 + 0.5 * Math.sin(seconds * 1.4);
          pool.material.color.lerpColors(HEAT_POOL_NIGHT, HEAT_POOL_DAY, this.daylight);
          pool.material.opacity = (0.36 + 0.2 * this.daylight + 0.08 * breath) * visibility;
          // The body glows faintly: light peach, also in the dark.
          const warmth = (0.14 + 0.03 * breath + 0.03 * night()) * visibility;
          for (const material of glowing) {
            material.emissive.copy(HEAT_GLOW);
            material.emissiveIntensity = warmth;
          }
        },
        rest: () => {
          pool.material.opacity = 0;
          for (const material of glowing) material.emissiveIntensity = 0;
        },
      };
    }

    const robot = this.type === "vacuum" ? this.group.getObjectByName("robot") : null;
    if (robot) {
      // The robot drives out of its dock and works the floor in front of it in a slow figure
      // of eight, on a soft pool of light, a little towards the middle of the room. Where the
      // real robot is, the viewer does not know: this only says "it is cleaning". Switched
      // off, it drives back in.
      const home = robot.position.clone();
      const glow = floorPool(robot);
      const middle = this.roomCenter ? this.group.worldToLocal(this.roomCenter.clone()) : null;
      const aside = middle ? Math.max(-ROBOT_ASIDE, Math.min(ROBOT_ASIDE, middle.x - home.x)) : 0;
      const place = (seconds, out) => {
        const forward = (ROBOT_OUT + 0.13 * Math.sin(seconds * 1.5)) * out; // away from the dock: local +Z
        const sideways = (aside + 0.2 * Math.sin(seconds * 0.75)) * out;
        robot.position.set(home.x + sideways, home.y, home.z + forward);
        return { forward, sideways };
      };
      return {
        ...base,
        fadeIn: 1.3,
        fadeOut: 1.3,
        update: (seconds, visibility, level, metersPerPixel) => {
          const before = place(seconds - 0.05, level);
          const now = place(seconds, level);
          // It looks where it is going. Parked, it looks out of the dock.
          const heading = Math.atan2(now.sideways - before.sideways, now.forward - before.forward);
          robot.rotation.y = heading * level;
          const breath = 0.5 + 0.5 * Math.sin(seconds * 2.4);
          glow.scale.setScalar((0.8 + 0.05 * breath) * grow(MIN_POOL_PIXELS, 0.8, metersPerPixel, 1.6));
          glow.material.opacity = (0.45 + 0.2 * this.daylight + 0.15 * breath) * visibility;
        },
        rest: () => {
          robot.position.copy(home);
          robot.rotation.y = 0;
          glow.material.opacity = 0;
        },
      };
    }

    const [halo] = add(softDot(), 1);
    return {
      ...base,
      update: (seconds, visibility) => {
        const breath = 0.5 + 0.5 * Math.sin(seconds * 2.4);
        halo.scale.setScalar(Math.max(0.5, reach * (1.5 + 0.3 * breath)));
        halo.material.opacity = (0.22 + 0.2 * breath) * visibility;
      },
      rest: () => {},
    };
  }

  /**
   * Per-frame animation. `towardCamera` is the direction from the house to the camera: the
   * animation is drawn a little in front of its device, so the wall or screen behind it does
   * not cut through it. `metersPerPixel` is the scale of the view: zoomed out, the animation
   * is drawn larger, so it stays readable. Returns true while something is animating.
   */
  animate(now, towardCamera = null, metersPerPixel = 0) {
    const effect = this.effect;
    if (!effect || this.effectLevel === 0) return false;
    if (towardCamera) effect.group.position.copy(towardCamera).multiplyScalar(effect.lift);
    const level = this.effectLevel * this.effectLevel * (3 - 2 * this.effectLevel); // eased
    effect.update(now / 1000, (1 - DIM_FACTOR * this.dim) * level, level, metersPerPixel);
    return true;
  }

  /**
   * Ambient light level of the scene (1 = day, lower = evening), so unlit devices darken with
   * the room, and the daylight level (1 = day, 0 = night), so a lamp stands out more the darker it is.
   */
  setAmbient(level, daylight = 1) {
    for (const material of this.materials) material.envMapIntensity = ENV_INTENSITY * level;
    if (daylight !== this.daylight) {
      this.daylight = daylight;
      this.refresh();
    }
  }

  setDim(value) {
    if (value === this.dim) return; // exact: a tolerance here would leave the easing in main.js unfinished forever
    this.dim = value;
    this.refresh();
  }

  /** 1 = shown, 0 = hidden. */
  setPresence(value) {
    if (value === this.presence) return;
    this.presence = value;
    this.refresh();
  }
}
