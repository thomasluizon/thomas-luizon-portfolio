// Motion as pure functions of time. Nothing keeps a state, so any frame draws alone and in any order.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, k) => a + (b - a) * k;
export const span = (t, from, to) => clamp((t - from) / (to - from));

export const ease = {
  in: (x) => x * x * x,
  out: (x) => 1 - (1 - x) ** 3,
  outHard: (x) => 1 - (1 - x) ** 5,
  inOut: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
  soft: (x) => x * x * (3 - 2 * x),
  /** Goes back before it goes: the anticipation of a jump. */
  wind: (x) => x * x * ((1.9 + 1) * x - 1.9),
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
