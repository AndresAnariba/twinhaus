// Outdoors: the live sun with its shadows, drifting cloud shadows, the weather (wind, rain,
// snow, hail, fog, lightning) and what it leaves on the ground (puddles, snow), and the garden
// around the house.
//
// Product vision and the owner's answers (TwinhausCmp/delivery/Phase_1_Spec/notes/_app.md):
// the model always shows the real sun and weather; shadows fall from where the sun really
// stands; the light follows the sun's height with a short twilight; rain, snow and wind are
// clearly visible and keep moving; grass around the house sways with the real wind. Rain and
// snow fall around the open house, never into its rooms.
//
// This module holds the sun, the sky and the weather state. The garden is lawn.js, what falls
// and blows is precipitation.js. Everything is drawn by a fixed set of objects whose shaders
// are built once: weather changes only move numbers, so switching it never stalls the phone.

import { Color, DataTexture, DirectionalLight, Fog, LinearFilter, LinearMipmapLinearFilter, MathUtils, Matrix4, NoColorSpace, RepeatWrapping, RGBAFormat, Vector2, Vector3, Vector4 } from "three";

import { Lawn } from "./lawn.js";
import { Precipitation } from "./precipitation.js";
import { TREE_SHADOWS, addSunShade, extendShader, houseFootprint, outdoorArea, random, tilingNoise } from "./shaderkit.js";
import { SUN_STRENGTH, daylightFromElevation, floorDirection, planAngleToBearing, sunColor, sunDirection, sunStrength } from "./sky.js";

// The garden fills the screen in the whole-house view, on a phone held upright too: it reaches
// this many house radii (and at least this many meters) beyond the house, then fades out.
const GARDEN_REACH = { radii: 2.7, meters: 16, corner: 9, fade: 5 };
const HOUSE_CLEARANCE = 0.45; // no grass and no rain this close to the rooms (covers the outer walls)
const NEAR_HOUSE = 1.3; // within this distance of the rooms the grass is low
const SHADOW_REACH = 9; // meters around the house that the sun's shadow map covers: the house, and the meadow its shadow falls on
const TREE_TOP = 1; // stones near the house fit into it too
// Everything outdoors moves on a clock that ticks 24 times a second, the rate of film: it
// suits the painted garden, and while nothing else moves the viewer draws only on a tick,
// which keeps wind and rain cheap on a phone. Touching the view draws at the full rate.
export const OUTDOOR_FPS = 24;
const FLASH_STEPS = [1, 1, 0.2, 0.2, 0.7, 0.6, 0.45, 0.3, 0.2, 0.1]; // a lightning flash, tick by tick
const NIGHT_GARDEN = new Color().setRGB(0.62, 0.64, 1.0); // moonlight on the garden: blue, a little violet

// Home Assistant's weather conditions (weather entity `state`). clouds: share of the sky;
// rain, snow, hail: how much falls (0..1); fog; lightning; wind: km/h when the entity gives none.
export const CONDITIONS = {
  sunny: { clouds: 0 },
  "clear-night": { clouds: 0 },
  partlycloudy: { clouds: 0.45 },
  cloudy: { clouds: 0.93 },
  fog: { clouds: 0.85, fog: 1 },
  rainy: { clouds: 0.96, rain: 0.6 },
  pouring: { clouds: 1, rain: 1 },
  lightning: { clouds: 0.9, lightning: 1 },
  "lightning-rainy": { clouds: 1, rain: 0.85, lightning: 1 },
  snowy: { clouds: 0.95, snow: 0.8 },
  "snowy-rainy": { clouds: 0.97, rain: 0.35, snow: 0.5 },
  hail: { clouds: 0.95, hail: 0.75 },
  windy: { clouds: 0.15, wind: 40 },
  "windy-variant": { clouds: 0.5, wind: 40 },
  exceptional: { clouds: 0.9 },
};
const DEFAULT_WEATHER = { condition: "sunny", windSpeed: 0, windBearing: 270 };
const WEATHER_EASE_SECONDS = 1.6; // a new weather comes in over a few seconds
const FULL_WIND_KMH = 45; // the grass bends fully from this wind speed
const SUN_EASE_SECONDS = 1.2;
// What the weather leaves on the ground. Without values from the app the viewer remembers it
// while it is open: puddles fill in the rain and dry slowly; snow settles and melts slowly.
const PUDDLE_FILL_SECONDS = 25;
const PUDDLE_DRY_SECONDS = 900;
const SNOW_SETTLE_SECONDS = 20;
const SNOW_MELT_SECONDS = 1200;
const GIVEN_EASE_SECONDS = 2; // a value the app sends comes in quickly

