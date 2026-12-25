// The scenes, one for each section. Each one shows what the words beside it say.
import { run } from "./kit/stage.js";
import { confetti } from "./kit/solids.js";
import { arc, at as place, braces, bubble, calm, clamp, cloud, css, cube, DARK, database, ease, envelope, group, idle, INKS, LIGHT, mix, paint, pause, pennant, phone, piece, plate, ring, rocket, settle, softShadow, span, sphereOf, spring, Stage, stages, star, terminal, THREE, tick, tour } from "./cast.js";
import { letter, openLayer, stack, talk } from "../scripts/signals";

export { pause };
const $ = (query) => document.querySelector(query);
const TAU = Math.PI * 2;

// ================================================================ the hero: the tools of the work turn round the portrait
const R = 1.55;
new Stage("c-hero", {
  still: 3, unit: (w, h) => Math.min((h - 44) / 6.1, w / 8.1), // The menu stands on the first 44 pixels.
  act(stage) {
    const photo = $(".me");
    // The tools come from behind the photo. The photo is an element under the canvas. This disc draws nothing, and it hides each thing that passes behind the photo.
    const disc = stage.add(new THREE.Mesh(new THREE.CircleGeometry(R + 0.09, 96), new THREE.MeshBasicMaterial({ colorWrite: false })));
    disc.renderOrder = -5;
    const band = new THREE.Mesh(new THREE.TorusGeometry(R * 1.8, 0.17, 20, 220), paint(DARK.body, { edge: -0.75 }));
    band.rotation.x = Math.PI / 2;
    band.scale.z = 0.36;
    const moon = sphereOf(0.27, INKS.orange, { edge: -0.1 });
    const halo = stage.add(group(band, moon));
    halo.rotation.order = "ZXY";
    const tools = [terminal(), database(), cloud(), phone(), bubble(), braces()].map((g) => stage.thing(g));
    const SIZE = [0.72, 0.72, 0.86, 0.66, 0.78, 0.74];
    let poked = -9;
    stage.canvas.onclick = () => { if (stage.t - poked > 1.6) poked = stage.t; };
    return (t) => {
      const middle = -22 / stage.unit;
      const bob = 0.05 * Math.sin(t * 1.5);
      const p = t - poked;
      const away = p < 2 ? ease.outHard(span(p, 0, 0.45)) * (1 - ease.inOut(span(p, 0.6, 1.6))) : 0;
      const lean = stage.mind * clamp(stage.hand[0] / 6, -1, 1);
      css(photo, "translate", `0 ${(-bob * stage.unit).toFixed(2)}px`);
      css(photo, "scale", (1 + 0.05 * (p < 1.2 ? ring(p, 2.4, 4) : 0)).toFixed(4));
      disc.position.y = middle + bob;
      halo.position.set(0, middle + bob, 0);
      const come = spring(t - 0.1, { hertz: 1.3, damping: 0.55 });
      halo.scale.setScalar(Math.max(0.001, come));
      halo.rotation.set(0.42 + 0.05 * Math.sin(t * 0.9), 0, 0.31 + 0.05 * Math.sin(t * 1.2) - lean * 0.12 + (1 - come) * 1.6 + (p < 1.6 ? TAU * ease.inOut(span(p, 0, 1.4)) : 0));
      const a = 2.6 - t * 0.55;
      moon.position.set(Math.cos(a) * R * 1.8, 0.04, Math.sin(a) * R * 1.8);
      tools.forEach((g, i) => {
        const k = spring(t - 0.3 - i * 0.12, { hertz: 1.5, damping: 0.62 });
        const angle = Math.PI / 2 - TAU * (t / 17 - i / 6) - (1 - k) * 1.4;
        const depth = Math.sin(angle);
        const wide = k * (1 + away * 0.42);
        const x = Math.cos(angle) * 3.25 * wide;
        const spin = p < 2 ? TAU * ease.inOut(span(p, i * 0.05, 1.5 + i * 0.05)) : 0;
        stage.put(g, {
          at: stage.shy([x, middle + bob * 0.5 - (depth * 1.98 - Math.cos(angle) * 0.62) * k * (1 + away * 0.1), depth * 2.6 - 5 * (1 - Math.min(1, k))], 1.2, 0.5),
          scale: Math.max(0, k) * SIZE[i] * mix(0.8, 1.12, (depth + 1) / 2), pitch: 0.16, yaw: -0.42 * Math.cos(angle) + spin, roll: 0.1 * Math.sin(t * 1.3 + i * 1.7),
        });
      });
      tools[0].blinks(t);
      tools[4].sign.scale.setScalar(1 + 0.14 * Math.sin(t * 3.1));
      tools[4].sign.rotation.z = 0.2 * Math.sin(t * 1.6);
    };
  },
});

