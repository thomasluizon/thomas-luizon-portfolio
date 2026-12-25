// The stage and the things of the portfolio. One unit of a scene is a number of pixels, so a thing can stand on a real part of the page.
// Every thing has its middle at 0, and `foot` is the distance from the middle to the ground.
import { View, calm } from "./kit/stage.js";
import { THREE, at, box, group, lathe, mesh, plate, print, smooth, solid, sphere, tube } from "./kit/solids.js";
import { Orbit } from "./kit/engine/mascot.js";
import { clamp, ease, mix, ring, span, spring } from "./kit/engine/motion.js";
import { DARK, INKS, LIGHT, paint, showFront, softShadow } from "./kit/engine/paint.js";

export { THREE, at, calm, clamp, ease, group, mix, plate, ring, span, spring, DARK, INKS, LIGHT, paint, softShadow };

// ---------------------------------------------------------------- the stage
const mouse = { x: 0, y: 0, at: -1e9 };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = performance.now(); }, { passive: true });
const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting && !e.target.view.entered) { e.target.view.entered = true; e.target.view.start = performance.now(); } }), { threshold: 0.12 });
/** Writes a style only when it changes. */
export const css = (e, name, value) => { const memo = (e.memo ??= {}); if (memo[name] === value) return; memo[name] = value; e.style.setProperty(name, value); };

export const stages = {};
/** The field of view of every scene, in degrees. */
const FOV = 16;
/** The seconds in which the things of a scene come in. */
const ENTRANCE = 1.5;
/**
 * Stops every scene on a full picture, and starts each one again from there. A scene on the screen stops on the picture that the
 * person sees, or at the end of its entrance. The drawn time of any other scene is old, so it stops at the time that it would have
 * now, and never before its still time.
 */
export function pause(on) {
  for (const s of Object.values(stages)) {
    const { near, entered, start, still } = s.view;
    if (on && near && entered) s.hold = Math.max(s.t ?? 0, Math.min(still, ENTRANCE));
    else if (on) s.hold = Math.max(entered ? (performance.now() - start) / 1000 : 0, still);
    else { s.view.start = performance.now() - (s.hold ?? 0) * 1000; s.hold = undefined; }
  }
}

const turned = new THREE.Euler();
export class Stage {
  /** unit(width, height): the pixels of one unit. act(stage): makes the things and returns pose(t). still: the time that calm mode shows, and the first time where a pause stops a scene off the screen. */
  constructor(id, { world = DARK, unit, act, still = 1, density = 2 }) {
    this.canvas = document.getElementById(id);
    this.world = world;
    this.front = [];
    this.mind = 0;
    this.hand = [0, 0];
    stages[id] = this;
    this.view = new View(this.canvas, {
      still, density, camera: { fov: FOV, from: [0, 0, 10], to: [0, 0, 0] },
      build: (scene) => {
        this.scene = scene;
        const pose = act(this);
        return (now) => {
          this.wide = this.canvas.clientWidth; this.high = this.canvas.clientHeight;
          this.unit = unit(this.wide, this.high);
          this.w = this.wide / this.unit; this.h = this.high / this.unit;
          this.box = this.canvas.getBoundingClientRect();
          this.t = this.hold ?? (this.view.entered || calm ? now : 0);
          const passed = this.t - (this.last ?? this.t);
          this.last = this.t;
          this.step = passed > 0 ? Math.min(passed, 0.05) : passed < 0 ? 0.016 : 0;
          const far = this.h / 2 / Math.tan((FOV * Math.PI) / 360);
          this.view.lens.from = [0, 0, far];
          this.touch();
          pose(this.t, this);
          this.front.forEach((g) => g.visible && showFront(g, this.view.lens));
        };
      },
    });
    seen.observe(this.canvas);
  }

  add(...things) { this.scene.add(...things); return things[0]; }
  /** A thing that shows its front wherever it stands. */
  thing(g) { this.scene.add(g); this.front.push(g); return g; }
  orbit() { const o = new Orbit(); this.thing(o.group); return o; }
  /** A soft shadow under a thing that stands on a light page. */
  ground(width = 1) {
    const s = this.add(softShadow({ width: width * 0.9, height: 0.08, blur: 0.26 }));
    s.lay = (x, y, high = 0) => { s.position.set(x, y, -0.5); s.scale.setScalar(1 + high * 0.12); s.material.uniforms.opacity.value = 0.36 * Math.max(0, 1 - high / 3); };
    return s;
  }

