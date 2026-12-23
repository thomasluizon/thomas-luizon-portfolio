// The one look of a film: a drawing. Every solid has a plain colour and one darker tone on the side away from the light,
// with a clean edge between them. The light belongs to the page, so it never moves with the camera, and a drawing has the same
// shade in each corner of the frame.
import * as THREE from "three";

/** The axes of a drawing on the page: right, up, and the way to the eye. `centre` is its middle in view space. */
export const pageAxes = /* glsl */ `
  mat3 pageAxes(vec3 centre) {
    vec3 near = normalize(-centre);
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), near));
    return mat3(right, cross(near, right), near);
  }`;
const vertexShader = /* glsl */ `
  varying vec3 vSide;
  ${pageAxes}
  void main() {
    vSide = (normalMatrix * normal) * pageAxes(modelViewMatrix[3].xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const fragmentShader = /* glsl */ `
  uniform vec3 tone; uniform vec3 shade; uniform float edge; uniform float opacity;
  varying vec3 vSide;
  void main() {
    vec3 side = normalize(vSide) * (gl_FrontFacing ? 1.0 : -1.0);
    float lit = dot(side, normalize(vec3(-0.46, 0.62, 0.64)));
    gl_FragColor = vec4(mix(shade, tone, smoothstep(edge - 0.02, edge + 0.02, lit)), opacity);
  }`;

/** colours: [tone, shade]. edge: where the darker tone starts, from -1 to 1. */
export function paint([tone, shade], { edge = 0.16, opacity = 1, ...options } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { tone: { value: new THREE.Color(tone) }, shade: { value: new THREE.Color(shade) }, edge: { value: edge }, opacity: { value: opacity } },
    vertexShader, fragmentShader, transparent: opacity < 1, ...options,
  });
}

/**
 * Turns a drawing so that it shows its front wherever it stands in the frame. The turn of the camera itself stays visible.
 * view: { from, to } of the camera.
 */
const axis = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Quaternion()];
export function showFront(group, { from, to }) {
  const [straight, seen, turn] = axis;
  straight.set(from[0] - to[0], from[1] - to[1], from[2] - to[2]).normalize();
  seen.set(...from).sub(group.position).normalize();
  group.quaternion.premultiply(turn.setFromUnitVectors(straight, seen));
}

export function repaint(material, [tone, shade]) {
  material.uniforms.tone.value.set(tone);
  material.uniforms.shade.value.set(shade);
}

/** The colours of the film, each one with its shade. */
export const INKS = {
  white: ["#F1F2F6", "#C7C9D3"], cream: ["#F4F4F6", "#C9C9CC"], grey: ["#B4B5BC", "#8F8F93"], ink: ["#34343B", "#1A1A1D"],
  orange: ["#ED773E", "#C4530F"], yellow: ["#F7BE45", "#DB952B"], blue: ["#5C8DF0", "#3C66C6"], sky: ["#B5DAF8", "#85B9E8"],
  water: ["#6FB1F2", "#4A8FD8"], green: ["#5CBB80", "#378D5C"], purple: ["#9076E4", "#6C51C2"], clay: ["#E59466", "#C26E40"], soil: ["#5A4238", "#43302A"],
};
/** The two worlds: the page, the words, the accent word and Orbit in each one. */
export const DARK = { paper: "#09090B", words: "#F4F4F6", accent: "#ED773E", body: ["#F4F4F6", "#CFCFD4"], eyes: "#09090B", shadow: 0.5 };
export const LIGHT = { paper: "#FAFAFA", words: "#1A1A1D", accent: "#C4530F", body: ["#2B2B31", "#131316"], eyes: "#FAFAFA", shadow: 0.2 };

/** A soft shadow of a rounded box, or of an ellipse with `round`. It lies on the page behind a thing, or under it on the ground. */
export function softShadow({ width, height, radius = 0, blur = 0.5, round = false }) {
  const reach = blur * 2.2;
  const material = new THREE.ShaderMaterial({
    uniforms: { box: { value: new THREE.Vector2(width / 2, height / 2) }, radius: { value: radius }, blur: { value: blur }, opacity: { value: 0.2 } },
    vertexShader: "varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: round
      ? "varying vec2 vAt; uniform vec2 box; uniform float blur; uniform float opacity; void main() { float r = length(vAt / (box + blur * 2.2)); gl_FragColor = vec4(vec3(0.0), opacity * pow(max(0.0, 1.0 - r), 1.6)); }"
      : `varying vec2 vAt; uniform vec2 box; uniform float radius; uniform float blur; uniform float opacity;
         void main() { vec2 q = abs(vAt) - box + radius; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius; gl_FragColor = vec4(vec3(0.0), opacity * smoothstep(blur * 2.0, -blur * 1.2, d)); }`,
    transparent: true, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width + reach * 2, height + reach * 2), material);
  mesh.renderOrder = -1;
  return mesh;
}
