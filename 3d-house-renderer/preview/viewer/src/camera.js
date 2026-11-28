// Orthographic isometric camera with smooth transitions.
// Convention (manifest.schema.json): camera = target + r * (sin az cos el, sin el, cos az cos el).
// The camera frames a bounding box (the house, or one room) and keeps it inside the part of
// the screen that is not covered by native UI (see setPadding). On top of that framing the
// user can zoom in, never out beyond it, and move the zoomed view around inside the box.

import { MathUtils, Matrix4, OrthographicCamera, Vector3 } from "three";

const DISTANCE = 200;
export const CAMERA_DISTANCE = DISTANCE; // from the camera to what it looks at, in meters (used for the fog)
const TRANSITION_MS = 750;
const MIN_VIEW_SPAN = 3.0; // meters across the smaller side of the screen at the closest zoom
const MIN_PAN_SINE = 0.15; // flatter than this, up and down on screen no longer maps to the floor
const ANGLE_TOLERANCE = 0.5;

export const SIDE_ELEVATION = 0; // the flattest view: along the floor
export const TOP_ELEVATION = 90; // the steepest view: from straight above

const BASIS = new Matrix4();

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function shortestAngle(from, to) {
  return from + ((((to - from) % 360) + 540) % 360) - 180;
}

function toBox(bounds, margin) {
  return {
    min: new Vector3().fromArray(bounds.min).addScalar(-margin),
    max: new Vector3().fromArray(bounds.max).addScalar(margin),
  };
}