  /** The place of a point of an element, in units of the scene. */
  spot(e, fx = 0.5, fy = 0.5) {
    const r = e.getBoundingClientRect();
    return [(r.left + r.width * fx - this.box.left - this.wide / 2) / this.unit, -(r.top + r.height * fy - this.box.top - this.high / 2) / this.unit, 0];
  }

  touch() {
    const { left, top } = this.box;
    const near = performance.now() - mouse.at < 2200 && mouse.x > left - 80 && mouse.x < left + this.wide + 80 && mouse.y > top - 120 && mouse.y < top + this.high + 160;
    const soft = (rate) => 1 - Math.exp(-rate * this.step);
    this.mind = mix(this.mind, near ? 1 : 0, soft(5));
    const goal = [(mouse.x - left - this.wide / 2) / this.unit, -(mouse.y - top - this.high / 2) / this.unit];
    this.hand = near && this.mind < 0.1 ? goal : [mix(this.hand[0], goal[0], soft(13)), mix(this.hand[1], goal[1], soft(13))];
  }
  /** Moves a thing away from the pointer, softly. */
  shy([x, y, z = 0], reach = 1.1, push = 0.55) {
    const [dx, dy] = [x - this.hand[0], y - this.hand[1]];
    const d = Math.hypot(dx, dy) || 1;
    const k = this.mind * push * Math.exp(-((d / reach) ** 2));
    return [x + (dx / d) * k, y + (dy / d) * k, z];
  }

  /** `seat` puts the foot of the thing on `at`. */
  put(g, { at: [x, y, z = 0], scale = 1, squash = 1, yaw = 0, pitch = 0.1, roll = 0, seat = false }) {
    g.visible = scale > 0.01;
    const size = Math.max(0.001, scale);
    g.position.set(x, seat ? y + (g.foot ?? 0) * size * squash : y, z);
    g.scale.set(size / Math.sqrt(squash), size * squash, size / Math.sqrt(squash));
    g.quaternion.setFromEuler(turned.set(pitch, yaw, roll, "ZXY"));
  }

  /** One step of a soft spring that never goes past its target. */
  travel(from, goal, pace) {
    if (!from || !this.step) return { at: [...goal], speed: [0, 0] };
    const fade = Math.exp(-pace * this.step);
    const next = { at: [], speed: [] };
    for (const i of [0, 1]) {
      const off = from.at[i] - goal[i];
      const push = (from.speed[i] + pace * off) * this.step;
      next.at[i] = goal[i] + (off + push) * fade;
      next.speed[i] = (from.speed[i] - pace * push) * fade;
    }
    return next;
  }

  /** Orbit stands on `at`. The eyes follow `glance`, and they follow the pointer when a person moves it. */
  act(o, { at: [x, y, z = 0], size = 1, squash = 1, glance = [0, 0], curious = 0.8, ...rest }) {
    const middle = y + size * squash;
    const k = this.mind * curious;
    const [dx, dy] = [(this.hand[0] - x) / (size * 2.2), (this.hand[1] - middle) / (size * 2.2)];
    const d = Math.max(1, Math.hypot(dx, dy));
    const eyes = [mix(glance[0], dx / d, k), mix(glance[1], dy / d, k)];
    o.eyesAt = this.travel(o.eyesAt, eyes, 6.5);
    o.faceAt = this.travel(o.faceAt, eyes, 4);
    o.pose({ at: [x, middle, z], size, squash, glance: o.eyesAt.at, look: o.faceAt.at.map((v) => v * 0.55), world: this.world, moon: 0.3 * Math.sin(this.t * 1.1), ...rest });
  }
}

// ---------------------------------------------------------------- how things move
const lid = (t) => { const s = (t - 0.2) / 0.16; return s <= 0 || s >= 1 ? 0 : s < 0.4 ? ease.soft(s / 0.4) : 1 - ease.soft((s - 0.4) / 0.6); };
/** A blink now and then. */
export const idle = (t, every) => lid(t % every);
/** A thing that lands: flat, then it settles. d: seconds after the landing. */
export const settle = (d, deep = 0.24) => (d < 0 ? 1 : 1 - deep * Math.exp(-7 * d) * Math.cos(19 * d));