const CLOUD_TILE = 28; // meters per repeat of the cloud pattern: clouds of roughly 4 to 10 m, so their edges pass over the house
const CLOUD_SHADE = 0.84; // a cloud takes this share of the direct sun
const SUN_BOUNCE = 0.18; // sunlight that the floors throw back brightens the shade a little
const SUN_SHADOW_SIZE = 2048;
const LAWN_NIGHT_FLOOR = 0.3; // at night the garden keeps this share of its light: moonlight, so it stays visible
// The garden's light: sunlit grass is a warm olive green (about 140, 160, 73 in sRGB), grass in
// the shade about half as bright and clearly cooler (about 76, 110, 64). So in the garden the
// sun is golden and the light of the sky, which is all that reaches the shade, is blue.
const GARDEN_SUN = new Color().setRGB(1.04, 0.85, 0.43);
const GARDEN_SHADE = new Color().setRGB(0.4, 0.63, 1.0);
const GARDEN_OVERCAST = new Color().setRGB(1.2, 1.26, 1.34); // under a closed cloud cover the sky is bright and nearly white: snow is white, not blue
const OVERCAST_TINT = new Color().setRGB(0.93, 0.97, 1.05); // an overcast sky is a little cooler
const WHITE = new Color(1, 1, 1);

export class Outdoors {
  /**
   * `house`: { bounds ({min, max} glTF arrays), groundY, groundLight, rooms (manifest rooms, with polygon) }.
   * `sun`: manifest.house.sun, or null when the lightmap holds the sun (older builds): then
   * there is no live sun, and the weather only changes the sky light and adds its effects.
   * `cameraAzimuth`: the default view (the trees stand behind the house). `cameraDistance`:
   * from the camera to what it looks at (for the fog).
   */
  constructor({ scene, renderer, house, sun, upBearing = 0, cameraAzimuth = 45, cameraDistance = 200 }) {
    this.scene = scene;
    this.house = house;
    this.cameraDistance = cameraDistance;
    this.live = Boolean(sun);
    // The house's own sun, shown until the app sends the real one. It is given like
    // render.sun in house.json (counter-clockwise from plan east), so it keeps its place on
    // the house whichever way the house is turned.
    this.defaultSun = sun ? { planAzimuth: sun.planAzimuth, elevation: sun.elevation } : null;
    this.sunIsDefault = true;
    this.upBearing = upBearing;
    this.surroundings = "grass";
    this.time = 0;
    this.tick = -1; // the last tick of the outdoor clock that was shown
    this.shownAt = 0;
    this.force = true; // show the next update whatever the clock says (after a call from the app)
    this.moving = false;
    this.windTime = 0;
    this.daylight = 1;
    this.cloudOffset = new Vector2();
    this.flash = { level: 0, step: FLASH_STEPS.length, next: 0 };
    this.gardenLight = new Color();
    this.gardenShade = new Color();
    this.sky = { tint: new Color(1, 1, 1), level: 1, changed: true };
    this.casters = true; // the sun's shadow map has to be drawn again
    this.weatherInput = { ...DEFAULT_WEATHER };
    this.given = { puddles: undefined, snowCover: undefined }; // what the app said lies on the ground
    // Eased values: `now` moves towards `target`.
    const zero = { clouds: 0, rain: 0, snow: 0, hail: 0, fog: 0, lightning: 0, wind: 0, snowCover: 0, puddles: 0, wet: 0 };
    this.now = { ...zero };
    this.target = { ...zero };
    this.shown = { puddles: 0, snowCover: 0, wet: 0 }; // the slow values as they were last drawn
    this.windDir = new Vector2(1, 0);
    this.windDirTarget = new Vector2(1, 0);
    this.windVelocity = new Vector2();
    this.dusk = new Color();

    const { bounds } = house;
    const houseRadius = Math.hypot(bounds.max[0] - bounds.min[0], bounds.max[2] - bounds.min[2]) / 2;
    this.houseRadius = houseRadius;
    const margin = Math.max(GARDEN_REACH.meters, GARDEN_REACH.radii * houseRadius);
    this.area = outdoorArea(bounds, house.groundY, { margin, corner: GARDEN_REACH.corner, fade: GARDEN_REACH.fade });
    this.uniforms = this.createUniforms();
    const footprint = houseFootprint(this.area, house.rooms, HOUSE_CLEARANCE, NEAR_HOUSE);
    scene.fog = new Fog(0xffffff, 1e5, 1e5 + 1); // always there, so turning fog on builds no new shaders

    if (this.live) this.createSun();
    this.lawn = new Lawn({ scene, renderer, area: this.area, footprint, uniforms: this.uniforms, live: this.live, cameraAzimuth, houseBounds: bounds });
    this.precipitation = new Precipitation({ scene, area: this.area, footprint, uniforms: this.uniforms, windDir: this.windDir });
    this.sunNow = null;
    this.sunTarget = null;
    this.setSun(null, { animate: false });
    this.setWeather(DEFAULT_WEATHER, { animate: false });
    this.setSurroundings("grass");
  }