// ================================================================ the four facts
new Stage("c-proof", {
  world: LIGHT, still: 2.4, unit: (w) => clamp(w / 13, 44, 84),
  act(stage) {
    const pins = [...document.querySelectorAll(".proof .pin")];
    const shadows = [1.1, 1.8, 2.6, 1.9].map((w) => stage.ground(w));
    const ship = stage.thing(rocket());
    const sky = stage.thing(cloud(INKS.sky));
    const spark = stage.thing(star(0.42, INKS.orange, 0.18));
    const small = stage.thing(star(0.2, INKS.yellow, 0.12));
    const cubes = [cube("TS", INKS.blue), cube(".NET", INKS.purple)].map((g) => stage.thing(g));
    const o = stage.orbit();
    return (t) => {
      const [a, b, c, d] = pins.map((p) => stage.spot(p, 0, 0));
      // The rocket goes down, up, stays in the air and lands.
      const s = t % 5.4;
      const up = 0.95 * (ease.inOut(span(s, 1, 1.9)) - ease.inOut(span(s, 3.7, 4.4)));
      const crouch = 0.16 * ease.out(span(s, 0.6, 0.98)) * (1 - ease.out(span(s, 0.98, 1.15)));
      stage.put(ship, { at: [a[0] + (up > 0.8 ? 0.02 * Math.sin(t * 40) : 0), a[1] + up + 0.05 * Math.sin(t * 5) * Math.min(1, up * 2)], seat: true, squash: (1 - crouch) * settle(s - 4.4, 0.16), roll: 0.09 * Math.sin(t * 2.4) * Math.min(1, up * 2), yaw: 0.3 * Math.sin(t * 0.8) });
      ship.flame.visible = up > 0.01 || crouch > 0.05;
      ship.flame.scale.set(1, (0.4 + Math.min(1, up * 2.4)) * (1 + 0.18 * Math.sin(t * 34)), 1);
      shadows[0].lay(a[0], a[1], up);
      // The sparks turn round the cloud.
      const float = 0.42 + 0.07 * Math.sin(t * 1.6);
      stage.put(sky, { at: [b[0], b[1] + float], seat: true, scale: 1.12, roll: 0.03 * Math.sin(t * 1.1) });
      for (const [g, speed, shift, wide] of [[spark, 1.25, 0, 1.36], [small, 1.25, 2.6, 1.24]]) { const q = t * speed + shift; stage.put(g, { at: [b[0] + Math.cos(q) * wide, b[1] + float + 0.52 - Math.sin(q) * 0.42 + Math.cos(q) * 0.2, Math.sin(q) * 1.3], scale: mix(0.8, 1.15, (Math.sin(q) + 1) / 2), roll: t * 0.9, pitch: 0 }); }
      shadows[1].lay(b[0], b[1], 0.5);
      // The two cubes jump one after the other.
      cubes.forEach((g, i) => {
        const e = (t + i * 1.3) % 2.6;
        const k = span(e, 0.3, 0.8);
        const push = 0.06 * ring((t + (1 - i) * 1.3) % 2.6 - 0.8, 3, 6);
        stage.put(g, { at: [c[0] + (i ? 0.61 : -0.61), c[1] + 2.4 * k * (1 - k)], seat: true, scale: 1, squash: k > 0 && k < 1 ? 1.06 : e < 0.3 ? 1 - 0.14 * ease.out(e / 0.3) : settle(e - 0.8, 0.2), yaw: i ? -0.3 : 0.3, roll: push * (i ? -1 : 1), pitch: 0.18 });
      });
      shadows[2].lay(c[0], c[1], 0.1);
      const f = t % 4.6;
      const k = span(f, 2.6, 3.1);
      stage.act(o, { at: [d[0], d[1] + 2.2 * k * (1 - k)], size: 0.74, squash: f < 2.6 ? 1 - 0.18 * ease.out(span(f, 2.38, 2.6)) : f < 3.1 ? 1.06 : settle(f - 3.1, 0.22), glance: f < 1.1 ? [-0.7, 0] : f < 2.3 ? [-0.2, 0.3] : [0, 0], happy: ease.inOut(span(f, 2.5, 2.65)) * (1 - ease.inOut(span(f, 4, 4.2))), blink: idle(t, 3.1), turn: ease.inOut(span(f, 2.6, 3.4)) });
      shadows[3].lay(d[0], d[1], 4 * 0.55 * k * (1 - k));
    };
  },
});

