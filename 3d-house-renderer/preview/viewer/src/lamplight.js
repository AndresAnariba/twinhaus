// Baked lamp light and the color of the night.
//
// The light of every lamp was computed once by the build (manifest.house.lampLight): soft
// shadows and bounced light, one lamp per color channel of a few textures. This module adds
// it to the house materials. A lamp that is on costs nothing more than a lamp that is off:
// a texture lookup, no lights and no shadow maps in the scene.
//
// It also tints the baked daylight, so that the little light left at night is cool, not grey,
// and passes on the weather's change to the sky light (cooler and softer under clouds).

import { Color, LinearFilter, NoColorSpace, ShaderChunk, Vector3 } from "three";

const CHANNELS = 3; // lamps per map: red, green, blue
const NIGHT_TINT = new Color(0.56, 0.68, 1.0); // moonlight: the baked daylight turns cool as it fades
const DAY_TINT = new Color(1, 1, 1);
const LIGHTMAP_LINE = "irradiance += lightMapIrradiance;";
// Right beside a lamp the baked light is far over white. What a surface sends back runs
// smoothly into this ceiling instead of being cut off, and its color stays as it is. The
// ceiling is on the lit surface, not on the light: a white wall end next to a lamp ends up
// no brighter than the wood beside it, instead of standing out as a white bar.
const LAMP_CEILING = (0.5 * Math.PI).toFixed(4);

export class LampLight {
  /** `settings` is manifest.house.lampLight, or null when no lamp was baked. `textures` are its maps, loaded. */
  constructor(settings, textures) {
    this.max = settings?.max ?? 1;
    this.mapCount = textures.length;
    for (const texture of textures) {
      texture.flipY = false; // glTF UV convention, like the lightmap
      texture.colorSpace = NoColorSpace; // numbers, not colors
      texture.generateMipmaps = false; // averaging across atlas islands would bleed
      texture.minFilter = LinearFilter;
      texture.needsUpdate = true;
    }
    // One object per uniform, shared by every house material: setting a value once reaches them all.
    this.uniforms = {
      lampMaps: { value: textures },
      lampColors: { value: Array.from({ length: Math.max(1, textures.length * CHANNELS) }, () => new Vector3()) },
      daylightTint: { value: new Color(1, 1, 1) },
    };
    this.cacheKey = `twinhaus-house-${textures.length}`;
  }

  /** Make a house material (one with a lightmap) show the lamp light and the night tint. */
  apply(material) {
    const lookups = [];
    for (let map = 0; map < this.mapCount; map += 1) {
      const first = map * CHANNELS;
      lookups.push(
        `lampTexel = texture2D( lampMaps[ ${map} ], vLightMapUv ).rgb; lampTexel *= lampTexel;`,
        `lampSum += lampTexel.r * lampColors[ ${first} ] + lampTexel.g * lampColors[ ${first + 1} ] + lampTexel.b * lampColors[ ${first + 2} ];`,
      );
    }
    if (this.mapCount) {
      lookups.push(
        "float lampPeak = max( lampSum.r, max( lampSum.g, lampSum.b ) ) * max( material.diffuseColor.r, max( material.diffuseColor.g, material.diffuseColor.b ) );",
        `irradiance += lampSum * ( lampShare * ${LAMP_CEILING} * ( 1.0 - exp( - lampPeak / ${LAMP_CEILING} ) ) / max( lampPeak, 0.0001 ) );`,
      );
    }
    // How much of the lamp light this surface takes: 1, and 0 for a wall that has faded to glass
    // (a pane that caught the light would glow in front of the room).
    material.userData.lampShare = { value: 1 };
    const declarations = ["uniform vec3 daylightTint;", "uniform float lampShare;"];
    if (this.mapCount) declarations.push(`uniform sampler2D lampMaps[ ${this.mapCount} ];`, `uniform vec3 lampColors[ ${this.mapCount * CHANNELS} ];`);
    const lighting = ShaderChunk.lights_fragment_maps.replace(
      LIGHTMAP_LINE,
      ["irradiance += lightMapIrradiance * daylightTint;", this.mapCount ? "vec3 lampTexel; vec3 lampSum = vec3( 0.0 );" : "", ...lookups].join("\n\t\t"),
    );
    if (lighting === ShaderChunk.lights_fragment_maps) throw new Error("twinhaus: this three.js version has a different lightmap shader");

    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms);
      shader.uniforms.lampShare = material.userData.lampShare;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\n${declarations.join("\n")}`)
        .replace("#include <lights_fragment_maps>", lighting);
    };
    material.customProgramCacheKey = () => this.cacheKey;
  }

  /**
   * The light of one lamp: its color (linear) times its strength. Strength 0 is off.
   * `baked` is the lamp's emitter.baked from the manifest: { map, channel }.
   */
  setLamp(baked, color, strength) {
    // three.js applies the Lambert 1/PI to all irradiance, also to this one.
    const scale = strength * this.max * Math.PI;
    this.uniforms.lampColors.value[baked.map * CHANNELS + baked.channel].set(color.r * scale, color.g * scale, color.b * scale);
  }

  /** 1 = day, 0 = night. `sky` multiplies the sky light on top: the weather's color and strength (outdoors.js). */
  setDaylight(level, sky = DAY_TINT) {
    this.uniforms.daylightTint.value.lerpColors(NIGHT_TINT, DAY_TINT, level).multiply(sky);
  }
}