  // --- setup ------------------------------------------------------------------------------

  createUniforms() {
    // Cloud pattern: tiling noise whose values are spread evenly over 0..1, so a cloud cover
    // of 45 % shades 45 % of the ground.
    const size = 128;
    const noise = tilingNoise(size, [[3, 1], [6, 0.55], [12, 0.3], [24, 0.15]], random(7));
    const order = Array.from(noise.keys()).sort((a, b) => noise[a] - noise[b]);
    const pixels = new Uint8Array(size * size * 4);
    order.forEach((index, rank) => {
      const value = Math.round((rank / (order.length - 1)) * 255);
      pixels.set([value, value, value, 255], index * 4);
    });
    const clouds = new DataTexture(pixels, size, size, RGBAFormat);
    clouds.wrapS = clouds.wrapT = RepeatWrapping;
    clouds.magFilter = LinearFilter;
    clouds.minFilter = LinearMipmapLinearFilter;
    clouds.generateMipmaps = true;
    clouds.colorSpace = NoColorSpace;
    clouds.needsUpdate = true;
    const area = this.area;
    return {
      twCloudMap: { value: clouds },
      twCloudOffset: { value: this.cloudOffset },
      twCloudScale: { value: 1 / CLOUD_TILE },
      twCloudCover: { value: 0 },
      twCloudShade: { value: CLOUD_SHADE },
      twSky: { value: new Color() },
      twBackground: { value: new Color() },
      twLawnAlpha: { value: 0 },
      twLawnRect: { value: new Vector4(area.centerX, area.centerZ, area.halfX, area.halfZ) },
      twLawnShape: { value: new Vector2(area.corner, area.fade) },
      twLawnArea: { value: new Vector4(area.minX, area.minZ, area.sizeX, area.sizeZ) },
      twSnow: { value: 0 },
      twWet: { value: 0 },
      twPuddles: { value: 0 },
      twPuddleMap: { value: null }, // set by the lawn
      twWind: { value: 0 },
      twWindTime: { value: 0 },
      twWindDir: { value: this.windDir },
      twTime: { value: 0 },
      twGroundY: { value: area.y },
      twBillRight: { value: new Vector3(1, 0, 0) }, // sprites and leaves face the camera (lawn.js)
      twBillUp: { value: new Vector3(0, 1, 0) },
      twCamUp: { value: new Vector3(0, 1, 0) },
      twGardenSun: { value: GARDEN_SUN },
      twTrees: { value: Array.from({ length: TREE_SHADOWS }, () => new Vector4()) }, // filled by the lawn
      twSunDir: { value: new Vector3(0, 0, 0) }, // (0, 0, 0): no sun, no tree shadows
    };
  }

