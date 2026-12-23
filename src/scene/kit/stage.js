// One WebGL renderer draws every scene of a page. Each scene copies its frame to its own 2D canvas, so a page holds many
// scenes with one context. A scene is a pure function of time, so the film renderer and the page draw the same frame.
import * as THREE from "three";

THREE.ColorManagement.enabled = false;

const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
gl.outputColorSpace = THREE.LinearSRGBColorSpace;
gl.setPixelRatio(1);
gl.setClearColor(0x000000, 0);
gl.setScissorTest(true);
let room = [0, 0];

// On some phones, Firefox for Android copies the frame of another scene when the 2D canvas lives in the graphics memory.
// https://bugzilla.mozilla.org/show_bug.cgi?id=2103000
const INK = { willReadFrequently: /Android.*Firefox\//.test(navigator.userAgent) };

export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const views = new Set();
const seen = new IntersectionObserver((list) => list.forEach((e) => { e.target.view.near = e.isIntersecting; }), { rootMargin: "120px" });

/**
 * canvas: the 2D canvas of the scene. build(scene): makes the solids and returns pose(t, view), which sets every solid for the
 * time t. camera: { fov, from, to }. still: the time that the page shows when the person asks for less motion.
 */
export class View {
  constructor(canvas, { camera, build, still = 1, density = 2 }) {
    this.canvas = canvas;
    this.ink = canvas.getContext("2d", INK);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(camera.fov, 1, 0.1, 200);
    this.lens = { ...camera };
    this.density = density;
    this.still = still;
    this.start = performance.now();
    this.pointer = [0, 0];
    this.build = build;
    canvas.view = this;
    views.add(this);
    seen.observe(canvas);
  }

  restart() { this.start = performance.now(); this.drawn = false; }

  /** Takes the scene off the page. `keep` holds the geometries that other scenes share. */
  drop(keep = new Set()) {
    views.delete(this);
    seen.unobserve(this.canvas);
    this.scene.traverse((part) => { if (part.geometry && !keep.has(part.geometry)) { part.geometry.dispose(); part.material.dispose?.(); } });
  }

  draw(t) {
    this.pose ??= this.build(this.scene, this);
    const { canvas, camera, lens } = this;
    const ratio = Math.min(devicePixelRatio || 1, this.density);
    const width = Math.max(2, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(2, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    if (width > room[0] || height > room[1]) {
      room = [Math.max(width, room[0]), Math.max(height, room[1])];
      gl.setSize(room[0], room[1], false);
    }
    this.aspect = width / height;
    this.pose(t, this);
    camera.aspect = this.aspect;
    // A tall frame keeps the width of the subject: the lens opens until `wide` fits.
    const fit = lens.wide ? Math.max(1, lens.wide / this.aspect) : 1;
    camera.fov = (2 * Math.atan(Math.tan((lens.fov * Math.PI) / 360) * fit) * 180) / Math.PI;
    camera.position.set(...lens.from);
    camera.lookAt(...lens.to);
    camera.updateProjectionMatrix();
    gl.setViewport(0, 0, width, height);
    gl.setScissor(0, 0, width, height);
    gl.clear();
    gl.render(this.scene, camera);
    this.ink.clearRect(0, 0, width, height);
    this.ink.drawImage(gl.domElement, 0, room[1] - height, width, height, 0, 0, width, height);
  }
}

export const time = { fixed: null };
function loop(now) {
  let built = false;
  for (const view of views) {
    if (!view.near && time.fixed === null) continue;
    // The first picture of a scene makes its solids, which is slow. One scene for each picture of the page keeps a scroll smooth.
    if (!view.pose && time.fixed === null) { if (built) continue; built = true; }
    if (time.fixed !== null) view.draw(time.fixed);
    else if (!calm) view.draw((now - view.start) / 1000);
    else if (!view.drawn || view.canvas.width !== Math.round(view.canvas.clientWidth * Math.min(devicePixelRatio, view.density))) { view.draw(view.still); view.drawn = true; }
  }
  requestAnimationFrame(loop);
}
export const run = () => requestAnimationFrame(loop);
/** The film renderer calls this for one exact frame. */
export const drawAt = (t) => { time.fixed = t; views.forEach((v) => v.draw(t)); };
