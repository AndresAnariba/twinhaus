// Small tools shared by the outdoor modules (outdoors.js, lawn.js, precipitation.js): seeded
// random numbers, tiling noise, the footprint of the house, and the shader parts that put the
// live sun, the clouds, the wind and the edge of the lawn into three.js materials.

import { CanvasTexture, LinearFilter, MathUtils, NoColorSpace, ShaderChunk } from "three";

/** A seeded random number generator, so the grass, the trees and the drops are the same on every start. */
export function random(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Noise that repeats seamlessly: the sum of value noise on grids of `cells` cells, values 0..1. */
export function tilingNoise(size, octaves, rand) {
  const out = new Float32Array(size * size);
  let total = 0;
  for (const [cells, weight] of octaves) {
    const grid = Float32Array.from({ length: cells * cells }, rand);
    const at = (i, j) => grid[(j % cells) * cells + (i % cells)];
    for (let y = 0; y < size; y += 1) {
      const gy = (y / size) * cells;
      const y0 = Math.floor(gy);
      const sy = MathUtils.smoothstep(gy - y0, 0, 1);
      for (let x = 0; x < size; x += 1) {
        const gx = (x / size) * cells;
        const x0 = Math.floor(gx);
        const sx = MathUtils.smoothstep(gx - x0, 0, 1);
        const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
        const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
        out[y * size + x] += (top + (bottom - top) * sy) * weight;
      }
    }
    total += weight;
  }
  for (let index = 0; index < out.length; index += 1) out[index] /= total;
  return out;
}

/**
 * The area around the house that the outdoor effects cover: a rectangle with round corners
 * whose outer part fades into the page background. Sizes in meters, glTF x and z.
 */
export function outdoorArea(bounds, groundY, { margin, corner, fade }) {
  const halfX = (bounds.max[0] - bounds.min[0]) / 2 + margin;
  const halfZ = (bounds.max[2] - bounds.min[2]) / 2 + margin;
  const centerX = (bounds.min[0] + bounds.max[0]) / 2;
  const centerZ = (bounds.min[2] + bounds.max[2]) / 2;
  return {
    centerX,
    centerZ,
    halfX,
    halfZ,
    minX: centerX - halfX,
    minZ: centerZ - halfZ,
    sizeX: halfX * 2,
    sizeZ: halfZ * 2,
    y: groundY,
    top: bounds.max[1],
    radius: Math.hypot(halfX, halfZ),
    corner,
    fade,
  };
}

/** 1 well inside the area, 0 at its outer edge: the same as twLawnEdge in the shaders. */
export function areaEdge(x, z, area) {
  const qx = Math.abs(x - area.centerX) - (area.halfX - area.corner);
  const qz = Math.abs(z - area.centerZ) - (area.halfZ - area.corner);
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - area.corner;
  return MathUtils.clamp(-outside / area.fade, 0, 1);
}

/** A canvas laid over the area: canvas x runs with model x, canvas y with model z. */
export function areaCanvas(area, width = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.max(16, Math.round((width * area.sizeZ) / area.sizeX));
  const scale = width / area.sizeX;
  return { canvas, context: canvas.getContext("2d"), scale, toPixel: (x, z) => [(x - area.minX) * scale, (z - area.minZ) * scale] };
}

/** A canvas as a data texture for the shaders (numbers, no color conversion, rows along z). */
export function dataTexture(canvas) {
  const texture = new CanvasTexture(canvas);
  texture.flipY = false;
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  texture.colorSpace = NoColorSpace;
  return texture;
}

/**
 * Where the house stands, seen from above: no grass grows there and no rain falls there.
 * `inside(x, z)` is the house with `clearance` around it; `near(x, z)` reaches `nearReach`
 * further, where the grass stays low so it hides no wall.
 */
export function houseFootprint(area, rooms, clearance, nearReach) {
  const draw = (reach) => {
    const layer = areaCanvas(area);
    const { context, scale, toPixel } = layer;
    context.fillStyle = "#fff";
    context.strokeStyle = "#fff";
    context.lineJoin = "round";
    context.lineWidth = reach * 2 * scale;
    for (const room of rooms) {
      if (!room.polygon?.length) continue;
      context.beginPath();
      room.polygon.forEach(([x, z], index) => {
        const [px, py] = toPixel(x, z);
        if (index === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      });
      context.closePath();
      context.fill();
      context.stroke();
    }
    const pixels = context.getImageData(0, 0, layer.canvas.width, layer.canvas.height).data;
    const lookup = (x, z) => {
      const [px, py] = toPixel(x, z).map(Math.floor);
      if (px < 0 || py < 0 || px >= layer.canvas.width || py >= layer.canvas.height) return false;
      return pixels[(py * layer.canvas.width + px) * 4] > 127;
    };
    return { canvas: layer.canvas, lookup };
  };
  const main = draw(clearance);
  return { texture: dataTexture(main.canvas), inside: main.lookup, near: draw(nearReach).lookup };
}

/** Add to a material's shader without losing what another module added before (the baked lamp light). */
export function extendShader(material, key, patch) {
  const previous = material.onBeforeCompile;
  const previousKey = material.customProgramCacheKey;
  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer);
    patch(shader);
  };
  material.customProgramCacheKey = () => `${previousKey.call(material)}|${key}`;
}