  createSun() {
    const light = new DirectionalLight(0xffffff, 0);
    light.castShadow = true;
    light.shadow.mapSize.set(SUN_SHADOW_SIZE, SUN_SHADOW_SIZE);
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.025;
    light.shadow.radius = 2.5;
    light.shadow.autoUpdate = false; // drawn again only when the sun moves or a wall fades
    light.target.position.set(this.area.centerX, this.area.y, this.area.centerZ);
    this.scene.add(light, light.target);
    this.sunLight = light;
  }

  /** The sun shines on this house material, and clouds drift over it. */
  shadeHouseMaterial(material) {
    if (!this.live) return;
    extendShader(material, "tw-sun", (shader) => addSunShade(shader, this.uniforms, true));
  }

  // --- inputs -----------------------------------------------------------------------------

  /** `{ azimuth, elevation }` in compass degrees, as Home Assistant's sun entity gives them. `null`: the house's default sun. */
  setSun(sun, { animate = true } = {}) {
    const given = sun && typeof sun.azimuth === "number" && typeof sun.elevation === "number";
    const next = given ? { azimuth: ((sun.azimuth % 360) + 360) % 360, elevation: MathUtils.clamp(sun.elevation, -90, 90) } : this.defaultSunPosition();
    this.sunIsDefault = !given;
    this.sunTarget = next;
    if (!animate || !this.sunNow) this.sunNow = { ...next };
    this.casters = true;
    this.force = true;
    return daylightFromElevation(next.elevation);
  }

  defaultSunPosition() {
    if (!this.defaultSun) return { azimuth: 180, elevation: 45 };
    return { azimuth: planAngleToBearing(this.defaultSun.planAzimuth, this.upBearing), elevation: this.defaultSun.elevation };
  }

  /** Which compass bearing plan up points to. Normally from the manifest; the app may correct it. */
  setOrientation(upBearing) {
    if (typeof upBearing !== "number" || !Number.isFinite(upBearing)) return false;
    this.upBearing = ((upBearing % 360) + 360) % 360;
    if (this.sunIsDefault) this.setSun(null, { animate: false });
    this.applyWindDirection(false);
    this.casters = true;
    this.force = true;
    return true;
  }

  /**
   * `{ condition, windSpeed, windBearing, cloudCoverage, puddles, snowCover }`. The first four
   * as the weather entity of Home Assistant gives them: condition is its state, windSpeed in
   * km/h, windBearing in degrees (where the wind comes from), cloudCoverage in percent.
   * `puddles` and `snowCover` (0..1) say what lies on the ground, for when the app knows it
   * from the history (it rained this morning); `null` hands it back to the viewer's own memory.
   * Any of them may be missing.
   */
  setWeather(weather, { animate = true } = {}) {
    const given = weather ?? {};
    const input = weather ? { ...this.weatherInput, ...weather } : { ...DEFAULT_WEATHER };
    delete input.puddles;
    delete input.snowCover;
    // A cloud cover belongs to the report it came with: a new condition without one drops it.
    if ("condition" in given && !("cloudCoverage" in given)) delete input.cloudCoverage;
    if (!CONDITIONS[input.condition]) console.warn(`twinhaus: unknown weather condition '${input.condition}', shown as cloudy`);
    const look = CONDITIONS[input.condition] ?? CONDITIONS.exceptional;
    // The entity's wind speed when it gives one; "windy" without a speed blows at least at the condition's.
    let windSpeed = typeof input.windSpeed === "number" ? input.windSpeed : 0;
    if (look.wind && typeof given.windSpeed !== "number") windSpeed = Math.max(windSpeed, look.wind);
    input.windSpeed = Math.max(0, windSpeed);
    this.weatherInput = input;
    for (const key of ["puddles", "snowCover"]) {
      if (key in given) this.given[key] = typeof given[key] === "number" ? MathUtils.clamp(given[key], 0, 1) : undefined;
    }
    if (!weather) this.given = { puddles: undefined, snowCover: undefined };
    const clouds = typeof input.cloudCoverage === "number" ? MathUtils.clamp(input.cloudCoverage / 100, 0, 1) : look.clouds ?? 0;
    Object.assign(this.target, {
      clouds,
      rain: look.rain ?? 0,
      snow: look.snow ?? 0,
      hail: look.hail ?? 0,
      fog: look.fog ?? 0,
      lightning: look.lightning ?? 0,
      wind: Math.min(1.3, input.windSpeed / FULL_WIND_KMH),
    });
    this.groundTargets();
    this.applyWindDirection(animate);
    this.sky.changed = true;
    this.force = true;
    if (!animate) for (const key of Object.keys(this.target)) this.now[key] = this.target[key];
    return true;
  }