// ================================================================ the full path: one ball goes from the data to the phone
new Stage("c-path", {
  still: 3.3, unit: (w, h) => Math.min(h / 4.3, w / 12.6),
  act(stage) {
    const line = [[database(), 1], [braces(), 1], [terminal(), 1], [cloud(), 1.12], [phone(), 0.98]].map(([g, size]) => ({ g: stage.thing(g), size, tall: 0 }));
    line[0].tall = 1.44; line[1].tall = 1.76; line[2].tall = 1.42; line[3].tall = 1.28; line[4].tall = 1.92;
    const runner = stage.thing(sphereOf(0.27, INKS.orange));
    const done = stage.thing(tick());
    const party = stage.add(confetti({ count: 34, colors: ["#ED773E", "#F7BE45", "#5C8DF0", "#9076E4", "#F4F4F6"], speed: 3.4, spread: 1.6, size: 0.1 }));
    const [quiet, lit] = ["#3A3A41", "#ED773E"].map((color) => new THREE.MeshBasicMaterial({ color }));
    const bead = new THREE.CircleGeometry(0.052, 20);
    const DOTS = 9;
    const beads = Array.from({ length: line.length * DOTS }, () => stage.add(new THREE.Mesh(bead, quiet)));
    const HIGH = 1.05;
    return (t) => {
      const L = 8.4;
      const s = calm ? 5.9 : t % L;
      const gap = Math.min(stage.w / 5.3, 3.5);
      const floor = -stage.h / 2 + 0.34;
      const tops = line.map(({ size, tall }, i) => [(i - 2) * gap, floor + tall * size, 0]);
      const stops = [{ t: 0, at: [-stage.w / 2 - 0.8, floor + 0.6, 0] }, ...tops.map((top, i) => ({ t: 1.2 + i * 0.92, at: top }))];
      const last = stops.at(-1).t;
      const run = tour(s, stops, { air: 0.62, high: HIGH });
      const inside = ease.in(span(s, last + 0.18, last + 0.42));
      stage.put(runner, { at: [run.at[0], run.at[1] - inside * 0.7], seat: true, scale: 1 - inside, squash: run.squash, pitch: 0 });
      line.forEach(({ g, size }, i) => {
        const d = s - stops[i + 1].t;
        const hello = spring(t - 0.05 - i * 0.09, { hertz: 1.9, damping: 0.55 });
        stage.put(g, { at: [tops[i][0], floor], seat: true, scale: size * hello, squash: settle(d, 0.16), pitch: 0.14, yaw: [0, 0.18, 0.24, -0.1, -0.26][i] + 0.06 * Math.sin(t * 0.9 + i), roll: d > 0 ? 0.05 * ring(d, 2.4, 4) : 0 });
      });
      line[2].g.blinks(t);
      const glow = span(s, last + 0.4, last + 0.7);
      line[4].g.rows.forEach((row, i) => row.scale.setScalar(1 + 0.16 * Math.sin(Math.PI * span(glow, i * 0.2, i * 0.2 + 0.6))));
      const pop = spring(s - last - 0.42, { hertz: 2.2, damping: 0.42 }) * (1 - ease.in(span(s, L - 0.7, L - 0.35)));
      stage.put(done, { at: [tops[4][0], tops[4][1] + 0.62 + 0.05 * Math.sin(t * 2.2), 0.4], scale: pop * 1.15, pitch: 0, roll: 0.14 * ring(s - last - 0.42, 2, 3) });
      party.position.set(tops[4][0], tops[4][1] + 0.3, 0.3);
      party.set(s - last - 0.42);
      const fade = 1 - ease.in(span(s, L - 0.7, L - 0.2));
      beads.forEach((m, n) => {
        const hop = Math.floor(n / DOTS);
        const k = (n % DOTS + 1) / (DOTS + 1);
        const p = arc(stops[hop].at, stops[hop + 1].at, HIGH, k);
        m.position.set(p[0], p[1] + 0.27, -0.6);
        const passed = s > stops[hop + 1].t - 0.62 * (1 - k);
        m.material = passed ? lit : quiet;
        m.scale.setScalar(passed ? Math.max(0.001, fade) * 1.25 : 1);
      });
    };
  },
});