export function replaceOnce(source, search, replacement) {
  if (!source.includes(search)) throw new Error(`twinhaus: this three.js version has no '${search}' in its shaders`);
  return source.replace(search, replacement);
}

// --- shader parts -----------------------------------------------------------------------

// Declared once per shader, whichever part asks first.
const CLOUD_MAP = "#ifndef TW_CLOUD_MAP\n#define TW_CLOUD_MAP\nuniform sampler2D twCloudMap;\n#endif";

const SUN_SHADE_PARS = /* glsl */ `
${CLOUD_MAP}
uniform float twGroundY;
uniform vec2 twCloudOffset;
uniform float twCloudScale;
uniform float twCloudCover;
uniform float twCloudShade;
// How much of the direct sun reaches this point: clouds drift over the ground and the house.
float twSunShadeAt( vec2 xz ) {
	if ( twCloudCover <= 0.001 ) return 1.0;
	float pattern = texture2D( twCloudMap, xz * twCloudScale + twCloudOffset ).r;
	float threshold = 1.12 - 1.24 * twCloudCover; // a cover of 1 covers everything, 0 nothing
	return 1.0 - twCloudShade * smoothstep( threshold - 0.12, threshold + 0.12, pattern );
}
`;

const WORLD_VARYING = /* glsl */ `
	vec4 twWorld = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
	twWorld = instanceMatrix * twWorld;
	#endif
	vTwWorld = ( modelMatrix * twWorld ).xyz;
`;

const SUN_LINE = "getDirectionalLightInfo( directionalLight, directLight );";
const SHADED_LIGHTS = replaceOnce(ShaderChunk.lights_fragment_begin, SUN_LINE, `${SUN_LINE}\n\t\tdirectLight.color *= twSunShade;`);
// On the meadow the sun's shadows are soft and wide, as in a painting: the shadow map is read
// at twelve points of a disc instead of the house's five close ones. A tuft of grass or a
// flower is lit as one brush stroke: its shadow is looked up at its root on the ground
// (twPixel), for the whole sprite.
const SOFT_SHADOW_TEXELS = 15; // the radius of the disc, in texels of the shadow map: about a quarter of a meter
const SHADOW_CALL =
  "getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )";