  /** What should lie on the ground now: what falls, or what the app said, whichever is more. */
  groundTargets() {
    const target = this.target;
    const raining = Math.max(target.rain, 0.5 * target.hail);
    target.puddles = Math.max(this.given.puddles ?? 0, raining > 0.05 ? Math.min(1, 0.5 + 0.6 * raining) : 0);
    const snowing = Math.max(target.snow, 0.35 * target.hail);
    target.snowCover = Math.max(this.given.snowCover ?? 0, snowing > 0.05 ? Math.min(0.85, 0.4 + snowing) : 0);
    target.wet = Math.max(raining > 0.05 ? 1 : 0, 0.8 * this.now.puddles);
  }

  applyWindDirection(animate) {
    // The wind blows away from the bearing it comes from.
    const toward = floorDirection((this.weatherInput.windBearing ?? 270) + 180, this.upBearing);
    this.windDirTarget.set(toward.x, toward.z);
    if (!animate) this.windDir.copy(this.windDirTarget);
  }

  /** "grass" (the garden around the house, the default) or "none" (the plain background, with the shadows on it). */
  setSurroundings(name) {
    if (name !== "grass" && name !== "none") {
      console.warn(`twinhaus: unknown surroundings '${name}'`);
      return false;
    }
    this.surroundings = name;
    this.lawn.setVisible(name === "grass");
    this.casters = true; // the trees throw shadows only while they are there
    this.sky.changed = true;
    this.force = true;
    return true;
  }

  /** The page background as it is now (linear), or null when the page is transparent. */
  setBackground(color) {
    if (color) this.uniforms.twBackground.value.copy(color);
    this.uniforms.twLawnAlpha.value = color ? 0 : 1;
    this.lawn.setTransparentPage(!color);
    this.scene.fog.color.copy(color ?? WHITE);
  }

  /** The house's shadows changed (a wall faded or came back): draw the sun's shadow again. */
  shadowsChanged() {
    this.casters = true;
    this.force = true;
  }

  // --- per frame --------------------------------------------------------------------------