/** A ball or Orbit goes from place to place. stops: [{ t, at, high }], t is the time of each landing. */
export function tour(s, stops, { air = 0.46, high = 1.1 } = {}) {
  let i = 0;
  while (i < stops.length - 1 && s >= stops[i + 1].t - (stops[i + 1].air ?? air) - 0.2) i += 1;
  const [to, from] = [stops[i], stops[Math.max(0, i - 1)]];
  const fly = to.air ?? air;
  const go = to.t - fly;
  if (!i) return { at: to.at, squash: 1 };
  if (s < go) return { at: from.at, squash: 1 - 0.2 * ease.out(span(s, go - 0.2, go)) };
  if (s < to.t) {
    const k = span(s, go, to.t);
    return { at: arc(from.at, to.at, to.high ?? high, k), squash: 1 + 0.12 * Math.abs(1 - 2 * k) };
  }
  return { at: to.at, squash: settle(s - to.t) };
}
export const arc = (from, to, high, k) => [mix(from[0], to[0], k), mix(from[1], to[1], k) + 4 * high * k * (1 - k), 0];

// ---------------------------------------------------------------- the tools of the work
const known = new Map();
const once = (key, make) => { if (!known.has(key)) known.set(key, make()); return known.get(key); };
const stands = (g, foot) => { g.foot = foot; return g; };
const ball = (radius, inks, options) => solid(new THREE.SphereGeometry(radius, 40, 28), inks, options);
export const sphereOf = (radius, inks, options) => stands(ball(radius, inks, options), radius);
const cutout = (shape, depth, inks, bevel = 0.03) => { const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 24 }); g.translate(0, 0, -depth / 2 + bevel); return solid(g, inks); };

