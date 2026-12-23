// Solid shapes from distance functions: each part is a formula, and a soft union joins parts as clay does.
import * as THREE from "three";

const len = Math.hypot;
export const sphere = (r, [cx, cy, cz] = [0, 0, 0]) => (x, y, z) => len(x - cx, y - cy, z - cz) - r;
export const ellipsoid = ([a, b, c], [cx, cy, cz] = [0, 0, 0]) => (x, y, z) => {
  const [px, py, pz] = [x - cx, y - cy, z - cz];
  const k0 = len(px / a, py / b, pz / c);
  const k1 = len(px / (a * a), py / (b * b), pz / (c * c));
  return k1 === 0 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
};
export const box = ([a, b, c], r = 0, [cx, cy, cz] = [0, 0, 0]) => (x, y, z) => {
  const qx = Math.abs(x - cx) - a + r;
  const qy = Math.abs(y - cy) - b + r;
  const qz = Math.abs(z - cz) - c + r;
  return len(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};
export const capsule = (a, b, r, r2 = r) => {
  const d = b.map((v, i) => v - a[i]);
  const dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  return (x, y, z) => {
    const h = Math.min(1, Math.max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / dd));
    return len(x - a[0] - d[0] * h, y - a[1] - d[1] * h, z - a[2] - d[2] * h) - (r + (r2 - r) * h);
  };
};
export const plane = ([nx, ny, nz], offset) => {
  const l = len(nx, ny, nz);
  return (x, y, z) => (x * nx + y * ny + z * nz) / l - offset;
};
export const union = (...parts) => (x, y, z) => Math.min(...parts.map((f) => f(x, y, z)));
export const smooth = (k, ...parts) => (x, y, z) => {
  let d = parts[0](x, y, z);
  for (let i = 1; i < parts.length; i += 1) {
    const e = parts[i](x, y, z);
    const h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - h * h * k * 0.25;
  }
  return d;
};
export const cut = (k, solid, tool) => (x, y, z) => {
  const a = solid(x, y, z);
  const b = -tool(x, y, z);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};
export const both = (k, a, b) => cut(k, a, (x, y, z) => -b(x, y, z));
export const move = (f, [dx, dy, dz]) => (x, y, z) => f(x - dx, y - dy, z - dz);
export const turn = (f, axis, angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  if (axis === "x") return (x, y, z) => f(x, c * y + s * z, -s * y + c * z);
  if (axis === "y") return (x, y, z) => f(c * x - s * z, y, s * x + c * z);
  return (x, y, z) => f(c * x + s * y, -s * x + c * y, z);
};
export const shell = (f, thickness) => (x, y, z) => Math.abs(f(x, y, z)) - thickness;

/** Surface nets: one vertex in each cell that the surface crosses, then two steps onto the real surface. */
export function mesh(f, { min, max, cell = 0.02 }) {
  const size = max.map((v, i) => Math.ceil((v - min[i]) / cell) + 1);
  const [nx, ny, nz] = size;
  const field = new Float32Array(nx * ny * nz);
  for (let k = 0, at = 0; k < nz; k += 1) {
    for (let j = 0; j < ny; j += 1) {
      for (let i = 0; i < nx; i += 1, at += 1) field[at] = f(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);
    }
  }
  const index = new Int32Array(field.length).fill(-1);
  const positions = [];
  const strideY = nx;
  const strideZ = nx * ny;
  const corners = [0, 1, strideY, strideY + 1, strideZ, strideZ + 1, strideZ + strideY, strideZ + strideY + 1];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k += 1) {
    for (let j = 0; j < ny - 1; j += 1) {
      for (let i = 0; i < nx - 1; i += 1) {
        const at = i + j * strideY + k * strideZ;
        const inside = corners.map((c) => field[at + c] < 0);
        if (inside.every(Boolean) || !inside.some(Boolean)) continue;
        let [sx, sy, sz, n] = [0, 0, 0, 0];
        for (const [a, b] of edges) {
          if (inside[a] === inside[b]) continue;
          const va = field[at + corners[a]];
          const vb = field[at + corners[b]];
          const h = va / (va - vb);
          sx += (a & 1) + ((b & 1) - (a & 1)) * h;
          sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * h;
          sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * h;
          n += 1;
        }
        index[at] = positions.length / 3;
        positions.push(min[0] + (i + sx / n) * cell, min[1] + (j + sy / n) * cell, min[2] + (k + sz / n) * cell);
      }
    }
  }
  const faces = [];
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) faces.push(a, c, b, b, c, d);
    else faces.push(a, b, c, b, d, c);
  };
  for (let k = 1; k < nz - 1; k += 1) {
    for (let j = 1; j < ny - 1; j += 1) {
      for (let i = 1; i < nx - 1; i += 1) {
        const at = i + j * strideY + k * strideZ;
        const here = field[at] < 0;
        if (here !== field[at + 1] < 0) quad(index[at - strideY - strideZ], index[at - strideZ], index[at - strideY], index[at], !here);
        if (here !== field[at + strideY] < 0) quad(index[at - strideZ - 1], index[at - 1], index[at - strideZ], index[at], !here);
        if (here !== field[at + strideZ] < 0) quad(index[at - 1 - strideY], index[at - strideY], index[at - 1], index[at], !here);
      }
    }
  }
  const e = cell * 0.35;
  const normals = new Float32Array(positions.length);
  for (let v = 0; v < positions.length; v += 3) {
    let [x, y, z] = [positions[v], positions[v + 1], positions[v + 2]];
    let g = [0, 1, 0];
    for (let step = 0; step < 3; step += 1) {
      g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)].map((d) => d / (2 * e));
      if (step === 2) break;
      const slope = Math.max(0.3, len(...g));
      const d = Math.max(-cell * 0.6, Math.min(cell * 0.6, f(x, y, z) / slope)) / slope;
      x -= g[0] * d;
      y -= g[1] * d;
      z -= g[2] * d;
    }
    const l = len(...g) || 1;
    positions[v] = x;
    positions[v + 1] = y;
    positions[v + 2] = z;
    for (let i = 0; i < 3; i += 1) normals[v + i] = g[i] / l;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setIndex(faces);
  return geometry;
}