  /**
   * Advance by dt seconds. `view` describes the camera: { toCamera, right, up (unit vectors),
   * center (where it looks, on the ground), halfWidth, halfHeight (of the picture, in
   * meters), unitsPerPixel, pixelRatio }. `daylight` 0..1 is the viewer's level (it follows
   * the sun, or the app's setDaylight) and `ambient` the house's light level with it.
   *
   * Returns { moving, changed }: `moving` while something outdoors is animating, `changed`
   * when this call changed the picture. The outdoors changes on its 24-per-second clock, so
   * a caller that draws only when `changed` is true draws wind and rain 24 times a second.
   */
  update(dt, { daylight, ambient, view }) {
    this.time += dt;
    const garden = this.surroundings === "grass";
    // What follows the camera is done on every call, so it stays smooth while the view moves.
    const treesFading = garden && this.lawn.updateView(dt, view);
    this.precipitation.follow(view);
    if (daylight !== this.daylight) this.force = true; // the garden's light and the dusk tone follow the daylight

    const tick = Math.floor(this.time * OUTDOOR_FPS);
    const forced = this.force;
    if (tick === this.tick && !forced) return { moving: this.moving, changed: treesFading };
    const ticked = tick !== this.tick;
    const elapsed = this.time - this.shownAt;
    this.shownAt = this.time;
    this.tick = tick;
    this.force = false;
    this.daylight = daylight;

    let easing = false;
    let nudged = false;
    const ease = (key, seconds) => {
      const current = this.now[key];
      const target = this.target[key];
      if (Math.abs(target - current) < 0.001) {
        if (current !== target) {
          this.now[key] = target;
          easing = true;
        }
        return;
      }
      this.now[key] = current + (target - current) * (1 - Math.exp(-elapsed / seconds));
      easing = true;
    };
    // Puddles dry and snow melts over many minutes. That is no reason to draw 24 pictures a
    // second: such a value is drawn again only when it has changed enough to see.
    const creep = (key, seconds) => {
      const before = easing;
      ease(key, seconds);
      easing = before; // a slow value never keeps the picture moving by itself
      const gap = Math.abs(this.now[key] - this.shown[key]);
      if (gap === 0) return;
      if (seconds <= 5) easing = true; // a quick change (rain setting in, a value from the app): smooth
      else if (gap > 0.004 || this.now[key] === this.target[key]) nudged = true; // a slow one: now and then
      else return;
      this.shown[key] = this.now[key];
    };
    for (const key of ["clouds", "rain", "snow", "hail", "fog", "lightning", "wind"]) ease(key, WEATHER_EASE_SECONDS);
    this.groundTargets();
    const quick = (key) => this.given[key] !== undefined && this.given[key] >= this.target[key] - 1e-6;
    creep("puddles", quick("puddles") ? GIVEN_EASE_SECONDS : this.target.puddles > this.now.puddles ? PUDDLE_FILL_SECONDS : PUDDLE_DRY_SECONDS);
    creep("snowCover", quick("snowCover") ? GIVEN_EASE_SECONDS : this.target.snowCover > this.now.snowCover ? SNOW_SETTLE_SECONDS : SNOW_MELT_SECONDS);
    creep("wet", this.target.wet > this.now.wet ? 4 : 60);
    if (this.windDir.distanceToSquared(this.windDirTarget) > 1e-6) {
      this.windDir.lerp(this.windDirTarget, 1 - Math.exp(-elapsed / WEATHER_EASE_SECONDS)).normalize();
      easing = true;
    }

    const now = this.now;
    const u = this.uniforms;
    const windKmh = now.wind * FULL_WIND_KMH;
    this.windTime += elapsed * (0.5 + 1.8 * now.wind);
    u.twTime.value = tick / OUTDOOR_FPS;
    u.twWindTime.value = this.windTime;
    u.twWind.value = now.wind;
    u.twSnow.value = now.snowCover;
    u.twWet.value = now.wet;
    u.twPuddles.value = now.puddles;
    // Cloud shadows drift with the wind, slower than real ones: calm, but clearly moving.
    const drift = (0.35 + 0.03 * windKmh) / CLOUD_TILE;
    this.cloudOffset.addScaledVector(this.windDir, -elapsed * drift);
    this.cloudOffset.set(this.cloudOffset.x % 1, this.cloudOffset.y % 1);
    u.twCloudCover.value = now.clouds;

    // Lightning: now and then a double flash, a few ticks long.
    const flashBefore = this.flash.level;
    if (ticked && this.flash.step < FLASH_STEPS.length) this.flash.step += 1;
    if (now.lightning > 0.5 && this.time >= this.flash.next) {
      this.flash.step = 0;
      this.flash.next = this.time + 5 + 8 * Math.random();
    }
    this.flash.level = now.lightning > 0.5 ? FLASH_STEPS[this.flash.step] ?? 0 : 0;
    const flashing = this.flash.level > 0 || flashBefore > 0;

    if (treesFading) this.casters = true;
    const sunMoving = this.updateSun(elapsed, daylight);
    this.updateSky(daylight, ambient);
    if (easing || flashing || forced) this.sky.changed = true; // fog and rain also tint the background
    this.windVelocity.copy(this.windDir).multiplyScalar((windKmh / 3.6) * 0.55); // m/s, a little calmer than real
    const falling = this.precipitation.update({ rain: now.rain, snow: now.snow, hail: now.hail, wind: now.wind, windVelocity: this.windVelocity, fullWindKmh: FULL_WIND_KMH, toCamera: view.toCamera, unitsPerPixel: view.unitsPerPixel, pixelRatio: view.pixelRatio, daylight, garden });
    this.updateFog();

    const swaying = garden && now.wind > 0.002;
    const drifting = this.live && now.clouds > 0.01 && now.clouds < 0.99;
    // Glints on leftover puddles are no reason to keep drawing: they move when something else does.
    this.moving = easing || sunMoving || swaying || falling || drifting || flashing;
    return { moving: this.moving, changed: this.moving || forced || treesFading || nudged };
  }