// ================================================================ the stack: four layers, and the chosen one comes out with its tools
new Stage("c-stack", {
  world: LIGHT, still: 1.6, unit: (w, h) => Math.min(h / 6.6, w / 6),
  act(stage) {
    const pile = stage.add(group());
    pile.rotation.set(0.6, Math.PI / 4, 0);
    const SIDE = 2.9;
    const tools = [
      [[phone(INKS.sky), 0.62, 0.62, -0.3], [terminal(), 0.74, -0.52, 0.18]],
      [[braces(INKS.yellow), 0.9, 0, 0]],
      [[database(INKS.sky), 0.68, -0.52, -0.1], [database(INKS.yellow), 0.5, 0.62, 0.34]],
      [[cloud(INKS.white), 1, -0.2, 0], [star(0.34, INKS.yellow, 0.16), 1, 0.92, 0.2]],
    ];
    const layers = [INKS.orange, INKS.purple, INKS.blue, INKS.green].map((inks, i) => {
      const slab = plate(SIDE, SIDE, 0.52, 0.4, inks, 0.07);
      slab.rotation.x = -Math.PI / 2;
      const things = tools[i].map(([g, size, x, z]) => {
        // The tools look at the person: they turn back against the turn of the pile. x goes to the right of the screen.
        g.rotation.y = -Math.PI / 4;
        // Under another layer they stand on the part that comes out.
        g.position.set((x - z) * Math.SQRT1_2, 0, (x + z) * Math.SQRT1_2 + (i ? 0.72 : 0));
        g.size = size;
        return g;
      });
      const layer = group(slab, things);
      layer.things = things;
      pile.add(layer);
      return layer;
    });
    const shadow = stage.add(softShadow({ width: 3.4, height: 0.9, blur: 0.6 }));
    shadow.material.uniforms.opacity.value = 0.3;
    let changed = 0;
    let from = [1, 0, 0, 0];
    let now = [1, 0, 0, 0];
    const SETTLED = 3;
    talk.addEventListener("layer", () => {
      from = now;
      // A paused scene has no time for the change, so the layer is open at once. Calm mode draws only when a scene asks for it.
      changed = (stage.t ?? 0) - (stage.hold === undefined ? 0 : SETTLED);
      stage.view.drawn = false;
    });
    return (t) => {
      const d = t - changed;
      if (!stack.held && !calm && stage.hold === undefined && d > SETTLED) openLayer((stack.open + 1) % 4);
      const k = calm ? 1 : spring(t - changed, { hertz: 1.7, damping: 0.62 });
      now = from.map((v, i) => mix(v, i === stack.open ? 1 : 0, k));
      const enter = calm ? 1 : spring(t, { hertz: 1.4, damping: 0.6 });
      let y = 0;
      const heights = [];
      for (let i = 3; i >= 0; i -= 1) { heights[i] = y; y += 0.5 + (i ? now[i] * 1.5 : 0); }
      const low = 1.35;
      layers.forEach((layer, i) => {
        layer.position.set(0, heights[i] - low + (1 - enter) * (3 - i + 1) * 1.1, now[i] * (i ? 1.5 : 0.95));
        layer.things.forEach((g, n) => {
          const grow = clamp(now[i], 0, 1.2) ** 2;
          g.visible = grow > 0.02;
          g.scale.setScalar(Math.max(0.001, g.size * grow));
          const hop = i === stack.open && !calm ? Math.max(0, Math.sin(Math.PI * span(d, 0.25 + n * 0.12, 0.65 + n * 0.12))) * 0.35 : 0;
          g.position.y = 0.2 + g.foot * g.size * grow + hop + (g.foot < 0.5 ? 0.12 + 0.05 * Math.sin(t * 2 + n) : 0);
        });
      });
      tools[0][1][0].blinks(t);
      pile.rotation.y = Math.PI / 4 + 0.05 * Math.sin(t * 0.6) + stage.mind * 0.05 * clamp(stage.hand[0] / 3, -1, 1);
      shadow.position.set(0.2, -low - 0.95, -5);
    };
  },
});

