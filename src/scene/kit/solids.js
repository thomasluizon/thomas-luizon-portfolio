// The shared drawing kit: flat two-tone solids, text on a surface and confetti.
import * as THREE from "three";
import { paint } from "./engine/paint.js";
import { box, mesh, smooth, sphere } from "./engine/sdf.js";

export { box, mesh, smooth, sphere, THREE };

export const group = (...parts) => { const g = new THREE.Group(); parts.flat().forEach((p) => p && g.add(p)); return g; };
export const solid = (geometry, inks, options) => new THREE.Mesh(geometry, inks.isMaterial ? inks : paint(inks, options));
export const at = (object, x = 0, y = 0, z = 0) => { object.position.set(x, y, z); return object; };
const flat = (color, options = {}) => new THREE.MeshBasicMaterial({ color, ...options });
export const lathe = (points, inks, segments = 64) => solid(new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments), inks);
export const tube = (points, radius, inks, closed = false) => solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed), points.length * 8, radius, 12, closed), inks);

/** A plate with round corners that faces the eye. */
export function plate(width, height, radius, depth, inks, bevel = 0.02) {
  const s = new THREE.Shape();
  const [w, h, r] = [width / 2, height / 2, Math.min(radius, width / 2, height / 2)];
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2);
  s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 20 });
  g.translate(0, 0, -depth / 2 + bevel);
  return solid(g, inks);
}

/** A drawing on a surface: draw(ink, width, height) paints a 2D canvas. */
export function print(width, height, pixels, draw, options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(pixels);
  canvas.height = Math.round((pixels * height) / width);
  const ink = canvas.getContext("2d");
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 8;
  map.colorSpace = THREE.NoColorSpace;
  const part = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...options }));
  part.redraw = (...rest) => { ink.clearRect(0, 0, canvas.width, canvas.height); draw(ink, canvas.width, canvas.height, ...rest); map.needsUpdate = true; };
  part.redraw();
  return part;
}

/** Small flat papers that fly from one place. set(t): seconds after the burst. */
export function confetti({ count = 60, colors, speed = 5, spread = 1.4, seed = 5, size = 0.12 }) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const g = new THREE.Group();
  const bits = Array.from({ length: count }, (_, i) => {
    const part = new THREE.Mesh(i % 3 ? new THREE.PlaneGeometry(size, size * 1.7) : new THREE.CircleGeometry(size * 0.6, 20), flat(colors[i % colors.length], { side: THREE.DoubleSide }));
    const a = rnd() * Math.PI * 2;
    g.add(part);
    return { part, v: [Math.cos(a) * spread * (0.4 + rnd()), speed * (0.6 + rnd() * 0.7), Math.sin(a) * spread * (0.4 + rnd())], spin: [rnd() * 9, rnd() * 9, rnd() * 9], drag: 0.8 + rnd() * 0.7 };
  });
  g.set = (t) => {
    g.visible = t > 0 && t < 4.5;
    if (!g.visible) return;
    for (const { part, v, spin, drag } of bits) {
      const k = (1 - Math.exp(-drag * t)) / drag;
      part.position.set(v[0] * k * 1.6, v[1] * k - 1.5 * t * t * 0.55, v[2] * k * 1.6);
      part.rotation.set(spin[0] * t, spin[1] * t, spin[2] * t);
      part.scale.setScalar(Math.max(0, Math.min(1, (4.4 - t) * 1.4)));
    }
  };
  g.set(-1);
  return g;
}