  updateSun(dt, daylight) {
    if (!this.live) return false;
    const now = this.sunNow;
    const target = this.sunTarget;
    let moving = false;
    const turn = ((((target.azimuth - now.azimuth) % 360) + 540) % 360) - 180;
    if (Math.abs(turn) > 0.01 || Math.abs(target.elevation - now.elevation) > 0.01) {
      const k = 1 - Math.exp(-dt / SUN_EASE_SECONDS);
      now.azimuth = (now.azimuth + turn * k + 360) % 360;
      now.elevation += (target.elevation - now.elevation) * k;
      moving = true;
    } else if (now.azimuth !== target.azimuth || now.elevation !== target.elevation) {
      now.azimuth = target.azimuth;
      now.elevation = target.elevation;
      moving = true;
    }
    const light = this.sunLight;
    const area = this.area;
    const direction = sunDirection(now.azimuth, Math.max(0.5, now.elevation), this.upBearing);
    this.uniforms.twSunDir.value.copy(direction).multiplyScalar(now.elevation > 0 ? 1 : 0); // the trees' shadows on the meadow follow
    const center = new Vector3(area.centerX, area.y, area.centerZ);
    light.position.copy(center).addScaledVector(direction, 60);
    light.target.position.copy(center);
    sunColor(now.elevation, light.color);
    light.intensity = SUN_STRENGTH * sunStrength(now.elevation) * daylight * (1 - 0.12 * this.now.fog);
    light.shadow.intensity = 1 - 0.5 * this.now.fog;
    light.shadow.radius = 2.5 + 3 * this.now.clouds;
    if (this.lawn.catcher) this.lawn.catcher.material.opacity = 0.22 * (1 - 0.8 * this.now.clouds) * Math.min(1, light.intensity / SUN_STRENGTH);
    if (moving || this.casters) {
      this.fitShadow();
      light.shadow.needsUpdate = true;
      this.casters = false;
    }
    return moving;
  }

  /**
   * Fit the sun's shadow camera around the house and the trees near it. The garden beyond
   * gets no shadow map: it is far from everything that could shade it, and a smaller area
   * keeps the shadows sharp and the far garden cheap to draw.
   */
  fitShadow() {
    const area = this.area;
    const bounds = this.house.bounds;
    const camera = this.sunLight.shadow.camera;
    camera.position.copy(this.sunLight.position);
    camera.lookAt(this.sunLight.target.position);
    camera.updateMatrixWorld(true);
    const inverse = new Matrix4().copy(camera.matrixWorld).invert();
    const corner = new Vector3();
    let [left, right, bottom, top, near, far] = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    for (const x of [bounds.min[0] - SHADOW_REACH, bounds.max[0] + SHADOW_REACH]) {
      for (const z of [bounds.min[2] - SHADOW_REACH, bounds.max[2] + SHADOW_REACH]) {
        for (const y of [area.y, Math.max(area.top + 0.3, area.y + TREE_TOP)]) {
          corner.set(x, y, z).applyMatrix4(inverse);
          left = Math.min(left, corner.x);
          right = Math.max(right, corner.x);
          bottom = Math.min(bottom, corner.y);
          top = Math.max(top, corner.y);
          near = Math.min(near, -corner.z);
          far = Math.max(far, -corner.z);
        }
      }
    }
    Object.assign(camera, { left, right, bottom, top, near: Math.max(0.1, near - 1), far: far + 1 });
    camera.updateProjectionMatrix();
  }

