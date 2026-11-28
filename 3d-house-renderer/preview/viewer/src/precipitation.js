// What falls and what blows: rain with its splashes, snow, hail, and the white lines of a
// stronger wind, drawn softly to go with the painted garden: streaks that fade towards their
// tail, round flakes, thin rings. All of it falls around the house and never into the rooms: a drop over the house, or
// one that the camera would see in front of the rooms, is simply not drawn (the product
// vision: rain and snow fall around the open house, not into it).
//
// The drops fall in a square window of ground that follows the view, so the screen shows
// about the same number of them at every zoom. Each drop keeps its place on the ground while
// the window moves. Every drop moves on the graphics card from its seed and the clock; how
// many are shown (`amount`) is a number, so more or less rain never builds a new shader.

import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, MathUtils, Mesh, NormalBlending, Points, ShaderMaterial, Vector2, Vector3 } from "three";

import { random } from "./shaderkit.js";

const FALL_HEIGHT = 5; // meters above the ground where rain and snow start
const RAIN_DROPS = 9000;
const SNOW_FLAKES = 5000;
const HAIL_STONES = 3000;
const SPLASHES = 1600;
export const WIND_TRAILS = 44; // white lines that drift with a stronger wind
const RAIN_SPEED = 7.5; // m/s
const SNOW_SPEED = 0.75;
const HAIL_SPEED = 11;
const RAIN_STREAK = 0.3; // meters: rain is seen as dashes
const RAIN_STREAK_PIXELS = 26; // and never shorter than this on screen
const RAIN_WIDTH_PIXELS = 2.4;
const SNOW_SIZE_PIXELS = 6;
const HAIL_SIZE_PIXELS = 3;
const WINDOW_STEP = 12; // meters: the window is 12, 24, 48 or 96 m wide, whatever the view needs
const WINDOW_MAX = 96;
const WIND_TRAIL_FROM = 0.22; // share of full wind (about 10 km/h) where the first trails appear
const RAIN_DAY = new Color("#7f95b3"); // against the garden's greens and the light background
const RAIN_NIGHT = new Color("#c9d5e6");

const PARS = /* glsl */ `
uniform float twTime;
uniform vec2 areaMin;
uniform vec2 areaSize;
uniform vec2 maskMin;
uniform vec2 maskSize;
uniform float groundY;
uniform float fallHeight;
uniform vec2 wind;
uniform float amount;
uniform sampler2D mask;
uniform float unitsPerPixel;
uniform float pixelRatio;
uniform vec3 cameraDir;
uniform float fallSpeed;
uniform float pointSize;
uniform float flutter;
uniform vec4 twLawnRect;
uniform vec2 twLawnShape;
attribute vec4 seed;
varying float vKeep;
// A place in the window that stays where it is on the ground while the window follows the view.
vec2 placeIn( vec2 offset ) {
	return areaMin + mod( offset - areaMin, areaSize );
}
float houseAt( vec2 xz ) {
	return texture2D( mask, ( xz - maskMin ) / maskSize ).r;
}
// Falls from the top of the window and, carried by the wind, wraps around inside it. vKeep is
// 0 for the share of drops not needed now, for drops over the house, and for drops that the
// camera would see in front of the rooms: in the picture nothing falls into the house.
vec3 fall( float speed, vec2 sway ) {
	float fallen = mod( twTime * speed + seed.z * fallHeight, fallHeight );
	vec2 xz = placeIn( seed.xy * areaSize + wind * ( fallen / speed ) + sway );
	vec2 behind = xz - cameraDir.xz * ( ( fallHeight - fallen ) / max( cameraDir.y, 0.2 ) ); // the ground the camera sees behind the drop
	vKeep = step( fract( seed.w * 7.13 + seed.z * 3.1 ), amount ) * step( max( houseAt( xz ), houseAt( behind ) ), 0.5 );
	return vec3( xz.x, groundY + fallHeight - fallen, xz.y );
}
float twLawnEdge( vec2 xz ) {
	vec2 q = abs( xz - twLawnRect.xy ) - ( twLawnRect.zw - twLawnShape.x );
	float outside = length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - twLawnShape.x;
	return clamp( - outside / twLawnShape.y, 0.0, 1.0 );
}
// A new place for every round of an effect that repeats.
vec2 spotOf( float cycle ) {
	return fract( sin( vec2( cycle * 12.9898 + seed.x * 78.233, cycle * 39.425 + seed.y * 11.13 ) ) * 43758.5453 );
}
`;
const HIDDEN = "if ( vKeep < 0.5 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );"; // outside the screen: drawn by nobody