// ================================================================ the four rules
const rule = (h) => h / 3.3;
// The star touches each line of a task. The task gets short and clear, and it is done.
new Stage("c-rule-0", {
  still: 3.4, unit: (_w, h) => rule(h),
  act(stage) {
    const sheet = stage.add(group(plate(2.1, 2.3, 0.22, 0.14, INKS.cream, 0.04)));
    const lines = [0.62, 0.12, -0.38].map((y, i) => { const long = place(plate(1.66, 0.17, 0.08, 0.07, INKS.grey, 0.01), 0, y, 0.12); const short = place(plate(1.05, 0.17, 0.08, 0.07, INKS.orange, 0.01), -0.3, y, 0.14); sheet.add(long, short); return { long, short, y, off: [0.16, -0.22, 0.13][i] }; });
    const spark = stage.add(star(0.5, INKS.yellow, 0.2));
    const done = stage.add(tick());
    return (t) => {
      const s = t % 5.6;
      const back = ease.inOut(span(s, 4.9, 5.4));
      sheet.rotation.set(0.05, 0.16 * Math.sin(t * 0.8), -0.04 + 0.02 * Math.sin(t));
      sheet.position.y = 0.04 * Math.sin(t * 1.4);
      lines.forEach(({ long, short, off }, i) => {
        const k = spring(s - 1.05 - i * 0.55, { hertz: 2.4, damping: 0.45 }) * (1 - back);
        long.rotation.z = off * (1 - k); long.scale.x = Math.max(0.001, 1 - k); long.position.x = -0.83 * clamp(k, 0, 1); long.visible = k < 0.96;
        short.scale.set(Math.max(0.001, k), 1, 1); short.position.x = -0.83 + 0.525 * k; short.visible = k > 0.03;
      });
      const y = s < 1.05 ? mix(0.95, 0.62, ease.inOut(span(s, 0.5, 1.05))) : mix(0.62, -0.38, span(s, 1.05, 2.15));
      const out = ease.inOut(span(s, 2.4, 3)) - ease.inOut(span(s, 4.9, 5.5));
      const tap = [0, 1, 2].reduce((sum, i) => sum + Math.exp(-(((s - 1.05 - i * 0.55) / 0.12) ** 2)), 0);
      stage.put(spark, { at: [mix(-1.72, -2, out) + tap * 0.36, mix(y, 0.35, out) + 0.05 * Math.sin(t * 2.4), 0.5], scale: 1 + tap * 0.22, roll: t * 0.7, pitch: 0 });
      stage.put(done, { at: [1.06, -0.86, 0.4], scale: 1.2 * spring(s - 2.5, { hertz: 2.2, damping: 0.4 }) * (1 - ease.in(span(s, 4.8, 5.05))), pitch: 0, roll: 0.2 * ring(s - 2.5, 2, 3) });
    };
  },
});
// A new block takes the place of an old one, and the tower stands.
new Stage("c-rule-1", {
  still: 0.9, unit: (_w, h) => rule(h),
  act(stage) {
    const [W, H] = [1.9, 0.5];
    const block = (inks) => stage.add(plate(W, H, 0.16, 1.1, inks, 0.05));
    const [base, low, top, roof] = [INKS.grey, INKS.blue, INKS.purple, INKS.yellow].map(block);
    const swap = [INKS.orange, INKS.green, INKS.white].map(block);
    const level = (i) => -1 + i * (H + 0.012);
    return (t) => {
      const L = 3.1;
      const turn = Math.floor(t / L);
      const s = t % L;
      const push = ease.inOut(span(s, 1, 1.65));
      const hit = 0.035 * ring(s - 1, 3.2, 5);
      const drop = Math.max(0, s - 1.62);
      const tilt = { x: 0.2, y: -0.42 };
      const set = (m, x, y, roll = 0) => { m.rotation.set(tilt.x, tilt.y, roll, "XYZ"); m.position.set(x * Math.cos(tilt.y), y, -x * Math.sin(tilt.y)); };
      set(base, 0, level(0)); set(low, 0, level(1), hit * 0.4); set(top, 0, level(3), hit); set(roof, 0, level(4), hit * 1.6);
      swap.forEach((m, i) => {
        const role = (((i - turn) % 3) + 3) % 3; // 0 is in the tower, 1 comes in, 2 waits.
        m.visible = role < 2;
        if (role === 0) set(m, push * (W + 0.02) + drop * 1.6, level(2) - 9 * drop * drop, -drop * 2.6);
        if (role === 1) set(m, mix(-stage.w / 2 - 1.6, -W - 0.02, ease.out(span(s, 0.2, 1))) + push * (W + 0.02), level(2));
      });
    };
  },
});
// Two pieces come together.
new Stage("c-rule-2", {
  still: 2, unit: (_w, h) => rule(h),
  act(stage) {
    const [left, right] = [piece(1, INKS.orange, "</>"), piece(-1, INKS.blue, "{ }")].map((g) => stage.add(g));
    const party = stage.add(confetti({ count: 26, colors: ["#F7BE45", "#F4F4F6", "#5CBB80", "#9076E4"], speed: 3, spread: 1.7, size: 0.09, seed: 9 }));
    return (t) => {
      const s = t % 4.8;
      const apart = 1 - ease.wind(span(s, 0.55, 1.15)) + ease.inOut(span(s, 3.9, 4.6));
      const d = s - 1.15;
      const squeeze = settle(d, 0.14);
      const swing = 0.32 * Math.sin((s - 1.15) * 1.5) * span(s, 1.15, 1.7) * (1 - span(s, 3.5, 3.9));
      const float = 0.07 * Math.sin(t * 1.7);
      [[left, -1], [right, 1]].forEach(([g, side]) => {
        const x = side * (0.72 * squeeze + apart * 0.95);
        g.rotation.set(0.12, swing, side * -0.16 * apart, "YXZ");
        g.position.set(x * Math.cos(swing), float * (1 - apart) + apart * side * 0.16 * Math.sin(t * 2), -x * Math.sin(swing));
        g.scale.set(1.25 * squeeze, 1.25 / Math.sqrt(squeeze), 1.25);
        g.position.x *= 1.25;
      });
      party.position.set(0, 0.2, -0.6);
      party.set(d);
    };
  },
});
// The ball goes up each step, and the flag opens when it gets there.
new Stage("c-rule-3", {
  still: 4.4, unit: (w, h) => Math.min(rule(h), w / 5.4),
  act(stage) {
    const heights = [0.45, 0.85, 1.25, 1.65];
    const steps = heights.map((h, i) => stage.add(plate(i === 3 ? 1.5 : 0.86, h, 0.1, 0.9, i === 3 ? INKS.purple : INKS.blue, 0.04)));
    const runner = stage.thing(sphereOf(0.25, INKS.orange));
    const flag = stage.add(pennant());
    const party = stage.add(confetti({ count: 24, colors: ["#F7BE45", "#F4F4F6", "#5CBB80"], speed: 2.4, spread: 1.4, size: 0.09, seed: 3 }));
    return (t) => {
      const s = t % 6.6;
      const floor = -stage.h / 2 + 0.24;
      const xs = [-1.82, -0.94, -0.06, 1.14];
      steps.forEach((m, i) => { m.position.set(xs[i], floor + heights[i] / 2, 0); m.rotation.set(0.1, -0.14, 0); });
      const top = (i, x = 0) => [xs[i] + x, floor + heights[i] + 0.04, 0];
      const go = tour(s, [{ t: 0, at: [-stage.w / 2 - 0.6, floor, 0] }, { t: 1, at: top(0) }, { t: 1.7, at: top(1) }, { t: 2.4, at: top(2) }, { t: 3.1, at: top(3, -0.36) }, { t: 6.2, at: [stage.w / 2 + 0.8, floor - 0.4, 0], air: 0.8, high: 1 }], { air: 0.44, high: 0.62 });
      stage.put(runner, { at: go.at, seat: true, squash: go.squash, pitch: 0 });
      const open = spring(s - 3.25, { hertz: 1.6, damping: 0.5 }) * (1 - ease.inOut(span(s, 5.7, 6.2)));
      const pole = top(3, 0.3);
      flag.position.set(pole[0], pole[1] - 0.03, 0.1);
      flag.scale.setScalar(0.72);
      flag.wave(t, clamp(open, 0, 1.1));
      party.position.set(pole[0], pole[1] + 0.9, 0.2);
      party.set(s - 3.25);
    };
  },
});