export class IsoCamera {
  constructor(manifestCamera, homeBounds) {
    this.defaults = { azimuth: manifestCamera.azimuth, elevation: manifestCamera.elevation };
    this.camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, DISTANCE * 4);
    // zoom 1 is the framing itself. offsetX/offsetZ move the middle of the view over the floor.
    this.state = { azimuth: this.defaults.azimuth, elevation: this.defaults.elevation, box: toBox(homeBounds, 0), zoom: 1, offsetX: 0, offsetZ: 0 };
    this.transition = null;
    this.viewport = { width: 1, height: 1 };
    this.padding = { top: 0, right: 0, bottom: 0, left: 0 };
    this.maxZoom = 1;
    this.unitsPerPixel = 1;
    this.apply();
  }

  /** Unit vector from the target towards the camera. */
  direction(out = new Vector3()) {
    const az = MathUtils.degToRad(this.state.azimuth);
    const el = MathUtils.degToRad(this.state.elevation);
    return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  }

  setViewport(width, height) {
    this.viewport = { width: Math.max(1, width), height: Math.max(1, height) };
    this.apply();
  }

  /** Screen areas (CSS pixels) covered by native UI; the framed box stays out of them. */
  setPadding(padding) {
    this.padding = { top: 0, right: 0, bottom: 0, left: 0, ...padding };
    this.apply();
  }

  apply() {
    const { box } = this.state;
    const az = MathUtils.degToRad(this.state.azimuth);
    const el = MathUtils.degToRad(this.state.elevation);
    const direction = this.direction();
    // Built from the angles, so the axes stay defined when looking straight down.
    const right = new Vector3(Math.cos(az), 0, -Math.sin(az));
    const up = new Vector3().crossVectors(direction, right);

    // Frame the cylinder around the box, not the box: it has the same size on screen from
    // every side, so the house does not grow and shrink while it is rotated.
    const sizeX = box.max.x - box.min.x;
    const sizeZ = box.max.z - box.min.z;
    const radius = Math.hypot(sizeX, sizeZ) / 2;
    const halfWidth = radius;
    const halfHeight = radius * Math.sin(el) + ((box.max.y - box.min.y) / 2) * Math.cos(el);

    const { width, height } = this.viewport;
    const freeWidth = Math.max(40, width - this.padding.left - this.padding.right);
    const freeHeight = Math.max(40, height - this.padding.top - this.padding.bottom);
    const fitted = Math.max((halfWidth * 2) / freeWidth, (halfHeight * 2) / freeHeight);

    // Zoom: never further out than the framing, and in until MIN_VIEW_SPAN fills the screen.
    this.maxZoom = Math.max(1, (fitted * Math.min(freeWidth, freeHeight)) / MIN_VIEW_SPAN);
    const zoom = MathUtils.clamp(this.state.zoom, 1, this.maxZoom);
    // The zoomed view can move inside the footprint of the box and is back in its middle at zoom 1.
    const reach = 1 - 1 / zoom;
    const offsetX = MathUtils.clamp(this.state.offsetX, (-sizeX / 2) * reach, (sizeX / 2) * reach);
    const offsetZ = MathUtils.clamp(this.state.offsetZ, (-sizeZ / 2) * reach, (sizeZ / 2) * reach);
    Object.assign(this.state, { zoom, offsetX, offsetZ });

    const unitsPerPixel = fitted / zoom;
    this.unitsPerPixel = unitsPerPixel;
    const center = new Vector3().addVectors(box.min, box.max).multiplyScalar(0.5);
    center.x += offsetX;
    center.z += offsetZ;
    const frustumHalfWidth = (unitsPerPixel * width) / 2;
    const frustumHalfHeight = (unitsPerPixel * height) / 2;
    const shiftX = ((this.padding.left - this.padding.right) / 2) * unitsPerPixel;
    const shiftY = ((this.padding.bottom - this.padding.top) / 2) * unitsPerPixel;

    this.camera.left = -frustumHalfWidth - shiftX;
    this.camera.right = frustumHalfWidth - shiftX;
    this.camera.top = frustumHalfHeight - shiftY;
    this.camera.bottom = -frustumHalfHeight - shiftY;
    this.camera.position.copy(center).addScaledVector(direction, DISTANCE);
    this.camera.quaternion.setFromRotationMatrix(BASIS.makeBasis(right, up, direction));
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }

  /**
   * Animate to a new state. Any of bounds ({min, max} arrays, plus margin), azimuth, elevation
   * and zoom may be given. New bounds, and zoom 1, bring the view back to the middle.
   */
  moveTo(next, duration = TRANSITION_MS) {
    const from = { ...this.state, box: { min: this.state.box.min.clone(), max: this.state.box.max.clone() } };
    // What is not given stays as it is, or goes on to where a running move was taking it:
    // "leave the room" followed at once by "default angle" must still leave the room.
    const heading = this.transition ? this.transition.to : from;
    const zoom = next.zoom ?? (next.bounds ? 1 : heading.zoom);
    const centered = zoom <= 1;
    const to = {
      azimuth: shortestAngle(from.azimuth, next.azimuth === undefined ? heading.azimuth : next.azimuth),
      elevation: next.elevation ?? heading.elevation,
      box: next.bounds ? toBox(next.bounds, next.margin ?? 0) : heading.box,
      zoom: Math.max(1, zoom),
      offsetX: centered ? 0 : heading.offsetX,
      offsetZ: centered ? 0 : heading.offsetZ,
    };
    if (duration <= 0) {
      this.state = to;
      this.transition = null;
      this.apply();
      return;
    }
    this.transition = { from, to, start: performance.now(), duration };
  }

  /** Set values at once. A running transition goes on animating everything else. */
  set(values) {
    Object.assign(this.state, values);
    if (this.transition) {
      Object.assign(this.transition.from, values);
      Object.assign(this.transition.to, values);
    }
    this.apply();
  }

  rotateBy(degrees) {
    this.set({ azimuth: this.state.azimuth + degrees });
  }

  /** Tilt to any angle between the view along the floor and the view from straight above. */
  tiltTo(elevation) {
    this.set({ elevation: MathUtils.clamp(elevation, SIDE_ELEVATION, TOP_ELEVATION) });
  }

  /** Where a screen point (CSS pixels) lies on the floor, measured from the middle of the view. */
  floorOffset(x, y, unitsPerPixel = this.unitsPerPixel) {
    const az = MathUtils.degToRad(this.state.azimuth);
    const sine = Math.sin(MathUtils.degToRad(this.state.elevation));
    const centerX = (this.padding.left + this.viewport.width - this.padding.right) / 2;
    const centerY = (this.padding.top + this.viewport.height - this.padding.bottom) / 2;
    const across = (x - centerX) * unitsPerPixel;
    // Up and down on screen is forward and back on the floor, except when looking along the floor.
    const forward = sine < MIN_PAN_SINE ? 0 : ((centerY - y) * unitsPerPixel) / sine;
    return { x: Math.cos(az) * across - Math.sin(az) * forward, z: -Math.sin(az) * across - Math.cos(az) * forward };
  }

  /** Zoom, keeping the floor point that was under (fromX, fromY) under (toX, toY). CSS pixels. */
  zoomAbout(zoom, fromX, fromY, toX = fromX, toY = fromY) {
    const next = MathUtils.clamp(zoom, 1, this.maxZoom);
    const before = this.floorOffset(fromX, fromY);
    const after = this.floorOffset(toX, toY, (this.unitsPerPixel * this.state.zoom) / next);
    this.set({ zoom: next, offsetX: this.state.offsetX + before.x - after.x, offsetZ: this.state.offsetZ + before.z - after.z });
  }

  /** Zoomed in, or on the way there. */
  get isZoomed() {
    return (this.transition ? this.transition.to.zoom : this.state.zoom) > 1.02;
  }

  /** "side", "default" or "top" when the camera is at (or moving to) exactly that angle, else "free". */
  get view() {
    const elevation = this.transition ? this.transition.to.elevation : this.state.elevation;
    if (Math.abs(elevation - this.defaults.elevation) < ANGLE_TOLERANCE) return "default";
    if (Math.abs(elevation - TOP_ELEVATION) < ANGLE_TOLERANCE) return "top";
    if (Math.abs(elevation - SIDE_ELEVATION) < ANGLE_TOLERANCE) return "side";
    return "free";
  }

  /** True when resetting the camera would change nothing. */
  get isDefaultView() {
    const delta = Math.abs(((((this.state.azimuth - this.defaults.azimuth) % 360) + 540) % 360) - 180);
    return delta < ANGLE_TOLERANCE && Math.abs(this.state.elevation - this.defaults.elevation) < ANGLE_TOLERANCE && this.state.zoom < 1.02;
  }

  /** Advance the running transition. Returns true while the camera is still moving. */
  update(now) {
    if (!this.transition) return false;
    const { from, to, start, duration } = this.transition;
    const t = Math.min(1, (now - start) / duration);
    const k = easeInOutCubic(t);
    this.state = {
      azimuth: MathUtils.lerp(from.azimuth, to.azimuth, k),
      elevation: MathUtils.lerp(from.elevation, to.elevation, k),
      box: { min: from.box.min.clone().lerp(to.box.min, k), max: from.box.max.clone().lerp(to.box.max, k) },
      zoom: from.zoom * Math.pow(to.zoom / from.zoom, k), // even steps for the eye
      offsetX: MathUtils.lerp(from.offsetX, to.offsetX, k),
      offsetZ: MathUtils.lerp(from.offsetZ, to.offsetZ, k),
    };
    if (t >= 1) {
      // Exactly the target: a + (b - a) * 1 is not always b in floating point.
      this.state = { ...to, azimuth: ((to.azimuth % 360) + 360) % 360 };
      this.transition = null;
    }
    this.apply();
    return true;
  }
}