function quads(corners, count, seed) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(corners, 3));
  geometry.setIndex(Array.from({ length: corners.length / 3 - 2 }, (_, row) => (row % 2 ? [row, row + 2, row + 1] : [row, row + 1, row + 2])).flat());
  const rand = random(seed);
  geometry.setAttribute("seed", new InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, rand), 4));
  geometry.instanceCount = count;
  return geometry;
}

export class Precipitation {
  /** `area`: the garden (shaderkit.outdoorArea); `footprint`: shaderkit.houseFootprint; `uniforms`: the shared outdoor uniforms. */
  constructor({ scene, area, footprint, uniforms, windDir }) {
    this.windowMin = new Vector2(area.minX, area.minZ);
    this.windowSize = new Vector2(WINDOW_STEP * 4, WINDOW_STEP * 4);
    const common = () => ({
      twTime: uniforms.twTime,
      areaMin: { value: this.windowMin },
      areaSize: { value: this.windowSize },
      maskMin: { value: new Vector2(area.minX, area.minZ) },
      maskSize: { value: new Vector2(area.sizeX, area.sizeZ) },
      groundY: { value: area.y },
      fallHeight: { value: FALL_HEIGHT },
      wind: { value: new Vector2() },
      amount: { value: 0 },
      mask: { value: footprint.texture },
      color: { value: new Color() },
      opacity: { value: 1 },
      unitsPerPixel: { value: 0.01 },
      pixelRatio: { value: 1 },
      cameraDir: { value: new Vector3(0, 1, 0) },
      fallSpeed: { value: 1 },
      pointSize: { value: 3 },
      flutter: { value: 1 },
      twLawnRect: uniforms.twLawnRect,
      twLawnShape: uniforms.twLawnShape,
    });
    const material = (uniformsOf, vertexShader, fragmentShader) =>
      new ShaderMaterial({ uniforms: uniformsOf, vertexShader: `${PARS}\n${vertexShader}`, fragmentShader, transparent: true, depthWrite: false, side: DoubleSide, blending: NormalBlending });

    // Rain: flat dashes along the way they fall, a few pixels wide whatever the zoom, with a
    // lighter head.
    this.rain = new Mesh(
      quads([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], RAIN_DROPS, 21),
      material(
        { ...common(), streak: { value: RAIN_STREAK }, widthPx: { value: RAIN_WIDTH_PIXELS } },
        /* glsl */ `
uniform float streak;
uniform float widthPx;
varying vec2 vCorner;
void main() {
	float speed = fallSpeed * ( 0.8 + 0.4 * seed.w );
	vec3 head = fall( speed, vec2( 0.0 ) );
	vec3 velocity = normalize( vec3( wind.x, - speed, wind.y ) );
	vec3 across = normalize( cross( velocity, cameraDir ) ) * widthPx * unitsPerPixel * 0.5;
	float streakLength = max( streak, ${RAIN_STREAK_PIXELS.toFixed(1)} * unitsPerPixel ) * ( 0.8 + 0.4 * fract( seed.w * 5.1 ) );
	vec3 p = head - velocity * position.y * streakLength + across * position.x;
	vCorner = position.xy;
	gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
	${HIDDEN}
}`,
        /* glsl */ `
uniform vec3 color;
uniform float opacity;
varying vec2 vCorner;
void main() {
	float alpha = opacity * ( 1.0 - abs( vCorner.x ) * 0.5 ) * ( 1.0 - vCorner.y * 0.75 ); // a bright head, a fading tail
	gl_FragColor = vec4( mix( color, vec3( 1.0 ), 0.3 * ( 1.0 - vCorner.y ) ), alpha );
	#include <colorspace_fragment>
}`,
      ),
    );

    // Snow and hail: square flakes with a grey edge, so they also show against something light.
    const flakes = (count, seed) => {
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new Float32BufferAttribute(new Float32Array(count * 3), 3));
      const rand = random(seed);
      geometry.setAttribute("seed", new Float32BufferAttribute(Float32Array.from({ length: count * 4 }, rand), 4));
      return new Points(
        geometry,
        material(
          common(),
          /* glsl */ `
void main() {
	float speed = fallSpeed * ( 0.7 + 0.6 * seed.w );
	vec2 sway = flutter * 0.3 * vec2( sin( twTime * 1.1 + seed.z * 40.0 ), cos( twTime * 0.9 + seed.w * 31.0 ) );
	vec3 p = fall( speed, sway );
	gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
	gl_PointSize = floor( pointSize * ( 0.6 + 0.8 * fract( seed.w * 3.7 ) ) + 0.5 ) * pixelRatio;
	${HIDDEN}
}`,
          /* glsl */ `
uniform vec3 color;
uniform float opacity;
void main() {
	float r = length( gl_PointCoord - 0.5 ) * 2.0;
	if ( r > 1.0 ) discard;
	vec3 rim = color * vec3( 0.5, 0.58, 0.72 ); // a blue-grey rim, so a flake shows on snow too
	gl_FragColor = vec4( mix( color, rim, smoothstep( 0.45, 0.95, r ) ), opacity * ( 1.0 - smoothstep( 0.8, 1.0, r ) ) );
	#include <colorspace_fragment>
}`,
        ),
      );
    };
    this.snow = flakes(SNOW_FLAKES, 31);
    this.hail = flakes(HAIL_STONES, 41);

