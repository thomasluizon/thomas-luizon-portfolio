// Motion as pure functions of time. Nothing keeps a state, so any frame draws alone and in any order.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
export const span = (t, from, to) => clamp((t - from) / (to - from));

export const ease = {
  linear: (x) => x,
  in: (x) => x * x * x,
  out: (x) => 1 - (1 - x) ** 3,
  outHard: (x) => 1 - (1 - x) ** 5,
  inHard: (x) => x ** 5,
  inOut: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
  soft: (x) => x * x * (3 - 2 * x),
  /** Goes back before it goes: the anticipation of a jump. */
  wind: (x) => x * x * ((1.9 + 1) * x - 1.9),
  /** Passes the target and comes back. */
  over: (x) => 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2,
};

/** A damped spring from 0 to 1, t seconds after its start. */
export function spring(t, { hertz = 2.4, damping = 0.45 } = {}) {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * hertz;
  const d = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * t) * (Math.cos(d * t) + ((damping * w) / d) * Math.sin(d * t));
}

/** A wobble that starts at `t = 0` with an amplitude of 1 and dies. */
export const ring = (t, hertz = 5, decay = 6) => (t <= 0 ? 0 : Math.exp(-decay * t) * Math.sin(2 * Math.PI * hertz * t));

/** keys: [[time, value, ease]]. The ease belongs to the part that ends at its key. A value is a number or an array. */
export function track(keys) {
  const blend = Array.isArray(keys[0][1]) ? mix3 : mix;
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i += 1) {
      if (t > keys[i][0]) continue;
      const [from, a] = keys[i - 1];
      const [to, b, curve = ease.soft] = keys[i];
      return blend(a, b, curve((t - from) / (to - from)));
    }
    return keys.at(-1)[1];
  };
}

/** Repeatable random numbers. */
export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Slow drift for a held camera: no real camera stands perfectly still. */
export const drift = (t, seed = 0) => Math.sin(t * 0.71 + seed) * 0.55 + Math.sin(t * 1.37 + seed * 2.1) * 0.3 + Math.sin(t * 2.3 + seed * 3.7) * 0.15;
