// Orbit. Every number comes from the brand drawing (orbit-ui-mobile, OrbitMascotGeometry.ts), in units of the planet
// radius, so the front view of this rig is the drawing. The face turns as a real ball turns. The ring has no outline: it
// puts a soft tone on the planet under it.
import * as THREE from "three";
import { clamp, mix } from "./motion.js";
import { DARK, INKS, pageAxes, paint, repaint } from "./paint.js";

const RING = { radius: 1.8, width: 0.225, thick: 0.075, opening: Math.asin(0.29), tilt: (18 * Math.PI) / 180 };
const MOON = { radius: 0.17, rest: 2.6 };
const EYE = { x: 0.35, top: 0.47, bottom: 0.13, radius: 0.11, middle: 0.3 };
const HAPPY = { half: 0.22, foot: 0.22, peak: 0.6, radius: 0.085, x: 0.36 };
const SIDE = 16;
const CAP = 10;
const RINGS = 7;

function ringGeometry() {
  const around = 220;
  const section = 28;
  const positions = [];
  const faces = [];
  for (let i = 0; i <= around; i += 1) {
    const a = (i / around) * Math.PI * 2;
    for (let j = 0; j <= section; j += 1) {
      const b = (j / section) * Math.PI * 2;
      const soft = (v) => Math.sign(v) * Math.abs(v) ** 0.72;
      const r = RING.radius + soft(Math.cos(b)) * (RING.width / 2);
      positions.push(Math.cos(a) * r, soft(Math.sin(b)) * (RING.thick / 2), Math.sin(a) * r);
      if (i === around || j === section) continue;
      const at = i * (section + 1) + j;
      faces.push(at, at + 1, at + section + 1, at + 1, at + section + 2, at + section + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

/** The tone that the ring leaves on the planet: the ring again, a little lower, and only where the planet is. */
function shadowMaterial(planet) {
  return new THREE.ShaderMaterial({
    uniforms: { planet, shade: { value: new THREE.Color() } },
    vertexShader: /* glsl */ `
      uniform vec4 planet;
      varying vec3 vSeen;
      ${pageAxes}
      void main() {
        vec4 seen = modelViewMatrix * vec4(position, 1.0);
        seen.xyz += pageAxes((viewMatrix * vec4(planet.xyz, 1.0)).xyz) * vec3(0.02, -0.13, -0.2) * planet.w;
        vSeen = seen.xyz;
        gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec4 planet; uniform vec3 shade;
      varying vec3 vSeen;
      void main() {
        vec3 centre = (viewMatrix * vec4(planet.xyz, 1.0)).xyz;
        float along = dot(centre, normalize(vSeen));
        if (dot(centre, centre) - along * along > planet.w * planet.w) discard;
        gl_FragColor = vec4(shade, 1.0);
      }`,
  });
}

/** One eye: a line with a round brush. A pill, a blink and a happy arc are the same mesh with another line. */
class Eye {
  constructor(side, material) {
    this.side = side;
    const rim = (SIDE + CAP) * 2;
    this.rim = rim;
    const faces = [];
    for (let r = 0; r < RINGS; r += 1) {
      for (let i = 0; i < rim; i += 1) {
        const a = r * rim + i;
        const b = r * rim + ((i + 1) % rim);
        faces.push(a, a + rim, b, b, a + rim, b + rim);
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array((RINGS + 1) * rim * 3);
    this.normals = new Float32Array(this.positions.length);
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute("normal", new THREE.BufferAttribute(this.normals, 3));
    this.geometry.setIndex(faces);
    this.mesh = new THREE.Mesh(this.geometry, material);
    this.mesh.frustumCulled = false;
  }

  /** line(s) gives the point of the line at s from 0 to 1, with y up. */
  draw(line, radius, squash = [1, 1], pivot = [0, 0]) {
    const { rim, positions, normals } = this;
    const half = SIDE + CAP;
    for (let i = 0; i < rim; i += 1) {
      const second = i >= half;
      const k = i % half;
      const s0 = k < SIDE ? k / (SIDE - 1) : 1;
      const s = second ? 1 - s0 : s0;
      const a = line(Math.max(0, s - 0.02));
      const b = line(Math.min(1, s + 0.02));
      let angle = Math.atan2(b[1] - a[1], b[0] - a[0]) + (second ? Math.PI : 0) - Math.PI / 2;
      if (k >= SIDE) angle += ((k - SIDE + 1) / (CAP + 1)) * Math.PI;
      const [cx, cy] = line(s);
      const [ox, oy] = [Math.cos(angle), Math.sin(angle)];
      for (let r = 0; r <= RINGS; r += 1) {
        const q = Math.sin((r / RINGS) * Math.PI * 0.5);
        const x = clamp(pivot[0] + (cx + ox * radius * q - pivot[0]) * squash[0], -0.97, 0.97);
        const y = clamp(pivot[1] + (cy + oy * radius * q - pivot[1]) * squash[1], -0.97, 0.97);
        const z = Math.sqrt(Math.max(0.02, 1 - x * x - y * y));
        const up = 1 + 0.022 * Math.sqrt(Math.max(0, 1 - q * q)) + (r === RINGS ? -0.012 : 0.002);
        const at = (r * rim + i) * 3;
        const l = Math.hypot(x, y, z);
        positions[at] = (x / l) * up;
        positions[at + 1] = (y / l) * up;
        positions[at + 2] = (z / l) * up;
        const bulge = 0.55 * q ** 3;
        const [nx, ny, nz] = [x / l + ox * bulge, y / l + oy * bulge, z / l];
        const m = Math.hypot(nx, ny, nz);
        normals[at] = nx / m;
        normals[at + 1] = ny / m;
        normals[at + 2] = nz / m;
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }
}

export class Orbit {
  constructor() {
    this.group = new THREE.Group();
    // The shade of the planet starts where the tone of the ring ends, so the two are one shape.
    this.bodyMaterial = paint(DARK.body, { edge: 0.04 });
    this.ringMaterial = paint(DARK.body, { edge: -0.75 });
    this.eyeMaterial = new THREE.MeshBasicMaterial({ color: DARK.eyes });
    const moonMaterial = paint(INKS.orange, { edge: -0.1 });
    this.body = new THREE.Group();
    this.head = new THREE.Group();
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), this.bodyMaterial);
    this.eyes = [new Eye(-1, this.eyeMaterial), new Eye(1, this.eyeMaterial)];
    this.head.add(planet, ...this.eyes.map((eye) => eye.mesh));
    this.body.add(this.head);
    this.ring = new THREE.Group();
    this.ring.rotation.order = "ZXY";
    const band = new THREE.Mesh(ringGeometry(), this.ringMaterial);
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(MOON.radius, 48, 32), moonMaterial);
    this.planet = { value: new THREE.Vector4() };
    this.shadow = new THREE.Mesh(ringGeometry(), shadowMaterial(this.planet));
    this.ring.add(band, this.shadow, this.moon);
    this.group.add(this.body, this.ring);
  }

  /**
   * look: [x, y] from -1 to 1, where the face points. glance: the same for the eyes alone, which lead the head.
   * blink: 0 open, 1 closed. happy: 0 to 1. wide: the eye height, 1 at rest. squash: 1 at rest, below 1 flat.
   * tilt: an extra ring tilt in radians. turn: ring turns. moon: the moon angle from its rest place.
   */
  pose({ at = [0, 0, 0], size = 1, look = [0, 0], glance = [0, 0], blink = 0, happy = 0, wide = 1, squash = 1, lean = 0, tilt = 0, turn = 0, moon = 0, world = DARK, roll = 0 } = {}) {
    this.group.position.set(...at);
    this.group.scale.setScalar(size);
    this.group.rotation.set(0, 0, roll);
    this.group.visible = true;
    repaint(this.bodyMaterial, world.body);
    repaint(this.ringMaterial, world.body);
    this.eyeMaterial.color.set(world.eyes);
    this.shadow.material.uniforms.shade.value.set(world.body[1]);
    this.planet.value.set(...at, size * Math.min(1, squash));
    this.body.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    this.body.rotation.z = lean;
    this.head.rotation.set(-look[1] * 0.62, look[0] * 0.78, 0, "YXZ");
    this.ring.rotation.set(RING.opening, 0, RING.tilt + tilt + turn * Math.PI * 2);
    const a = MOON.rest + moon;
    // The moon is a whole circle in the drawing: it stands a little in front of the ring, which never cuts it.
    this.moon.position.set(0, 0, 0.32).applyQuaternion(this.ring.quaternion.clone().invert());
    this.moon.position.add(new THREE.Vector3(Math.cos(a) * RING.radius, 0, Math.sin(a) * RING.radius));

    const [gx, gy] = [glance[0] * 0.2, glance[1] * 0.17];
    const shut = clamp(Math.max(blink, happy * 2));
    const arc = clamp(happy * 2 - 1);
    for (const eye of this.eyes) {
      if (arc > 0) {
        const x = eye.side * HAPPY.x + gx;
        const peak = mix(-0.02, HAPPY.peak - HAPPY.foot, arc);
        const foot = mix(EYE.middle, HAPPY.foot, arc) + gy;
        const line = (s) => [x + (s * 2 - 1) * HAPPY.half * mix(0.6, 1, arc), foot + 2 * s * (1 - s) * peak];
        eye.draw(line, mix(0.04, HAPPY.radius, arc));
      } else {
        const x = eye.side * EYE.x + gx;
        const middle = EYE.middle + gy;
        const half = ((EYE.top - EYE.bottom) / 2) * wide;
        const line = (s) => [x, middle + half * (1 - 2 * s)];
        eye.draw(line, EYE.radius, [1 + shut * 0.16, 1 - shut * 0.9], [x, middle]);
      }
    }
  }
}