    // Splashes: square rings where the drops land on the garden.
    this.splashes = new Mesh(
      quads([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], SPLASHES, 51),
      material(
        common(),
        /* glsl */ `
varying vec2 vCorner;
varying float vPhase;
void main() {
	float period = 0.45 + 0.35 * seed.w;
	float cycle = floor( twTime / period + seed.z );
	float phase = fract( twTime / period + seed.z );
	vec2 xz = placeIn( spotOf( cycle ) * areaSize );
	vKeep = step( fract( seed.w * 5.3 ), amount ) * step( houseAt( xz ), 0.5 ) * step( 0.4, twLawnEdge( xz ) );
	float radius = 0.04 + 0.12 * phase;
	vec3 p = vec3( xz.x + position.x * radius, groundY + 0.004, xz.y + position.y * radius );
	vCorner = position.xy;
	vPhase = phase;
	gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
	${HIDDEN}
}`,
        /* glsl */ `
uniform vec3 color;
uniform float opacity;
varying vec2 vCorner;
varying float vPhase;
void main() {
	float d = length( vCorner );
	float ring = smoothstep( 0.62, 0.8, d ) * ( 1.0 - smoothstep( 0.86, 1.0, d ) );
	gl_FragColor = vec4( color, opacity * ring * ( 1.0 - vPhase ) );
	#include <colorspace_fragment>
}`,
      ),
    );

    // Wind trails: white lines that drift with the wind over the garden and wave a little,
    // the way old adventure games draw wind. They break off where they pass over the house.
    const segments = 24;
    const strip = [];
    for (let row = 0; row <= segments; row += 1) strip.push(row / segments, -1, 0, row / segments, 1, 0);
    this.trails = new Mesh(
      quads(strip, WIND_TRAILS, 61),
      material(
        { ...common(), windDir: { value: windDir }, widthPx: { value: 4 } },
        /* glsl */ `
uniform vec2 windDir;
uniform float widthPx;
varying float vAlpha;
void main() {
	float life = 2.6 + 1.6 * seed.w;
	float cycle = floor( twTime / life + seed.z );
	float phase = fract( twTime / life + seed.z );
	vec2 start = placeIn( spotOf( cycle ) * areaSize );
	vec2 side = vec2( - windDir.y, windDir.x );
	float span = 1.8 + 1.6 * seed.y; // meters from head to tail
	float along = fallSpeed * life * phase - position.x * span; // how far this point has come
	vec2 xz = start + windDir * ( along - fallSpeed * life * 0.5 ) + side * sin( along * 2.3 + seed.x * 6.2832 ) * 0.18;
	float y = groundY + 0.3 + 0.7 * seed.z + sin( along * 1.7 + seed.w * 6.2832 ) * 0.07;
	vec3 across = normalize( cross( vec3( windDir.x, 0.0, windDir.y ), cameraDir ) + vec3( 0.0, 0.0001, 0.0 ) );
	vec3 p = vec3( xz.x, y, xz.y ) + across * position.y * widthPx * unitsPerPixel * 0.5;
	float keep = step( fract( seed.w * 7.1 + seed.z * 2.3 ), amount );
	vAlpha = keep * sin( 3.1416 * phase ) * ( 1.0 - position.x ) * ( 1.0 - houseAt( xz ) );
	vKeep = 1.0;
	gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
}`,
        /* glsl */ `
uniform vec3 color;
uniform float opacity;
varying float vAlpha;
void main() {
	gl_FragColor = vec4( color, opacity * smoothstep( 0.0, 0.5, vAlpha ) );
	#include <colorspace_fragment>
}`,
      ),
    );

