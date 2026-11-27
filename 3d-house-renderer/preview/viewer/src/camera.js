// Orthographic isometric camera with smooth transitions.
// Convention (manifest.schema.json): camera = target + r * (sin az cos el, sin el, cos az cos el).
// The camera frames a bounding box (the house, or one room) and keeps it inside the part of
// the screen that is not covered by native UI (see setPadding).

import { MathUtils, OrthographicCamera, Vector3 } from "three";

const DISTANCE = 200;
const TRANSITION_MS = 750;
const WORLD_UP = new Vector3(0, 1, 0);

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
    this.state = { azimuth: this.defaults.azimuth, elevation: this.defaults.elevation, box: toBox(homeBounds, 0) };
    this.transition = null;
    this.viewport = { width: 1, height: 1 };
    this.padding = { top: 0, right: 0, bottom: 0, left: 0 };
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
    const direction = this.direction();
    const right = new Vector3().crossVectors(WORLD_UP, direction).normalize();
    const up = new Vector3().crossVectors(direction, right).normalize();
    const center = new Vector3().addVectors(box.min, box.max).multiplyScalar(0.5);

    // Extent of the box on the screen axes.
    let halfWidth = 0;
    let halfHeight = 0;
    const corner = new Vector3();
    for (let i = 0; i < 8; i += 1) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(center);
      halfWidth = Math.max(halfWidth, Math.abs(corner.dot(right)));
      halfHeight = Math.max(halfHeight, Math.abs(corner.dot(up)));
    }

    const { width, height } = this.viewport;
    const freeWidth = Math.max(40, width - this.padding.left - this.padding.right);
    const freeHeight = Math.max(40, height - this.padding.top - this.padding.bottom);
    const unitsPerPixel = Math.max((halfWidth * 2) / freeWidth, (halfHeight * 2) / freeHeight);
    const frustumHalfWidth = (unitsPerPixel * width) / 2;
    const frustumHalfHeight = (unitsPerPixel * height) / 2;
    const shiftX = ((this.padding.left - this.padding.right) / 2) * unitsPerPixel;
    const shiftY = ((this.padding.bottom - this.padding.top) / 2) * unitsPerPixel;

    this.camera.left = -frustumHalfWidth - shiftX;
    this.camera.right = frustumHalfWidth - shiftX;
    this.camera.top = frustumHalfHeight - shiftY;
    this.camera.bottom = -frustumHalfHeight - shiftY;
    this.camera.position.copy(center).addScaledVector(direction, DISTANCE);
    this.camera.lookAt(center);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }

  /** Animate to a new state. Any of bounds ({min, max} arrays, plus margin), azimuth, elevation may be given. */
  moveTo(next, duration = TRANSITION_MS) {
    const from = { ...this.state, box: { min: this.state.box.min.clone(), max: this.state.box.max.clone() } };
    const to = {
      azimuth: next.azimuth === undefined ? from.azimuth : shortestAngle(from.azimuth, next.azimuth),
      elevation: next.elevation ?? from.elevation,
      box: next.bounds ? toBox(next.bounds, next.margin ?? 0) : from.box,
    };
    if (duration <= 0) {
      this.state = to;
      this.transition = null;
      this.apply();
      return;
    }
    this.transition = { from, to, start: performance.now(), duration };
  }

  rotateBy(degrees) {
    if (this.transition) {
      this.state.box = this.transition.to.box;
      this.transition = null;
    }
    this.state.azimuth += degrees;
    this.apply();
  }

  get isDefaultAngle() {
    const delta = Math.abs(((((this.state.azimuth - this.defaults.azimuth) % 360) + 540) % 360) - 180);
    return delta < 0.5 && Math.abs(this.state.elevation - this.defaults.elevation) < 0.5;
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
    };
    if (t >= 1) {
      this.state.azimuth = ((to.azimuth % 360) + 360) % 360;
      this.transition = null;
    }
    this.apply();
    return true;
  }
}