  updateSky(daylight, ambient) {
    const now = this.now;
    const sunUp = this.live ? sunStrength(this.sunNow.elevation) * daylight : 0;
    const before = this.sky.tint.clone();
    const beforeLevel = this.sky.level;
    // An overcast sky is a little brighter as a source of soft light; rain darkens it. A build
    // whose lightmap holds the sun loses part of its light when clouds come.
    const heavy = MathUtils.smoothstep(now.clouds, 0.5, 1);
    let level = this.live ? 1 + 0.25 * heavy + SUN_BOUNCE * sunUp * (1 - now.clouds) : 1 - 0.32 * heavy;
    level *= 1 - 0.16 * now.rain - 0.08 * now.hail + 0.06 * now.snow;
    level *= 1 + 1.6 * this.flash.level;
    this.sky.level = level;
    this.sky.tint.copy(WHITE).lerp(OVERCAST_TINT, now.clouds).multiplyScalar(level);
    // The garden has no lightmap: it takes the sky light of open ground, as the bake measured
    // it. At night it keeps a share of it, as blue moonlight, so the garden stays visible.
    const open = this.house.groundLight ?? [0.55, 0.55, 0.55];
    this.gardenLight.lerpColors(NIGHT_GARDEN, WHITE, daylight);
    this.uniforms.twSky.value.setRGB(open[0], open[1], open[2]).multiply(this.sky.tint).multiply(this.gardenLight).multiply(this.gardenShade.lerpColors(GARDEN_SHADE, GARDEN_OVERCAST, now.clouds)).multiplyScalar(Math.PI * Math.max(ambient, LAWN_NIGHT_FLOOR));
    if (!this.sky.tint.equals(before) || level !== beforeLevel) this.sky.changed = true;
  }

  /**
   * Change the background for the time of day and the weather: a soft dusk tone in the
   * twilight, greyer under clouds, darker in rain, paler in fog, bright in a flash.
   */
  tintBackground(color) {
    const now = this.now;
    const grey = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
    const twilight = 1 - Math.abs(2 * this.daylight - 1);
    color.lerp(this.dusk.setRGB(grey * 1.12, grey * 0.94, grey * 1.1), 0.4 * twilight * (1 - now.clouds * 0.7));
    color.lerp(this.dusk.setRGB(grey, grey, grey * 1.03), 0.35 * now.clouds);
    color.multiplyScalar(1 - 0.06 * now.clouds - 0.12 * now.rain - 0.05 * now.hail);
    color.lerp(this.dusk.setRGB(grey * 1.08 + 0.04, grey * 1.1 + 0.04, grey * 1.12 + 0.05), 0.3 * now.fog);
    color.lerp(WHITE, 0.32 * this.flash.level);
    return color;
  }

  updateFog() {
    const fog = this.scene.fog;
    const amount = this.now.fog;
    if (amount < 0.01) {
      fog.near = 1e5;
      fog.far = 1e5 + 1;
      return;
    }
    const radius = this.houseRadius;
    fog.near = this.cameraDistance - 2.2 * radius + (1 - amount) * 8 * radius;
    fog.far = fog.near + 7 * radius;
  }

  // --- tests ------------------------------------------------------------------------------

  getState() {
    const sun = this.sunNow ?? this.defaultSunPosition();
    const direction = sunDirection(sun.azimuth, sun.elevation, this.upBearing);
    const round = (value, digits = 3) => Math.round(value * 10 ** digits) / 10 ** digits;
    return {
      sun: {
        live: this.live,
        azimuth: round(sun.azimuth, 2),
        elevation: round(sun.elevation, 2),
        direction: direction.toArray().map((value) => round(value)),
        strength: this.live ? round(this.sunLight.intensity / SUN_STRENGTH) : 0,
      },
      upBearing: this.upBearing,
      surroundings: this.surroundings,
      grassTufts: this.lawn.tuftCount,
      trees: this.lawn.treeCount,
      weather: {
        condition: this.weatherInput.condition,
        windSpeed: this.weatherInput.windSpeed,
        windBearing: this.weatherInput.windBearing,
        windDirection: [round(this.windDir.x), round(this.windDir.y)],
        clouds: round(this.now.clouds),
        rain: round(this.now.rain),
        snow: round(this.now.snow),
        hail: round(this.now.hail),
        fog: round(this.now.fog),
        lightning: this.now.lightning > 0.5,
        puddles: round(this.now.puddles),
        snowCover: round(this.now.snowCover),
      },
      ...this.precipitation.getState(),
    };
  }
}
