// The sun: where it stands over the model, how much daylight there is, and its color.
//
// The app passes the sun as Home Assistant's sun entity gives it: a compass azimuth (degrees
// clockwise from north) and an elevation (degrees above the horizon). The model has its own
// "up" (plan up, glTF -Z). manifest.site.upBearing says which compass bearing plan up points
// to, so the sun and the wind come from the correct side of the real house.

import { Color, MathUtils, Vector3 } from "three";

// The same sun as the bake used to have (renderer/twinhaus_blender/lighting.py): a sunlit
// floor ends up as bright as in a build with a baked sun.
export const SUN_STRENGTH = 2.3;
export const SUN_COLOR = new Color().setRGB(1.0, 0.93, 0.82); // linear
const SUN_LOW_COLOR = new Color().setRGB(1.0, 0.6, 0.34); // the sun close to the horizon
const NIGHT_BELOW = -7; // degrees: below this it is night
const DAY_ABOVE = 4; // degrees: above this it is full day; between the two a short twilight
const SUN_GONE = -1; // degrees: the sun's direct light ends here (its disc has set)
const SUN_FULL = 6;
const REFERENCE_ELEVATION = 52; // the sun of the old bake; the floors keep its brightness
const LOWEST_GAIN_ELEVATION = 12;
const MAX_GAIN = 1.6; // a winter sun makes the floors darker, but not twice as dark; more would burn out the walls it faces

/** Unit vector towards the sun in model (glTF) coordinates. */
export function sunDirection(azimuth, elevation, upBearing = 0, out = new Vector3()) {
  const bearing = MathUtils.degToRad(azimuth - upBearing); // clockwise from plan up
  const height = MathUtils.degToRad(elevation);
  return out.set(Math.sin(bearing) * Math.cos(height), Math.sin(height), -Math.cos(bearing) * Math.cos(height));
}

/** A compass bearing as a unit direction on the model's floor: { x, z }. */
export function floorDirection(bearing, upBearing = 0) {
  const angle = MathUtils.degToRad(bearing - upBearing);
  return { x: Math.sin(angle), z: -Math.cos(angle) };
}

/** The compass bearing of a direction given counter-clockwise from plan east (house.json `render.sun`). */
export function planAngleToBearing(degrees, upBearing = 0) {
  return (((upBearing + 90 - degrees) % 360) + 360) % 360;
}

function smoothstep(edge0, edge1, value) {
  const t = MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** 1 = day, 0 = night, from the sun's elevation, with a short twilight. */
export function daylightFromElevation(elevation) {
  return smoothstep(NIGHT_BELOW, DAY_ABOVE, elevation);
}

/**
 * The strength of the direct sun, relative to the bake's sun. Off once the sun has set. A low
 * sun lights a floor at a flat angle; the gain makes up part of that, so the rooms stay bright
 * in the morning and in winter while the shadows still grow long.
 */
export function sunStrength(elevation) {
  const up = smoothstep(SUN_GONE, SUN_FULL, elevation);
  const ratio = Math.sin(MathUtils.degToRad(REFERENCE_ELEVATION)) / Math.sin(MathUtils.degToRad(Math.max(LOWEST_GAIN_ELEVATION, elevation)));
  return up * Math.sqrt(MathUtils.clamp(ratio, 0.85, MAX_GAIN));
}

/** The sun's color: warm and orange close to the horizon, as in the bake higher up. */
export function sunColor(elevation, out = new Color()) {
  return out.lerpColors(SUN_LOW_COLOR, SUN_COLOR, smoothstep(1, 22, elevation));
}

/**
 * Where the sun stands at a moment and a place (a short form of the NOAA algorithm, good to a
 * fraction of a degree). For tests and the lab page only: the app gets the sun from Home
 * Assistant, and the location stays there.
 */
export function solarPosition(date, latitude, longitude) {
  const rad = Math.PI / 180;
  const days = date.getTime() / 86400000 + 2440587.5 - 2451545.0; // since J2000
  const meanLongitude = (280.46 + 0.9856474 * days) % 360;
  const anomaly = ((357.528 + 0.9856003 * days) % 360) * rad;
  const eclipticLongitude = (meanLongitude + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad;
  const obliquity = (23.439 - 0.0000004 * days) * rad;
  const rightAscension = Math.atan2(Math.cos(obliquity) * Math.sin(eclipticLongitude), Math.cos(eclipticLongitude));
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(eclipticLongitude));
  const siderealHours = (((18.697374558 + 24.06570982441908 * days) % 24) + 24) % 24;
  const hourAngle = (siderealHours * 15 + longitude) * rad - rightAscension;
  const lat = latitude * rad;
  const elevation = Math.asin(Math.sin(lat) * Math.sin(declination) + Math.cos(lat) * Math.cos(declination) * Math.cos(hourAngle));
  const azimuth = Math.atan2(-Math.sin(hourAngle), Math.cos(lat) * Math.tan(declination) - Math.sin(lat) * Math.cos(hourAngle));
  return { azimuth: ((azimuth / rad) % 360 + 360) % 360, elevation: elevation / rad };
}