/** A star with four points: the sign of the AI. */
export function star(size = 0.5, inks = INKS.white, depth = 0.14) {
  const s = new THREE.Shape();
  const waist = size * 0.05;
  s.moveTo(0, size);
  for (const [x, y, wx, wy] of [[size, 0, waist, waist], [0, -size, waist, -waist], [-size, 0, -waist, -waist], [0, size, -waist, waist]]) s.quadraticCurveTo(wx, wy, x, y);
  return stands(group(cutout(s, depth, inks, 0.008)), size);
}
export function terminal() {
  const dots = [INKS.orange, INKS.yellow, INKS.green].map((inks, i) => at(ball(0.065, inks), -0.76 + i * 0.2, 0.52, 0.11));
  const prompt = tube([[-0.58, 0.12, 0.15], [-0.34, -0.1, 0.15], [-0.58, -0.32, 0.15]], 0.055, INKS.orange);
  const cursor = at(plate(0.42, 0.11, 0.03, 0.06, INKS.white, 0.01), 0.02, -0.33, 0.14);
  const g = group(plate(1.95, 1.42, 0.2, 0.2, INKS.cream, 0.04), at(plate(1.74, 1, 0.1, 0.06, INKS.ink, 0.01), 0, -0.13, 0.09), dots, prompt, cursor);
  g.blinks = (t) => { cursor.visible = t % 1.1 < 0.62; };
  return stands(g, 0.71);
}
export function database(inks = INKS.blue) {
  const g = group([-0.5, 0, 0.5].map((y) => group(
    at(lathe([[0, -0.22], [0.64, -0.22], [0.7, -0.16], [0.7, 0.16], [0.64, 0.22], [0, 0.22]], inks, 72), 0, y, 0),
    at(ball(0.055, INKS.yellow, { edge: -1 }), -0.34, y, 0.62), at(ball(0.055, INKS.white, { edge: -1 }), -0.14, y, 0.69))));
  return stands(g, 0.72);
}
export function cloud(inks = INKS.white) {
  const shape = once("cloud", () => mesh(smooth(0.2, sphere(0.54, [0.02, 0.16, 0]), sphere(0.36, [-0.55, -0.06, 0]), sphere(0.4, [0.56, -0.04, 0]), box([0.86, 0.24, 0.3], 0.24, [0, -0.22, 0])), { min: [-1.15, -0.65, -0.75], max: [1.15, 0.9, 0.75], cell: 0.04 }));
  return stands(group(solid(shape, inks)), 0.46);
}
export function phone(glass = INKS.orange) {
  const rows = [0.5, 0.12, -0.26].map((y, i) => at(plate(0.7, 0.27, 0.08, 0.04, i ? INKS.cream : INKS.white, 0.01), 0, y, 0.15));
  const g = group(plate(1.06, 1.96, 0.2, 0.18, INKS.ink, 0.04), at(plate(0.92, 1.82, 0.14, 0.03, glass, 0.005), 0, 0, 0.09), rows, at(plate(0.42, 0.2, 0.1, 0.04, INKS.ink, 0.01), 0, -0.64, 0.15));
  g.rows = rows;
  return stands(g, 0.98);
}
export function bubble() {
  const tail = new THREE.Shape([[-0.5, -0.3], [0.02, -0.4], [-0.62, -0.88]].map(([x, y]) => new THREE.Vector2(x, y)));
  const sign = at(star(0.36), 0.02, 0.04, 0.19);
  const g = group(plate(1.62, 1.18, 0.42, 0.32, INKS.purple, 0.06), cutout(tail, 0.24, INKS.purple, 0.03), sign);
  g.sign = sign;
  return stands(g, 0.88);
}
export function braces(inks = INKS.yellow) {
  const side = (s) => {
    const path = [[0.3, 0.76], [0.08, 0.7], [0.02, 0.46], [0.02, 0.2], [-0.2, 0], [0.02, -0.2], [0.02, -0.46], [0.08, -0.7], [0.3, -0.76]].map(([x, y]) => [s * (x - 0.6), y, 0]);
    return group(tube(path, 0.115, inks), [path[0], path.at(-1)].map((p) => at(ball(0.115, inks), ...p)));
  };
  return stands(group(side(1), side(-1), [-0.17, 0.17].map((x) => at(ball(0.1, INKS.orange), x, 0, 0))), 0.88);
}
export function rocket() {
  const fin = new THREE.Shape([[0, 0.3], [0.36, -0.14], [0.36, -0.46], [0, -0.26]].map(([x, y]) => new THREE.Vector2(x, y)));
  const fins = [0, 1].map((i) => { const f = at(cutout(fin, 0.12, INKS.orange, 0.02), i ? 0.24 : -0.24, -0.34, 0); if (!i) f.rotation.y = Math.PI; return f; });
  const middle = at(plate(0.13, 0.56, 0.06, 0.2, INKS.orange, 0.02), 0, -0.52, 0.3);
  const flame = group(lathe([[0, -0.62], [0.12, -0.34], [0.19, -0.12], [0.16, 0], [0, 0]], INKS.orange), at(lathe([[0, -0.4], [0.07, -0.22], [0.11, -0.08], [0.09, 0], [0, 0]], INKS.yellow), 0, 0, 0.14));
  flame.position.y = -0.66;
  const g = group(
    lathe([[0, 0.98], [0.09, 0.9], [0.23, 0.62], [0.33, 0.26], [0.35, -0.08], [0.3, -0.46], [0.22, -0.64], [0, -0.64]], INKS.blue),
    lathe([[0, 1.02], [0.11, 0.91], [0.262, 0.58], [0.25, 0.56], [0, 0.56]], INKS.orange),
    at(ball(0.17, INKS.white), 0, 0.18, 0.24), at(ball(0.12, INKS.ink), 0, 0.18, 0.31), fins, middle, flame);
  g.flame = flame;
  return stands(g, 0.8);
}
/** A cube with a word on its face. */
export function cube(word, inks) {
  const size = 1.1;
  const face = print(size, size, 256, (ink, w, h) => { ink.fillStyle = "#FFFFFF"; ink.textAlign = "center"; ink.textBaseline = "middle"; ink.font = `700 ${w * (word.length > 3 ? 0.31 : 0.46)}px "Space Grotesk"`; ink.fillText(word, w / 2, h * 0.54); });
  document.fonts.load('700 40px "Space Grotesk"').then(() => face.redraw());
  return stands(group(plate(size, size, 0.24, size * 0.9, inks, 0.07), at(face, 0, 0, size * 0.45 + 0.012)), size / 2);
}
export function tick() {
  const face = solid(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 56), INKS.green);
  face.rotation.x = Math.PI / 2;
  const [a, b, c] = [[-0.19, 0.0], [-0.05, -0.14], [0.2, 0.15]].map(([x, y]) => new THREE.Vector3(x, y, 0.1));
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(a, b)); path.add(new THREE.LineCurve3(b, c));
  return stands(group(face, solid(new THREE.TubeGeometry(path, 24, 0.05, 10), INKS.white), [a, b, c].map((p) => at(ball(0.05, INKS.white), p.x, p.y, p.z))), 0.42);
}
/** A piece of a puzzle: `side` 1 has the tab on its right edge, and -1 has the hole on its left edge. */
export function piece(side, inks, word) {
  const [half, r, neck] = [0.72, 0.25, 0.62];
  const s = new THREE.Shape();
  s.moveTo(-half, -half);
  s.lineTo(half, -half);
  if (side > 0) { s.lineTo(half, -r * neck); s.absarc(half + r * 0.72, 0, r, Math.PI + 0.72, Math.PI - 0.72, false); s.lineTo(half, r * neck); }
  s.lineTo(half, half);
  s.lineTo(-half, half);
  if (side < 0) { s.lineTo(-half, r * neck); s.absarc(-half + r * 0.72, 0, r, Math.PI - 0.72, Math.PI + 0.72, true); s.lineTo(-half, -r * neck); }
  s.closePath();
  const face = print(1.1, 0.8, 256, (ink, w, h) => { ink.fillStyle = "#FFFFFF"; ink.textAlign = "center"; ink.textBaseline = "middle"; ink.font = `700 ${h * 0.6}px "Space Grotesk"`; ink.fillText(word, w / 2, h / 2); });
  document.fonts.load('700 40px "Space Grotesk"').then(() => face.redraw());
  return stands(group(cutout(s, 0.36, inks, 0.04), at(face, side > 0 ? 0 : 0.16, 0, 0.2)), half);
}
export function pennant() {
  const cloth = new THREE.PlaneGeometry(1, 0.62, 18, 4);
  const flag = solid(cloth, INKS.orange, { side: THREE.DoubleSide, edge: 0.3 });
  const home = cloth.attributes.position.array.slice();
  const g = group(at(solid(new THREE.CapsuleGeometry(0.05, 1.4, 6, 14), INKS.grey), 0, 0.72, 0), at(flag, 0.53, 1.12, 0), at(ball(0.1, INKS.yellow), 0, 1.5, 0));
  g.wave = (t, open = 1) => {
    const p = cloth.attributes.position;
    for (let i = 0; i < p.count; i += 1) { const x = home[i * 3] + 0.5; const y = home[i * 3 + 1]; p.setXYZ(i, -0.5 + x * mix(0.1, 1, open), y * (1 - x * 0.45) - x * (1 - open) * 0.6, Math.sin(x * 6 - t * 7) * 0.13 * x); }
    p.needsUpdate = true;
    cloth.computeVertexNormals();
  };
  return g;
}
/** An envelope with a letter. pose(open, out, lines): the flap, the way of the letter out of it, and the written part, each from 0 to 1. */
export function envelope() {
  const [w, h] = [1.5, 0.98];
  const shape = (points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const back = at(plate(w * 2, h * 2, 0.12, 0.08, ["#26262B", "#131316"], 0.02), 0, 0, -0.16);
  const front = at(cutout(shape([[-w, -h], [w, -h], [w, h - 0.06], [0, -0.18], [-w, h - 0.06]]), 0.1, INKS.ink, 0.02), 0, 0, 0.12);
  const flap = group(cutout(shape([[-w + 0.02, 0], [w - 0.02, 0], [0, -1.2]]), 0.08, ["#45454E", "#26262B"], 0.02));
  const lines = [0.62, 0.38, 0.14, -0.1].map((y, i) => at(plate(i === 3 ? 1.2 : 1.95, 0.085, 0.04, 0.03, i ? INKS.grey : INKS.orange, 0.005), 0, y, 0.05));
  const letter = group(plate(2.55, 1.85, 0.1, 0.05, INKS.white, 0.01), lines);
  const g = group(back, letter, front, flap);
  g.show = (open, out, written) => {
    flap.position.set(0, h - 0.02, mix(0.21, -0.12, span(open, 0.45, 0.6)));
    flap.rotation.x = -Math.PI * open;
    letter.position.set(0, -0.02 + out, 0);
    lines.forEach((l, i) => { const k = Math.max(0.001, span(written, i / 4, (i + 1) / 4)); l.scale.x = k; l.position.x = -0.975 + ((i === 3 ? 1.2 : 1.95) * k) / 2; });
  };
  return stands(g, h);
}