const softCall = (coord) => `twSoftShadow( ${coord}, directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias )`;
const MEADOW_LIGHTS = replaceOnce(SHADED_LIGHTS, SHADOW_CALL, softCall("vDirectionalShadowCoord[ i ]"));
const POINT_LIGHTS = replaceOnce(SHADED_LIGHTS, SHADOW_CALL, softCall("( directionalShadowMatrix[ i ] * vec4( twPixel.x, twGroundY + 0.05, twPixel.y, 1.0 ) )"));
const SOFT_SHADOW = /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
float twSoftShadow( vec4 shadowCoord, vec2 shadowMapSize, float shadowIntensity, float shadowBias ) {
	#if defined( SHADOWMAP_TYPE_PCF )
	shadowCoord.xyz /= shadowCoord.w;
	#ifdef USE_REVERSED_DEPTH_BUFFER
	shadowCoord.z -= shadowBias;
	#else
	shadowCoord.z += shadowBias;
	#endif
	if ( shadowCoord.x < 0.0 || shadowCoord.x > 1.0 || shadowCoord.y < 0.0 || shadowCoord.y > 1.0 || shadowCoord.z > 1.0 ) return 1.0;
	vec2 radius = ${SOFT_SHADOW_TEXELS.toFixed(1)} / shadowMapSize;
	float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
	float lit = 0.0;
	for ( int tap = 0; tap < 12; tap ++ ) lit += texture( directionalShadowMap[ 0 ], vec3( shadowCoord.xy + vogelDiskSample( tap, 12, phi ) * radius, shadowCoord.z ) );
	return mix( 1.0, lit / 12.0, shadowIntensity );
	#else
	return 1.0;
	#endif
}
#endif
`;

export const TREE_SHADOWS = 12; // trees whose shadow falls on the meadow

/** Ordered dithering (a 4 x 4 Bayer pattern): the threshold, 0..1, of a pixel. For see-through trees. */
export const BAYER = /* glsl */ `
float twBayer( vec2 p ) {
	vec2 a = mod( floor( p ), 2.0 );
	vec2 b = mod( floor( p * 0.5 ), 2.0 );
	return ( 4.0 * mod( 2.0 * a.x + 3.0 * a.y, 4.0 ) + mod( 2.0 * b.x + 3.0 * b.y, 4.0 ) + 0.5 ) / 16.0;
}
`;

/** Uniforms and functions of the outdoor shaders: the lawn's shape, the wind, snow and water. */
export const OUTDOOR_PARS = /* glsl */ `
${CLOUD_MAP}
uniform vec3 twBillRight;
uniform vec3 twBillUp;
uniform vec3 twCamUp;
uniform vec3 twGardenSun;
uniform vec3 twSky;
uniform vec3 twBackground;
uniform float twLawnAlpha;
uniform vec4 twLawnRect;
uniform vec2 twLawnShape;
uniform vec4 twLawnArea;
uniform float twSnow;
uniform float twWet;
uniform float twPuddles;
uniform sampler2D twPuddleMap;
uniform float twWind;
uniform float twWindTime;
uniform vec2 twWindDir;
uniform float twTime;
float twLawnEdge( vec2 xz ) {
	vec2 q = abs( xz - twLawnRect.xy ) - ( twLawnRect.zw - twLawnShape.x );
	float outside = length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - twLawnShape.x;
	return clamp( - outside / twLawnShape.y, 0.0, 1.0 );
}
// Gusts run over the lawn in the direction of the wind, as waves through the grass.
float twGust( vec2 xz ) {
	float along = dot( xz, twWindDir );
	float across = dot( xz, vec2( - twWindDir.y, twWindDir.x ) );
	float wave = 0.5 + 0.5 * sin( along * 0.85 - twWindTime * 1.7 + sin( across * 0.42 + twWindTime * 0.31 ) * 1.6 );
	return wave * ( 0.65 + 0.35 * sin( across * 0.23 - twWindTime * 0.19 + along * 0.11 ) );
}
// How deep the hollow of a puddle is here, 0..1, and how much water stands in it now: puddles
// grow from their middle as twPuddles rises.
float twHollowAt( vec2 xz ) {
	return texture2D( twPuddleMap, ( xz - twLawnArea.xy ) / twLawnArea.zw ).r;
}
float twWaterAt( vec2 xz ) {
	return smoothstep( 1.04 - twPuddles, 1.08 - twPuddles, twHollowAt( xz ) ) * step( 0.02, twPuddles );
}
${BAYER}
// The shadow of the trees on the meadow: under each crown a soft, dappled blot, where the sun
// puts it, and a thin line for the trunk. Worked out from the places of the trees, not from
// the shadow map: so it is soft and wide, it reaches trees far from the house, and it falls
// on the meadow only, never into the rooms.
uniform vec4 twTrees[ ${TREE_SHADOWS} ]; // x, z, radius of the crown, height of its middle
uniform vec3 twSunDir; // towards the sun
float twTreeShadeAt( vec2 xz ) {
	if ( twSunDir.y <= 0.02 ) return 0.0;
	vec2 away = - twSunDir.xz / max( twSunDir.y, 0.2 ); // where a point one meter up throws its shadow
	float far = length( away );
	vec2 along = far > 0.001 ? away / far : vec2( 1.0, 0.0 );
	float stretch = 1.0 + 0.3 * far; // longer when the sun is low
	float leaves = texture2D( twCloudMap, xz * 0.31 ).r; // light falls through the leaves here and there
	float shade = 0.0;
	for ( int tree = 0; tree < ${TREE_SHADOWS}; tree ++ ) {
		vec4 t = twTrees[ tree ];
		if ( t.z <= 0.0 ) continue;
		vec2 d = xz - ( t.xy + away * t.w );
		vec2 oval = vec2( dot( d, along ) / ( t.z * stretch ), dot( d, vec2( - along.y, along.x ) ) / t.z );
		shade = max( shade, 1.0 - smoothstep( 0.5, 1.05, length( oval ) + ( leaves - 0.5 ) * 0.45 ) );
		vec2 foot = xz - t.xy;
		float reach = far * t.w;
		float h = clamp( dot( foot, along ), 0.0, reach );
		shade = max( shade, 0.85 * ( 1.0 - smoothstep( 0.05, 0.2, length( foot - along * h ) ) ) );
	}
	return shade * ( 0.8 + 0.2 * leaves );
}
`;

/**
 * Let the live sun shine on this shader's surface, under drifting clouds. Adds vTwWorld.
 * `soft`: the wide, soft shadows of the meadow. `atPoint`: the light is looked up at one
 * point of the ground for the whole object (and softly); the caller's fragment code defines
 * `vec2 twPixel` (that point) before the lights.
 */
export function addSunShade(shader, uniforms, live, { atPoint = false, soft = false } = {}) {
  const pixel = atPoint;
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = replaceOnce(shader.vertexShader, "#include <common>", "#include <common>\nvarying vec3 vTwWorld;");
  shader.vertexShader = replaceOnce(shader.vertexShader, "#include <project_vertex>", `#include <project_vertex>\n${WORLD_VARYING}`);
  if (!live) {
    shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <common>", "#include <common>\nvarying vec3 vTwWorld;");
    return;
  }
  const matrices = pixel ? "\n#if NUM_DIR_LIGHT_SHADOWS > 0\nuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n#endif" : "";
  shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <common>", `#include <common>\nvarying vec3 vTwWorld;\n${SUN_SHADE_PARS}${matrices}`);
  if (pixel || soft) shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <shadowmap_pars_fragment>", `#include <shadowmap_pars_fragment>\n${SOFT_SHADOW}`);
  const lights = pixel ? `float twSunShade = twSunShadeAt( twPixel );\n${POINT_LIGHTS}` : `float twSunShade = twSunShadeAt( vTwWorld.xz );\n${soft ? MEADOW_LIGHTS : SHADED_LIGHTS}`;
  shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <lights_fragment_begin>", lights);
}