// ================================================================ the project: Orbit lives on the phone, and it visits the cards when they are on the screen
new Stage("c-orbit", {
  world: LIGHT, still: 1, density: 1.5, unit: (w) => clamp(w / 24, 40, 60),
  act(stage) {
    const o = stage.orbit();
    const device = $(".device .pin");
    const cards = [...document.querySelectorAll("[data-pillar]")];
    const pins = cards.map((c) => c.querySelector(".pin"));
    const spots = [device, ...pins];
    let [from, to, start, wait] = [0, 0, -9, 2.4];
    return (t) => {
      const air = 0.62;
      const d = t - start;
      const visible = pins.map((p, i) => [i + 1, p.getBoundingClientRect().top]).filter(([, y]) => y > 130 && y < innerHeight * 0.82).map(([i]) => i);
      const home = device.getBoundingClientRect().top;
      if (d > wait && !calm) {
        const next = visible.length ? visible[(visible.indexOf(to) + 1) % visible.length] : home > 90 && home < innerHeight ? 0 : to;
        if (next !== to || to === 0) { from = to; to = next; start = t; wait = to ? 2.1 : 3.4; }
      }
      const place = (i) => stage.spot(spots[i], 0, 0);
      const e = t - start - 0.22;
      const k = span(e, 0, air);
      const [a, b] = [place(from), place(to)];
      const flat = from === to;
      const pos = arc(a, b, flat ? 0.8 : 1.5 + Math.max(0, (a[1] - b[1]) * 0.04), k);
      const landed = e - air;
      cards.forEach((c, i) => css(c, "translate", i + 1 === to && landed > 0 && landed < 1 ? `0 ${(9 * Math.exp(-6 * landed) * Math.cos(16 * landed)).toFixed(2)}px` : "0 0"));
      const way = Math.sign(b[0] - a[0]);
      stage.act(o, {
        at: pos, size: 0.92, curious: k > 0 && k < 1 ? 0 : 0.8,
        squash: e < 0 && start > 0 ? 1 - 0.2 * ease.out(span(e, -0.22, 0)) : k < 1 ? 1.08 : settle(landed, 0.24),
        tilt: k < 1 ? -0.16 * Math.sin(Math.PI * k) * way : 0.14 * ring(landed, 2.6, 4.5), turn: ease.inOut(span(e, 0, air + 0.25)) * (flat ? 1 : 0),
        glance: k < 1 && !flat ? [way * 0.9, a[1] > b[1] ? -0.5 : 0.5] : landed < 0.8 ? [0, -0.45] : t % 6 < 3 ? [-0.7, -0.25] : [0.2, 0],
        happy: landed > 0.1 && landed < 1.1 ? ease.inOut(span(landed, 0.1, 0.25)) * (1 - ease.inOut(span(landed, 0.9, 1.1))) : 0, blink: idle(t, 3.3),
      });
    };
  },
});