    this.items = [this.rain, this.snow, this.hail, this.splashes, this.trails];
    for (const item of this.items) {
      item.frustumCulled = false;
      item.visible = false;
      item.renderOrder = 20;
      scene.add(item);
    }
    this.counts = { rain: RAIN_DROPS, snow: SNOW_FLAKES, hail: HAIL_STONES };
    this.rainColor = new Color();
    this.flakeColor = new Color();
    this.splashColor = new Color("#eef4fa");
  }

  /**
   * Put the window of ground the drops fall on under the view. `view`: { toCamera, center
   * (where the camera looks, on the ground), halfWidth, halfHeight (of the picture, in meters) }.
   */
  follow({ toCamera, center, halfWidth, halfHeight }) {
    const steep = Math.max(toCamera.y, 0.25);
    const reach = Math.hypot(halfWidth, halfHeight / steep) + FALL_HEIGHT * (Math.hypot(toCamera.x, toCamera.z) / steep);
    const size = Math.min(WINDOW_MAX, WINDOW_STEP * 2 ** Math.max(0, Math.ceil(Math.log2((2 * reach) / WINDOW_STEP))));
    this.windowSize.set(size, size);
    this.windowMin.set(center.x - size / 2, center.z - size / 2);
  }

  /**
   * Show `rain`, `snow`, `hail` (0..1 each) and the wind (`wind` 0..1.3 of full wind, its
   * velocity in m/s). Returns true while anything is shown.
   */
  update({ rain, snow, hail, wind, windVelocity, fullWindKmh, toCamera, unitsPerPixel, pixelRatio, daylight, garden }) {
    const night = 1 - daylight;
    const set = (item, amount, speed, color, opacity, extra = {}) => {
      item.visible = amount > 0.002;
      if (!item.visible) return;
      const uniforms = item.material.uniforms;
      uniforms.amount.value = amount;
      uniforms.fallSpeed.value = speed;
      uniforms.wind.value.copy(windVelocity);
      uniforms.unitsPerPixel.value = unitsPerPixel;
      uniforms.pixelRatio.value = pixelRatio;
      uniforms.cameraDir.value.copy(toCamera);
      uniforms.color.value.copy(color);
      uniforms.opacity.value = opacity;
      for (const [key, value] of Object.entries(extra)) uniforms[key].value = value;
    };
    set(this.rain, rain, RAIN_SPEED * (1 + 0.25 * rain), this.rainColor.lerpColors(RAIN_DAY, RAIN_NIGHT, night), 0.7 + 0.2 * rain);
    set(this.splashes, rain * (garden ? 1 : 0), 1, this.splashColor, 0.8);
    this.flakeColor.setRGB(1, 1, 1).multiplyScalar(0.78 + 0.22 * daylight);
    set(this.snow, snow, SNOW_SPEED, this.flakeColor, 1, { pointSize: SNOW_SIZE_PIXELS, flutter: 1 });
    set(this.hail, hail, HAIL_SPEED, this.flakeColor, 1, { pointSize: HAIL_SIZE_PIXELS, flutter: 0 });
    // Wind trails from about 10 km/h, more and faster the stronger the wind. fallSpeed is their speed here.
    set(this.trails, MathUtils.smoothstep(wind, WIND_TRAIL_FROM, 1), 0.8 + 0.05 * wind * fullWindKmh, this.flakeColor, 0.9 - 0.3 * night);
    return this.items.some((item) => item.visible);
  }

  getState() {
    const shown = (item, count) => (item.visible ? Math.round(count * item.material.uniforms.amount.value) : 0);
    return {
      drops: { rain: shown(this.rain, this.counts.rain), snow: shown(this.snow, this.counts.snow), hail: shown(this.hail, this.counts.hail) },
      windTrails: shown(this.trails, WIND_TRAILS),
    };
  }
}
