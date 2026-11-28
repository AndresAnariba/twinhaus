// The garden around the house, in a soft, hand-painted look: a storybook counterpart to the
// realistic house (the owner, 2026-11-28: the house stays as it is; the garden is a painted
// meadow with fluffy trees, daisies and round stones).
//
// - The ground is a painted meadow: fresh greens with thousands of small brush strokes, broad
//   sunlit and shady patches, soft shadows of the house and the trees.
// - Grass is tufts of thin curved blades, dark at the root and yellow-green at the tip, and
//   flowers with round heads. Both face the camera, like brush strokes, and lean with the wind.
// - A tree is a trunk with branches, a dark core, and a crown of many small clusters of leaves
//   that face the camera and are lit as one round shape: the fluffy look of a painted tree.
// - Stones are round and smooth. Puddles, snow and the edge of the garden are soft.
// - A tree that would hide the house turns see-through.
//
// Fast by construction: eight draw calls and about 170 000 triangles, no transparency to sort
// (leaves are cut out, not blended), and everything animates on the graphics card from the
// outdoor clock.

import {
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  ShadowMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { OUTDOOR_PARS, TREE_SHADOWS, addSunShade, areaCanvas, areaEdge, dataTexture, random, replaceOnce, tilingNoise } from "./shaderkit.js";

const TILE_METERS = 6; // the painted meadow repeats every 6 m; broad, faint patches in the shader hide it
// Colors (sRGB) as they look in full light: a warm olive green, not a saturated one. The
// golden sun and the blue shade of the garden (outdoors.js) do the rest.
const MEADOW = { base: "#86a047", dark: ["#74933f", "#64873a", "#587c36"], light: ["#93a94b", "#a2b552", "#b0c05a"], sun: ["#c2cc64", "#d0d874"] };
const BLADE = { root: "#64843a", middle: "#8fa84a", tip: "#c8d26a" };
const TUFT_TINTS = ["#ffffff", "#f4f8e2", "#e6eed4", "#fff8dc"];
const FLOWER_COLORS = ["#ffffff", "#ffffff", "#f7d34f", "#f0a3bd", "#b9a2e6"]; // daisies most of all
const SNOW_WHITE = [0.86, 0.88, 0.91]; // linear
const WATER_DEEP = [0.2, 0.38, 0.6]; // linear
const WATER_SHALLOW = [0.42, 0.6, 0.78];
const MAX_TUFTS = 6500; // about 100 000 triangles in two draw calls
const TUFTS_PER_M2 = 7; // near the house; fewer further out
const TUFT_HEIGHT = 0.27;
const FLOWER_PATCHES_PER_M2 = 0.09;
const PUDDLES_PER_M2 = 0.02;
const TREE_HEIGHT = 3.8; // meters, the leafy tree; sway is measured against it
const TREE_FADED = 0.3; // a tree in front of the house keeps this share of its pixels
const TREE_FADE_SECONDS = 0.3;
// Where trees stand, as seen from the default view: degrees from "straight behind the house",
// meters beyond the house, size. Two stand close behind the corners of the house, the others
// further out, for the wide views of a tablet and the tall view of a phone. None stands
// between the default camera and the house.
const TREES = [
  [-38, 1.6, 1.05],
  [50, 2.0, 0.95],
  [-6, 8.0, 1.15],
  [100, 6.5, 1.0],
  [-108, 6.2, 0.95],
  [20, 13.5, 1.1],
  [160, 10.5, 1.0],
  [-155, 11.5, 1.05],
  [76, 12.5, 0.9],
  [-80, 12.5, 1.15],
  [128, 8.5, 0.9],
  [-132, 9.0, 1.0],
];

const glsl = (values) => values.map((value) => value.toFixed(3)).join(", ");
const SNOW = `vec3( ${glsl(SNOW_WHITE)} )`;
const linear = (hex) => new Color(hex).toArray();

export class Lawn {
  /**
   * `area`: the garden (shaderkit.outdoorArea). `footprint`: shaderkit.houseFootprint.
   * `uniforms`: the shared outdoor uniforms. `live`: whether the live sun shines.
   * `cameraAzimuth`: the default view, so the trees stand behind and beside the house.
   * `houseBounds`: manifest.house.bounds, to tell when a tree would hide the house.
   */
  constructor({ scene, renderer, area, footprint, uniforms, live, cameraAzimuth, houseBounds }) {
    this.scene = scene;
    this.area = area;
    this.footprint = footprint;
    this.uniforms = uniforms;
    this.live = live;
    this.houseBounds = houseBounds;
    this.houseCenter = { x: area.centerX, z: area.centerZ };
    this.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    this.corner = new Vector3();
    const rand = random(11);
    uniforms.twPuddleMap.value = this.createPuddles(rand);
    this.ground = this.createGround(rand);
    this.plantMaterial = this.material("plant", { vertexColors: true });
    this.leafMaterial = this.material("leaf", { vertexColors: true, map: this.createLeafTexture(rand), alphaTest: 0.4, side: DoubleSide });
    this.plants = this.createPlants(rand, cameraAzimuth);
    // Where the trees stand, for their shadows on the meadow (shaderkit.js): x, z, radius and height of the crown.
    this.plants.filter((plant) => plant.tall).flatMap((plant) => plant.items).slice(0, TREE_SHADOWS).forEach((tree, index) => uniforms.twTrees.value[index].set(tree.x, tree.z, tree.radius * 0.95, tree.height * 0.68));
    this.spriteMaterial = this.material("sprite", { vertexColors: true, side: DoubleSide });
    this.sprites = [...this.createTufts(rand), this.createFlowers(rand)];
    this.catcher = live ? this.createShadowCatcher() : null;
  }

  // --- shaders ---------------------------------------------------------------------------

  /**
   * kind: "ground" (the painted meadow), "sprite" (tufts, flowers, mushrooms), "plant" (wood,
   * the core of a crown, stones), "leaf" (the clusters of leaves of a crown).
   */
  applyShader(shader, kind) {
    const sprite = kind === "sprite";
    const grows = kind === "plant" || kind === "leaf";
    addSunShade(shader, this.uniforms, this.live, { atPoint: sprite, soft: kind === "ground" });
    // In the garden the sun is golden (the house keeps its own, whiter sun).
    // On the meadow the trees throw their soft shadows.
    const treeShade = kind === "ground" ? " * ( 1.0 - 0.92 * twTreeShadeAt( vTwWorld.xz ) )" : sprite ? " * ( 1.0 - 0.92 * twTreeShadeAt( twPixel ) )" : "";
    if (this.live) shader.fragmentShader = replaceOnce(shader.fragmentShader, "directLight.color *= twSunShade;", `directLight.color *= twSunShade * twGardenSun${treeShade};`);
    const attributes = kind === "ground" ? "" : "attribute float twAlong;\nattribute float twPhase;";
    const growing = grows ? `attribute float twFade;\nvarying float vTwFade;${kind === "leaf" ? "\nattribute vec2 twCorner;" : ""}` : "";
    const varyings = "varying float vTwAlong;\nvarying float vTwGust;\nvarying vec2 vTwRoot;\nvarying float vTwRand;";
    shader.vertexShader = replaceOnce(shader.vertexShader, "#include <common>", `#include <common>\n${OUTDOOR_PARS}\n${attributes}\n${growing}\n${varyings}`);
    shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <common>", `#include <common>\n${OUTDOOR_PARS}\n${grows ? "varying float vTwFade;" : ""}\n${varyings}`);

    if (sprite) {
      // A sprite stands at its root and faces the camera. It leans with the wind, more in a
      // gust, and flicks a little by itself. In a puddle it is under water; snow weighs it down.
      shader.vertexShader = replaceOnce(
        shader.vertexShader,
        "#include <project_vertex>",
        /* glsl */ `
	vec3 twBase = ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
	float twWide = length( instanceMatrix[ 0 ].xyz );
	float twTall = length( instanceMatrix[ 1 ].xyz );
	float twRandom = fract( sin( dot( twBase.xz, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
	twTall *= ( 1.0 - 0.92 * twWaterAt( twBase.xz ) * ( 1.0 - twSnow ) ) * ( 1.0 - 0.38 * twSnow ); // snow presses the grass down
	float twG = twGust( twBase.xz );
	float twLean = twWind * ( 0.25 + 0.75 * twG );
	float twFlick = sin( twTime * ( 5.0 + 4.0 * twWind ) + twRandom * 6.2832 ) * 0.22 * twWind;
	float twReach = transformed.y * twTall * twAlong;
	vec3 twPlaced = twBase + twBillRight * transformed.x * twWide + twBillUp * transformed.y * twTall;
	twPlaced.xz += twWindDir * ( twLean * 0.6 + twFlick ) * twReach;
	twPlaced.y -= twLean * twLean * 0.3 * twReach;
	vTwGust = twG * twWind;
	vTwAlong = twAlong;
	vTwRoot = twBase.xz;
	vTwRand = 0.03 + 0.97 * twRandom; // never 0: snow must not lie on a tuft in summer
	vec4 mvPosition = viewMatrix * vec4( twPlaced, 1.0 );
	gl_Position = projectionMatrix * mvPosition;`,
      );
    } else if (grows) {
      // A plant leans with the wind from the ground up, and its leaves shiver. A cluster of
      // leaves is a small picture that turns to the camera around its place in the crown.
      shader.vertexShader = replaceOnce(
        shader.vertexShader,
        "#include <project_vertex>",
        /* glsl */ `
	vec4 twPlaced = modelMatrix * instanceMatrix * vec4( transformed, 1.0 );
	vec3 twBase = ( modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
	${kind === "leaf" ? "twPlaced.xyz += ( twBillRight * twCorner.x + twCamUp * twCorner.y ) * length( instanceMatrix[ 1 ].xyz );" : ""}
	float twUp = clamp( ( twPlaced.y - twBase.y ) / ${TREE_HEIGHT.toFixed(2)}, 0.0, 1.2 );
	float twG = twGust( twBase.xz );
	float twSway = twWind * ( 0.3 + 0.7 * twG ) + sin( twTime * ( 0.9 + 0.8 * twWind ) + twBase.x * 1.3 + twBase.z ) * 0.15 * twWind;
	vec2 twPush = twWindDir * twSway * 0.55 * twUp * twUp;
	twPush += twAlong * twWind * 0.05 * vec2( sin( twTime * 8.0 + transformed.x * 11.0 + transformed.y * 5.0 ), cos( twTime * 7.0 + transformed.z * 13.0 ) );
	twPlaced.xz += twPush;
	twPlaced.y -= dot( twPush, twPush ) * 0.3 * twUp;
	vTwGust = twG * twWind;
	vTwAlong = twPhase; // what takes snow: leaves and stones, not trunks
	vTwRoot = twBase.xz;
	vTwRand = 0.0;
	vTwFade = twFade;
	vec4 mvPosition = viewMatrix * twPlaced;
	gl_Position = projectionMatrix * mvPosition;`,
      );
    } else {
      shader.vertexShader = replaceOnce(shader.vertexShader, "#include <begin_vertex>", "#include <begin_vertex>\n\tvTwAlong = 0.0;\n\tvTwGust = 0.0;\n\tvTwRoot = vec2( 0.0 );\n\tvTwRand = 0.0;");
    }

    if (kind === "ground") {
      // The painted meadow under faint broad patches of lighter and darker green, so no repeat
      // shows. Wet earth, water, snow and the edge are soft.
      shader.fragmentShader = replaceOnce(
        shader.fragmentShader,
        "#include <map_fragment>",
        /* glsl */ `
	vec2 twXZ = vTwWorld.xz;
	vec4 twPaint = texture2D( map, twXZ / ${TILE_METERS.toFixed(1)} );
	diffuseColor *= twPaint;
	float twBroad = texture2D( twCloudMap, twXZ * 0.021 + 0.37 ).r;
	float twPatch = texture2D( twCloudMap, twXZ * 0.09 ).r; // snow and wind come in uneven patches
	diffuseColor.rgb *= 0.92 + 0.16 * twBroad; // faint: light and shade come from the sun, not from the paint
	diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.1, 1.06, 0.8 ), 0.3 * smoothstep( 0.6, 0.95, twBroad ) );
	diffuseColor.rgb *= 1.0 + 0.12 * twWind * ( twGust( twXZ ) - 0.4 ); // a gust is a light wave over the meadow
	float twHollow = twHollowAt( twXZ );
	float twLevel = 1.04 - twPuddles;
	float twWater = smoothstep( twLevel, twLevel + 0.035, twHollow ) * step( 0.02, twPuddles ) * ( 1.0 - smoothstep( 0.4, 0.6, twSnow ) );
	float twShore = smoothstep( twLevel - 0.14, twLevel, twHollow ) * step( 0.02, twPuddles ) * ( 1.0 - twWater );
	diffuseColor.rgb *= 1.0 - 0.2 * twWet;
	diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.6, 0.55, 0.42 ), twShore );
	vec3 twBlue = mix( vec3( ${glsl(WATER_SHALLOW)} ), vec3( ${glsl(WATER_DEEP)} ), smoothstep( twLevel + 0.02, twLevel + 0.2, twHollow ) );
	float twGlint = smoothstep( 0.93, 1.0, sin( twXZ.x * 9.0 + twTime * 1.3 ) * sin( twXZ.y * 11.0 - twTime * 0.9 ) );
	diffuseColor.rgb = mix( diffuseColor.rgb, twBlue + vec3( 0.5 ) * twGlint, twWater );
	float twSnowLine = 0.25 + 0.6 * twPatch;
	diffuseColor.rgb = mix( diffuseColor.rgb, ${SNOW}, smoothstep( twSnowLine - 0.1, twSnowLine + 0.1, twSnow * 1.05 ) );
	float twInside = smoothstep( 0.0, 1.0, twLawnEdge( twXZ ) ); // the garden fades out softly`,
      );
    } else if (sprite) {
      shader.fragmentShader = replaceOnce(
        shader.fragmentShader,
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
	vec2 twPixel = vTwRoot; // a tuft is lit as one stroke, at its root
	diffuseColor.rgb *= ( 1.0 + 0.25 * vTwGust * vTwAlong ) * ( 1.0 - 0.2 * twWet );
	// Snow settles on the tips of one tuft after the other; the grass below stays green.
	diffuseColor.rgb = mix( diffuseColor.rgb, ${SNOW}, smoothstep( vTwRand, vTwRand + 0.15, twSnow * 0.85 ) * smoothstep( 0.55, 0.9, vTwAlong ) );
	float twInside = 1.0;`,
      );
    } else {
      shader.fragmentShader = replaceOnce(
        shader.fragmentShader,
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
	if ( twBayer( gl_FragCoord.xy ) > vTwFade ) discard; // see-through when it would hide the house
	diffuseColor.rgb *= 1.0 - 0.15 * twWet;
	float twInside = 1.0;`,
      );
      // Leaves are lit by the round shape of their crown, whichever way a cluster is turned.
      // Snow lies on what faces up.
      shader.fragmentShader = replaceOnce(
        shader.fragmentShader,
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>\n\t${kind === "leaf" ? "normal = normalize( vNormal );\n\t" : ""}float twFacing = dot( normal, normalize( mat3( viewMatrix ) * vec3( 0.0, 1.0, 0.0 ) ) );\n\tdiffuseColor.rgb = mix( diffuseColor.rgb, ${SNOW}, smoothstep( 1.3 - twFacing, 1.5 - twFacing, twSnow * 1.3 ) * vTwAlong );`,
      );
    }
    if (!grows) {
      // The meadow and what grows in it face up, whichever way a sprite is turned.
      shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n\tnormal = normalize( mat3( viewMatrix ) * vec3( 0.0, 1.0, 0.0 ) );");
      const finish = ["gl_FragColor.rgb = mix( twBackground, gl_FragColor.rgb, mix( twInside, 1.0, twLawnAlpha ) );", "gl_FragColor.a *= mix( 1.0, twInside, twLawnAlpha );"];
      shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <tonemapping_fragment>", `${finish.join("\n\t")}\n#include <tonemapping_fragment>`);
    }
    shader.fragmentShader = replaceOnce(shader.fragmentShader, "#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n\tirradiance += twSky;");
  }

  material(kind, options) {
    const material = new MeshLambertMaterial(options);
    material.onBeforeCompile = (shader) => this.applyShader(shader, kind);
    material.customProgramCacheKey = () => `tw-${kind}`;
    return material;
  }

  // --- the ground --------------------------------------------------------------------------

  /** Where water stands after rain: a few round, uneven hollows, deepest in the middle. */
  createPuddles(rand) {
    const area = this.area;
    const { canvas, context, scale, toPixel } = areaCanvas(area, 512);
    context.fillStyle = "#000";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = "lighten";
    const count = Math.max(4, Math.round(area.sizeX * area.sizeZ * PUDDLES_PER_M2));
    let placed = 0;
    for (let attempt = 0; attempt < count * 30 && placed < count; attempt += 1) {
      const x = area.minX + rand() * area.sizeX;
      const z = area.minZ + rand() * area.sizeZ;
      if (areaEdge(x, z, area) < 0.6 || this.footprint.near(x, z)) continue;
      const size = 0.5 + 0.7 * rand();
      for (let blob = 0; blob < 4; blob += 1) {
        const [px, py] = toPixel(x + (rand() - 0.5) * size, z + (rand() - 0.5) * size * 0.8);
        const radius = size * (0.45 + 0.4 * rand()) * scale;
        const gradient = context.createRadialGradient(px, py, 0, px, py, radius);
        gradient.addColorStop(0, "#fff");
        gradient.addColorStop(0.55, "#999");
        gradient.addColorStop(1, "#000");
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(px, py, radius, 0, Math.PI * 2);
        context.fill();
      }
      placed += 1;
    }
    return dataTexture(canvas);
  }

  /**
   * A painted meadow: soft blotches of green, then tens of thousands of short strokes for the
   * blades, many of them in little fans like tufts, dark ones first and sunlit ones on top.
   */
  createGround(rand) {
    const area = this.area;
    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d");
    context.fillStyle = MEADOW.base;
    context.fillRect(0, 0, size, size);
    // Whatever is painted near an edge is painted again on the other side: the picture repeats without a seam.
    const wrapped = (x, y, reach, paint) => {
      for (const dx of [-size, 0, size]) {
        for (const dy of [-size, 0, size]) {
          if (x + dx < -reach || x + dx > size + reach || y + dy < -reach || y + dy > size + reach) continue;
          paint(x + dx, y + dy);
        }
      }
    };
    const pick = (list) => list[Math.floor(rand() * list.length)];
    for (let blotch = 0; blotch < 220; blotch += 1) {
      const radius = 70 + 190 * rand();
      const tone = rand() < 0.5 ? pick(MEADOW.dark) : pick(MEADOW.light);
      wrapped(rand() * size, rand() * size, radius, (x, y) => {
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `${tone}59`);
        gradient.addColorStop(1, `${tone}00`);
        context.fillStyle = gradient;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      });
    }
    context.lineCap = "round";
    const blade = (x, y, lean, length, width, tone, alpha) => {
      const bend = (rand() - 0.5) * length * 0.35;
      context.strokeStyle = `${tone}${alpha}`;
      context.lineWidth = width;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(x + lean * length * 0.5 + bend, y - length * 0.55, x + lean * length, y - length);
      context.stroke();
    };
    // Three thin coats: shade, body, sun. Single blades and little fans, leaning either way.
    // Few enough that the meadow stays a painted surface, not a fur.
    const coats = [
      [MEADOW.dark, 2800, 0.6],
      [MEADOW.light, 4200, 0.6],
      [MEADOW.sun, 1500, 0.7],
    ];
    for (const [tones, count, strength] of coats) {
      for (let stroke = 0; stroke < count; stroke += 1) {
        const tone = pick(tones);
        const alpha = Math.round(255 * strength * (0.55 + 0.45 * rand())).toString(16).padStart(2, "0");
        const length = 14 + 22 * rand();
        const width = 1.4 + 1.8 * rand();
        const lean = (rand() - 0.5) * 0.9;
        const fan = rand() < 0.35 ? 3 + Math.floor(rand() * 3) : 1;
        wrapped(rand() * size, rand() * size, 40, (x, y) => {
          for (let index = 0; index < fan; index += 1) {
            const side = fan === 1 ? 0 : (index / (fan - 1)) * 2 - 1;
            blade(x + side * 3, y, lean + side * 0.55, length * (1 - 0.3 * Math.abs(side)), width, tone, alpha);
          }
        });
      }
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = this.anisotropy; // the meadow is seen at a flat angle
    const plane = new PlaneGeometry(area.sizeX, area.sizeZ);
    plane.rotateX(-Math.PI / 2);
    const ground = new Mesh(plane, this.material("ground", { map: texture }));
    ground.position.set(area.centerX, area.y - 0.003, area.centerZ); // under the plane that holds the baked contact shadow
    ground.receiveShadow = true;
    ground.name = "twinhaus_lawn";
    this.scene.add(ground);
    return ground;
  }

  // --- sprites -----------------------------------------------------------------------------

  /**
   * Flat shapes in the plane of a sprite. A shape is [points, colors, along]: points [[x, y],
   * ...] of a polygon (fanned from its first point); one color [r, g, b] or one per point;
   * one sway value (0 = stands still, 1 = moves most) or one per point.
   */
  spriteGeometry(shapes) {
    const positions = [];
    const colors = [];
    const along = [];
    for (const [points, color, sway] of shapes) {
      const colorOf = (index) => (Array.isArray(color[0]) ? color[index] : color);
      const swayOf = (index) => (Array.isArray(sway) ? sway[index] : sway);
      for (let corner = 1; corner < points.length - 1; corner += 1) {
        for (const index of [0, corner, corner + 1]) {
          positions.push(points[index][0], points[index][1], 0);
          colors.push(...colorOf(index));
          along.push(swayOf(index));
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("normal", new Float32BufferAttribute(positions.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geometry.setAttribute("twAlong", new Float32BufferAttribute(along, 1));
    geometry.setAttribute("twPhase", new Float32BufferAttribute(new Float32Array(along.length), 1));
    return geometry;
  }

  spriteMesh(geometry, places, tints, rand, name) {
    const mesh = new InstancedMesh(geometry, this.spriteMaterial, Math.max(1, places.length));
    const placement = new Object3D();
    const color = new Color();
    places.forEach(([x, z, wide, tall], index) => {
      placement.position.set(x, this.area.y, z);
      placement.scale.set(wide, tall, 1);
      placement.updateMatrix();
      mesh.setMatrixAt(index, placement.matrix);
      color.set(tints[Math.floor(rand() * tints.length)]).multiplyScalar(0.9 + 0.2 * rand());
      mesh.setColorAt(index, color);
    });
    mesh.count = places.length;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.name = name;
    this.scene.add(mesh);
    return mesh;
  }

  /**
   * Grass tufts in two kinds, a tall one and a low, bushy one: thin blades that curve
   * outwards, dark at the root and yellow-green at the tip. Rings of them stand around every
   * trunk and stone.
   */
  createTufts(rand) {
    const area = this.area;
    const [root, middle, tip] = [linear(BLADE.root), linear(BLADE.middle), linear(BLADE.tip)];
    const blade = (lean, height, half) => {
      const at = (t, side) => [lean * t * t + half * (1 - 0.85 * t) * side, height * t];
      return [[at(0, -1), at(0, 1), at(0.5, 1), [lean, height], at(0.5, -1)], [root, root, middle, tip, middle], [0, 0, 0.5, 1, 0.5]];
    };
    const fan = (blades, spread, height) =>
      Array.from({ length: blades }, (_, index) => {
        const side = blades === 1 ? 0 : (index / (blades - 1)) * 2 - 1; // -1 .. 1 across the tuft
        return blade(side * spread * (0.8 + 0.4 * rand()), height * (1 - 0.35 * Math.abs(side)) * (0.85 + 0.3 * rand()), 0.014 + 0.006 * rand());
      });
    const tall = this.spriteGeometry(fan(4, 0.11, TUFT_HEIGHT));
    const bushy = this.spriteGeometry(fan(6, 0.17, TUFT_HEIGHT * 0.7));
    const patches = tilingNoise(64, [[4, 1], [8, 0.5]], rand); // where the grass grows thick or thin
    const patchAt = (x, z) => patches[Math.floor((((z - area.minZ) / 7) % 1) * 64) * 64 + Math.floor((((x - area.minX) / 7) % 1) * 64)];
    const reach = Math.hypot(area.halfX, area.halfZ);
    const places = [[], []];
    // First the rings around trunks and stones, so they are there whatever the budget.
    for (const plant of this.plants) {
      for (const item of plant.items) {
        const ring = plant.tall ? 9 : item.radius > 0.25 ? 6 : 0;
        for (let tuft = 0; tuft < ring; tuft += 1) {
          const angle = rand() * Math.PI * 2;
          const out = (plant.tall ? 0.18 : item.radius * 0.8) + 0.25 * rand();
          const size = 0.9 + 0.7 * rand();
          places[tuft % 2].push([item.x + Math.cos(angle) * out, item.z + Math.sin(angle) * out, size, size]);
        }
      }
    }
    const wanted = Math.min(MAX_TUFTS, Math.round(area.sizeX * area.sizeZ * TUFTS_PER_M2 * 0.45));
    for (let attempt = 0, placed = places[0].length + places[1].length; attempt < wanted * 6 && placed < wanted; attempt += 1) {
      const x = area.minX + rand() * area.sizeX;
      const z = area.minZ + rand() * area.sizeZ;
      if (areaEdge(x, z, area) < 0.4 || this.footprint.inside(x, z)) continue;
      const far = Math.hypot(x - area.centerX, z - area.centerZ) / reach; // 0 at the house, 1 in the corners
      const patch = MathUtils.smoothstep(patchAt(x, z), 0.3, 0.7);
      if (rand() > (0.3 + 0.7 * patch) * (1 - 0.75 * far)) continue;
      // Here and there a clump of long grass; low grass next to the house.
      const long = rand() < 0.14 && !this.footprint.near(x, z) ? 1.5 + 0.5 * rand() : 1;
      const size = (0.6 + 0.8 * rand()) * (this.footprint.near(x, z) ? 0.6 : 1) * long;
      places[rand() < 0.5 ? 0 : 1].push([x, z, size * (0.9 + 0.3 * rand()), size]);
      placed += 1;
    }
    return [this.spriteMesh(tall, places[0], TUFT_TINTS, rand, "twinhaus_grass"), this.spriteMesh(bushy, places[1], TUFT_TINTS, rand, "twinhaus_grass_low")];
  }

  /**
   * Flowers in clusters, big as in a picture book: a stem with two leaves and a round head of
   * eight petals around a yellow heart. Mostly daisies, with yellow, pink and lilac among them.
   */
  createFlowers(rand) {
    const area = this.area;
    const stem = linear("#5f8a3a");
    const petal = [1, 1, 1];
    const heart = linear("#f2c230");
    const top = 0.22;
    const head = 0.085;
    const shapes = [
      [[[-0.006, 0], [0.006, 0], [0.006, top], [-0.006, top]], stem, [0, 0, 0.9, 0.9]],
      [[[0.006, 0.05], [0.06, 0.09], [0.048, 0.062], [0.006, 0.068]], stem, 0.5],
      [[[-0.006, 0.08], [-0.055, 0.12], [-0.044, 0.092], [-0.006, 0.098]], stem, 0.6],
    ];
    for (let leaf = 0; leaf < 8; leaf += 1) {
      const angle = (leaf / 8) * Math.PI * 2;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const at = (out, side) => [cos * out * head - sin * side * head, top + sin * out * head + cos * side * head];
      shapes.push([[at(0.2, 0), at(0.6, 0.3), at(1, 0.18), at(1.08, 0), at(1, -0.18), at(0.6, -0.3)], petal, 1]); // a rounded petal
    }
    shapes.push([Array.from({ length: 8 }, (_, corner) => [Math.cos((corner / 8) * Math.PI * 2) * head * 0.38, top + Math.sin((corner / 8) * Math.PI * 2) * head * 0.38]), heart, 1]);
    const geometry = this.spriteGeometry(shapes);
    const groups = Math.round(area.sizeX * area.sizeZ * FLOWER_PATCHES_PER_M2);
    const places = [];
    for (let attempt = 0, placed = 0; attempt < groups * 20 && placed < groups; attempt += 1) {
      const gx = area.minX + rand() * area.sizeX;
      const gz = area.minZ + rand() * area.sizeZ;
      if (areaEdge(gx, gz, area) < 0.5 || this.footprint.near(gx, gz)) continue;
      placed += 1;
      for (let flower = 0, count = 2 + Math.floor(rand() * 6); flower < count; flower += 1) {
        const x = gx + (rand() - 0.5) * 1.5;
        const z = gz + (rand() - 0.5) * 1.5;
        if (this.footprint.near(x, z)) continue;
        const size = 0.7 + 0.6 * rand();
        places.push([x, z, size, size * (0.8 + 0.6 * rand())]);
      }
    }
    return this.spriteMesh(geometry, places, FLOWER_COLORS, rand, "twinhaus_flowers");
  }

  // --- trees, bushes, stones ---------------------------------------------------------------

  /**
   * A cluster of leaves, painted: rounded leaves around a middle, like a rosette, a little
   * darker towards the middle. Nearly white on nothing: the crown gives it its green, and what
   * is not leaf is cut away.
   */
  createLeafTexture(rand) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d");
    const leaf = (angle, from, length, width, shade) => {
      context.save();
      context.translate(size / 2, size / 2);
      context.rotate(angle);
      const gradient = context.createLinearGradient(from, 0, from + length, 0);
      gradient.addColorStop(0, `rgb(${shade * 0.8}, ${shade * 0.8}, ${shade * 0.8})`);
      gradient.addColorStop(0.6, `rgb(${shade}, ${shade}, ${shade})`);
      context.fillStyle = gradient;
      context.beginPath(); // a rounded leaf that narrows to its tip
      context.moveTo(from, 0);
      context.bezierCurveTo(from + length * 0.2, -width, from + length * 0.8, -width * 0.8, from + length, 0);
      context.bezierCurveTo(from + length * 0.8, width * 0.8, from + length * 0.2, width, from, 0);
      context.fill();
      context.restore();
    };
    for (let index = 0; index < 4; index += 1) leaf((index / 4) * Math.PI * 2 + 0.4 + rand() * 0.3, 0, 34, 20, 222); // the inner leaves, a little darker
    for (let index = 0; index < 6; index += 1) leaf((index / 6) * Math.PI * 2 + rand() * 0.35, 10 + 5 * rand(), 46 + 6 * rand(), 24 + 4 * rand(), 240 + 15 * rand());
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    return texture;
  }

  /** Merge parts into one geometry. A part is [geometry, color, sway (0..1), takes snow (0 or 1)]. */
  plantGeometry(parts) {
    const pieces = parts.map(([geometry, hex, sway, snowy]) => {
      const piece = geometry.index ? geometry.toNonIndexed() : geometry;
      piece.deleteAttribute("uv");
      const count = piece.attributes.position.count;
      const color = new Color(hex);
      const colors = new Float32Array(count * 3);
      for (let vertex = 0; vertex < count; vertex += 1) colors.set([color.r, color.g, color.b], vertex * 3);
      piece.setAttribute("color", new Float32BufferAttribute(colors, 3));
      piece.setAttribute("twAlong", new Float32BufferAttribute(new Float32Array(count).fill(sway), 1));
      piece.setAttribute("twPhase", new Float32BufferAttribute(new Float32Array(count).fill(snowy), 1));
      return piece;
    });
    return mergeGeometries(pieces);
  }

  /** A round, slightly uneven shape (the core of a crown, a stone): smooth, lit like a ball. */
  lump(x, y, z, radius, detail = 1, squash = 0.86) {
    const ball = new IcosahedronGeometry(radius, detail);
    const position = ball.attributes.position;
    const normals = [];
    for (let vertex = 0; vertex < position.count; vertex += 1) {
      const px = position.getX(vertex);
      const py = position.getY(vertex);
      const pz = position.getZ(vertex);
      // The push depends only on where the corner is, so faces that share it stay closed.
      const bump = 1 + 0.12 * Math.sin((px / radius) * 5.1 + (py / radius) * 3.7 + x * 3) * Math.cos((pz / radius) * 4.3 - (py / radius) * 2.9 + z * 2);
      position.setXYZ(vertex, px * bump, py * bump * squash, pz * bump);
      const length = Math.hypot(px, py / squash, pz) || 1;
      normals.push(px / length, py / squash / length, pz / length);
    }
    ball.setAttribute("normal", new Float32BufferAttribute(normals, 3));
    ball.translate(x, y, z);
    return ball;
  }

  /** A straight piece of wood from one point to another. */
  limb(from, to, radiusFrom, radiusTo) {
    const start = new Vector3(...from);
    const end = new Vector3(...to);
    const length = start.distanceTo(end);
    const limb = new CylinderGeometry(radiusTo, radiusFrom, length, 8, 1, false);
    limb.translate(0, length / 2, 0);
    const turn = new Object3D();
    turn.position.copy(start);
    turn.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), end.sub(start).normalize());
    turn.updateMatrix();
    limb.applyMatrix4(turn.matrix);
    return limb;
  }

  /**
   * The crown of a tree: for every clump a dark core (added to `parts`), and around it many
   * small clusters of leaves (returned as a geometry of little pictures that the shader turns
   * to the camera). `clumps`: [x, y, z, radius, tone 0..1 (0 = in the shade, 1 = in the sun)].
   * Each cluster is lit by the direction from the middle of the crown, so the whole crown
   * shades like one round, fluffy shape.
   */
  crown(parts, clumps, palette, rand, { perClump = 26, core = "#2f5a2a" } = {}) {
    const middle = clumps.reduce((sum, [x, y, z]) => [sum[0] + x / clumps.length, sum[1] + y / clumps.length, sum[2] + z / clumps.length], [0, 0, 0]);
    const tones = palette.map((hex) => new Color(hex));
    const mixed = new Color();
    const centers = [];
    const normals = [];
    const uvs = [];
    const corners = [];
    const colors = [];
    for (const [cx, cy, cz, radius, tone] of clumps) {
      parts.push([this.lump(cx, cy, cz, radius * 0.8, 1), core, 0.6, 1]);
      const count = Math.max(6, Math.round(perClump * (radius / 0.6) ** 1.5));
      for (let index = 0; index < count; index += 1) {
        // Spread evenly over the upper four fifths of the ball (the underside is hidden).
        const height = 1 - ((index + 0.5) / count) * 1.6;
        const around = index * 2.39996 + rand() * 0.6;
        const ring = Math.sqrt(Math.max(0, 1 - height * height));
        const out = [Math.cos(around) * ring, height, Math.sin(around) * ring];
        const reach = radius * (0.82 + 0.25 * rand());
        const center = [cx + out[0] * reach, cy + out[1] * reach * 0.86, cz + out[2] * reach];
        const fromMiddle = new Vector3(center[0] - middle[0], center[1] - middle[1], center[2] - middle[2]).normalize();
        const normal = new Vector3(...out).multiplyScalar(0.55).addScaledVector(fromMiddle, 0.45).normalize();
        // Lighter towards the top and the outside of the crown, with a little chance.
        const light = MathUtils.clamp(tone * 0.55 + (out[1] * 0.5 + 0.5) * 0.4 + (rand() - 0.5) * 0.3, 0, 0.999) * (tones.length - 1);
        mixed.copy(tones[Math.floor(light)]).lerp(tones[Math.min(tones.length - 1, Math.floor(light) + 1)], light % 1);
        const half = radius * (0.3 + 0.16 * rand()); // rosettes of about half a meter
        const turn = rand() * Math.PI * 2;
        const [cos, sin] = [Math.cos(turn) * half, Math.sin(turn) * half];
        for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
          centers.push(...center);
          normals.push(normal.x, normal.y, normal.z);
          uvs.push(u * 0.5 + 0.5, v * 0.5 + 0.5);
          corners.push(u * cos - v * sin, u * sin + v * cos);
          colors.push(mixed.r, mixed.g, mixed.b);
        }
      }
    }
    const geometry = new BufferGeometry();
    const vertices = centers.length / 3;
    geometry.setAttribute("position", new Float32BufferAttribute(centers, 3));
    geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
    geometry.setAttribute("twCorner", new Float32BufferAttribute(corners, 2));
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geometry.setAttribute("twAlong", new Float32BufferAttribute(new Float32Array(vertices).fill(1), 1));
    geometry.setAttribute("twPhase", new Float32BufferAttribute(new Float32Array(vertices).fill(1), 1));
    return geometry;
  }

  /** The leafy tree: roots, a trunk that forks into branches, and a wide, fluffy crown. */
  leafyTree(rand) {
    const bark = "#96683c";
    const barkDark = "#73502f";
    const parts = [
      [this.limb([0, 0, 0], [0, 0.24, 0], 0.3, 0.16), barkDark, 0, 0], // the foot spreads into roots
      [this.limb([0, 0.2, 0], [0.05, 1.5, 0.02], 0.19, 0.13), bark, 0, 0],
      [this.limb([0.04, 1.4, 0.02], [0.5, 2.2, 0.16], 0.1, 0.05), bark, 0.3, 0],
      [this.limb([0.04, 1.4, 0.02], [-0.46, 2.3, -0.2], 0.1, 0.05), bark, 0.3, 0],
      [this.limb([0.04, 1.45, 0.02], [0.02, 2.5, 0.4], 0.08, 0.04), bark, 0.3, 0],
      [this.limb([0.02, 1.0, 0], [0.7, 1.62, 0.2], 0.06, 0.03), bark, 0.3, 0],
      [this.limb([0, 0.04, 0], [0.38, 0, 0.1], 0.08, 0.02), barkDark, 0, 0],
      [this.limb([0, 0.04, 0], [-0.3, 0, 0.24], 0.08, 0.02), barkDark, 0, 0],
      [this.limb([0, 0.04, 0], [-0.1, 0, -0.36], 0.08, 0.02), barkDark, 0, 0],
    ];
    const clumps = [
      [0.82, 2.2, 0.22, 0.6, 0.15],
      [-0.76, 2.25, -0.34, 0.62, 0.1],
      [0.06, 2.15, 0.8, 0.56, 0.2],
      [-0.12, 2.2, -0.82, 0.55, 0.1],
      [0, 2.5, 0, 0.95, 0.5],
      [0.66, 2.6, -0.36, 0.68, 0.55],
      [-0.6, 2.64, 0.4, 0.7, 0.6],
      [0.12, 3.2, 0.06, 0.64, 0.9],
      [-0.4, 3.04, -0.32, 0.5, 0.85],
      [0.54, 3.08, 0.36, 0.46, 0.95],
      [1.2, 2.3, 0.44, 0.34, 0.45],
      [-1.16, 2.36, -0.5, 0.33, 0.35],
      [0.4, 2.0, 1.12, 0.3, 0.3],
      [-0.5, 2.05, -1.1, 0.3, 0.25],
    ];
    const leaves = this.crown(parts, clumps, ["#3f6e2e", "#588638", "#7a9c44", "#a0b650", "#c2cc60"], rand);
    return { wood: this.plantGeometry(parts), leaves };
  }

  /** A round grey stone with a smaller one beside it. */
  stone() {
    return { wood: this.plantGeometry([[this.lump(0, 0.17, 0, 0.36, 2, 0.62), "#a89c8e", 0, 1], [this.lump(0.4, 0.09, 0.14, 0.18, 2, 0.66), "#978b7e", 0, 1]]) };
  }

  pebble() {
    return { wood: this.plantGeometry([[this.lump(0, 0.03, 0, 0.09, 1, 0.55), "#a69a8c", 0, 1], [this.lump(0.14, 0.02, 0.06, 0.06, 1, 0.6), "#94887b", 0, 1]]) };
  }

  /** Place the trees around the house, and bushes and stones between them. One or two draw calls per kind. */
  createPlants(rand, cameraAzimuth) {
    const area = this.area;
    const away = MathUtils.degToRad(cameraAzimuth + 180); // from the house, away from the default camera
    const spots = { leafy: [], stone: [], pebble: [] };
    const taken = [];
    const free = (x, z, room) => areaEdge(x, z, area) > 0.5 && !this.footprint.near(x, z) && taken.every(([tx, tz, tr]) => Math.hypot(x - tx, z - tz) > tr + room);
    for (const [turn, beyond, size] of TREES) {
      const kind = "leafy";
      const angle = away + MathUtils.degToRad(turn);
      const dx = Math.sin(angle);
      const dz = Math.cos(angle);
      // Walk out from the middle of the house until the tree stands clear of it, then further.
      let reach = 1;
      while (reach < area.radius && this.footprint.near(this.houseCenter.x + dx * reach, this.houseCenter.z + dz * reach)) reach += 0.1;
      reach += beyond;
      const x = this.houseCenter.x + dx * reach;
      const z = this.houseCenter.z + dz * reach;
      if (!free(x, z, 0.4)) continue;
      spots[kind].push([x, z, size]);
      taken.push([x, z, 1.2 * size]);
    }
    const scatter = (kind, count, sizes, room) => {
      for (let attempt = 0; attempt < count * 40 && spots[kind].length < count; attempt += 1) {
        const x = area.minX + rand() * area.sizeX;
        const z = area.minZ + rand() * area.sizeZ;
        if (!free(x, z, room)) continue;
        spots[kind].push([x, z, sizes[0] + (sizes[1] - sizes[0]) * rand()]);
        taken.push([x, z, room]);
      }
    };
    scatter("stone", Math.round(area.sizeX * area.sizeZ * 0.006), [0.6, 1.3], 0.4);
    scatter("pebble", Math.round(area.sizeX * area.sizeZ * 0.008), [0.6, 1.5], 0.12);

    // kind: [shapes, height, radius of what it covers on screen]
    const shapes = {
      leafy: [this.leafyTree(rand), 3.9, 1.5],
      stone: [this.stone(), 0.4, 0.45],
      pebble: [this.pebble(), 0.1, 0.2],
    };
    const plants = [];
    const placement = new Object3D();
    for (const [kind, places] of Object.entries(spots)) {
      if (!places.length) continue;
      const [{ wood, leaves }, height, radius] = shapes[kind];
      const fades = new InstancedBufferAttribute(new Float32Array(places.length).fill(1), 1); // shared by wood and leaves
      const matrices = places.map(([x, z, size]) => {
        placement.position.set(x, area.y, z);
        placement.rotation.set(0, rand() * Math.PI * 2, 0);
        placement.scale.setScalar(size);
        placement.updateMatrix();
        return placement.matrix.clone();
      });
      const add = (geometry, material, casts, name) => {
        geometry.setAttribute("twFade", fades);
        const mesh = new InstancedMesh(geometry, material, places.length);
        matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
        mesh.castShadow = casts;
        mesh.receiveShadow = false; // trees and stones stand in the open: a shadow on them would only be their own, and darken them whole
        mesh.frustumCulled = false;
        mesh.name = name;
        this.scene.add(mesh);
        return mesh;
      };
      // A tree's shadow on the meadow is drawn by the meadow itself (soft, and never into the
      // rooms), so trees stay out of the sun's shadow map. Stones are in it.
      const meshes = [add(wood, this.plantMaterial, !leaves, `twinhaus_${kind}`)];
      if (leaves) meshes.push(add(leaves, this.leafMaterial, false, `twinhaus_${kind}_leaves`));
      // Only trees can hide the house; bushes and stones are too low and stand to the sides.
      plants.push({ kind, meshes, fades, tall: height > 2, items: places.map(([x, z, size]) => ({ x, z, height: height * size, radius: radius * size, fade: 1 })) });
    }
    return plants;
  }

  /** Without the garden the sun's shadow still falls on the background, like the baked shadow does. */
  createShadowCatcher() {
    const plane = new PlaneGeometry(this.area.sizeX, this.area.sizeZ);
    plane.rotateX(-Math.PI / 2);
    const catcher = new Mesh(plane, new ShadowMaterial({ opacity: 0.22, depthWrite: false }));
    catcher.position.set(this.area.centerX, this.area.y + 0.001, this.area.centerZ);
    catcher.receiveShadow = true;
    catcher.renderOrder = 1;
    catcher.name = "twinhaus_sun_shadow";
    catcher.visible = false;
    this.scene.add(catcher);
    return catcher;
  }

  // --- state -------------------------------------------------------------------------------

  get tuftCount() {
    return this.sprites[0].count + this.sprites[1].count;
  }

  get treeCount() {
    return this.plants.filter((plant) => plant.tall).reduce((sum, plant) => sum + plant.items.length, 0);
  }

  setVisible(garden) {
    this.ground.visible = garden;
    for (const sprites of this.sprites) sprites.visible = garden;
    for (const plant of this.plants) for (const mesh of plant.meshes) mesh.visible = garden;
    if (this.catcher) this.catcher.visible = !garden;
  }

  /** With a transparent page the garden fades out by its alpha instead of into the background color. */
  setTransparentPage(transparent) {
    for (const material of [this.ground.material, this.spriteMaterial]) {
      if (material.transparent !== transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
    }
  }

  /**
   * Follow the camera: sprites and leaves face it, and a tree that stands in front of the
   * house on the screen turns see-through. `view`: { toCamera, right, up } (unit vectors).
   * Returns true while a tree is still fading.
   */
  updateView(dt, { toCamera, right, up }) {
    // Seen from above the sprites lie down towards the top of the screen, as on a map.
    const lying = MathUtils.smoothstep(toCamera.y, 0.8, 0.98);
    this.uniforms.twBillRight.value.copy(right);
    this.uniforms.twBillUp.value.set(up.x * lying, 1 - lying + up.y * lying, up.z * lying).normalize();
    this.uniforms.twCamUp.value.copy(up);

    // The house on the screen: the box of its corners along the screen's two directions.
    const bounds = this.houseBounds;
    let [left, rightmost, bottom, top] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const x of [bounds.min[0], bounds.max[0]]) {
      for (const y of [bounds.min[1], bounds.max[1]]) {
        for (const z of [bounds.min[2], bounds.max[2]]) {
          const corner = this.corner.set(x, y, z);
          left = Math.min(left, corner.dot(right));
          rightmost = Math.max(rightmost, corner.dot(right));
          bottom = Math.min(bottom, corner.dot(up));
          top = Math.max(top, corner.dot(up));
        }
      }
    }
    let moving = false;
    const step = dt / TREE_FADE_SECONDS;
    for (const plant of this.plants) {
      if (!plant.tall) continue;
      plant.items.forEach((item, index) => {
        const across = item.x * right.x + item.z * right.z;
        const foot = item.x * up.x + this.area.y * up.y + item.z * up.z;
        const crown = foot + item.height * up.y;
        const nearer = (item.x - this.houseCenter.x) * toCamera.x + (item.z - this.houseCenter.z) * toCamera.z > 0;
        const covers = across + item.radius > left && across - item.radius < rightmost && Math.max(foot, crown) + item.radius * 0.5 > bottom && Math.min(foot, crown) < top;
        const target = nearer && covers ? TREE_FADED : 1;
        if (item.fade === target) return;
        item.fade = Math.abs(target - item.fade) <= step || dt === 0 ? target : item.fade + Math.sign(target - item.fade) * step;
        plant.fades.setX(index, item.fade);
        plant.fades.needsUpdate = true;
        moving = true;
      });
    }
    return moving;
  }
}