// ================================================================ the letter: it comes out while a person writes, and it goes when they send it
new Stage("c-letter", {
  still: 1, unit: (w, h) => Math.min(h / 4.5, w / 4.4),
  act(stage) {
    const post = stage.thing(envelope());
    let [sent, wrong, written] = [-99, -99, 0];
    talk.addEventListener("sent", () => { sent = stage.t; });
    talk.addEventListener("wrong", () => { wrong = stage.t; });
    return (t) => {
      const d = t - sent;
      written = mix(written, letter(), 1 - Math.exp(-6 * stage.step));
      const busy = d < 3.1;
      const down = ease.inOut(span(d, 0, 0.35));
      const shut = ease.inOut(span(d, 0.35, 0.7));
      const go = ease.in(span(d, 0.95, 1.6));
      const back = spring(d - 2.4, { hertz: 1.7, damping: 0.5 });
      const gone = busy && d > 1.6;
      const lift = 0.62 + written * 0.62 + 0.05 * Math.sin(t * 1.8);
      const open = busy && !gone ? 1 - shut : 1;
      post.show(open, busy && !gone ? lift * (1 - down) : lift, busy && !gone ? 1 : 0.3 + written * 0.7);
      const coil = Math.sin(Math.PI * span(d, 0.7, 1.05)) * (busy ? 1 : 0);
      stage.put(post, {
        at: [busy && !gone ? go * 1.5 - coil * 0.3 : 0.12 * ring(t - wrong, 5, 4), -0.95 + 0.05 * Math.sin(t * 1.5) + (busy && !gone ? go * 2 - coil * 0.12 : 0), 0],
        scale: gone ? back : busy ? 1 - go : spring(t, { hertz: 1.6, damping: 0.5 }), roll: -0.07 + 0.03 * Math.sin(t * 1.2) + (busy && !gone ? go * 0.5 : 0), yaw: 0.14 * Math.sin(t * 0.9), pitch: 0.06,
      });
    };
  },
});

// Calm mode draws one picture for each scene, so each change of the layout asks for a new one.
const again = () => Object.values(stages).forEach((s) => { s.view.drawn = false; });
new ResizeObserver(again).observe(document.body);
addEventListener("resize", again);
run();
// Each scene is built in a free moment, so that none of them is built while a person scrolls.
const later = Object.values(stages);
const free = window.requestIdleCallback ?? ((f) => setTimeout(f, 60));
const make = () => { const next = later.shift(); if (!next) return; next.view.pose ??= next.view.build(next.view.scene, next.view); free(make); };
free(make);
