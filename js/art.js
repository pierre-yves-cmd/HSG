// The sky and both atmospheres are painted once. World coordinates are CSS pixels.
const tau = Math.PI * 2;
function randomStream(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
const field = Float32Array.from({ length: 65536 }, randomStream(72));
function noise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y);
  const a = i & 255,
    b = (i + 1) & 255,
    c = (j & 255) << 8,
    d = ((j + 1) & 255) << 8;
  x -= i;
  y -= j;
  x *= x * (3 - 2 * x);
  y *= y * (3 - 2 * y);
  return (
    (1 - y) * (field[a + c] * (1 - x) + field[b + c] * x) +
    y * (field[a + d] * (1 - x) + field[b + d] * x)
  );
}
function cloud(x, y) {
  let n = 0;
  for (let k = 0, amp = 0.52; k < 6; k++, amp *= 0.51) {
    n += amp * noise(x, y);
    const next = 1.8 * x - y;
    y = 1.8 * y + x;
    x = next;
  }
  return n;
}
function surface(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  return canvas.getContext("2d");
}
function disk(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function stops(g, ...colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function glow(c, x, y, r, color) {
  disk(
    c,
    x,
    y,
    r,
    stops(
      c.createRadialGradient(x, y, 0, x, y, r),
      color,
      color.slice(0, 7) + "00",
    ),
  );
}
function mist(w, h) {
  const scale = Math.min(1, Math.sqrt(165000 / (w * h)));
  const ctx = surface(w * scale, h * scale);
  w = ctx.canvas.width;
  h = ctx.canvas.height;
  const pixels = ctx.createImageData(w, h);
  for (let j = 0, p = 0; j < h; j++) {
    const v = j / h;
    for (let i = 0; i < w; i++) {
      const u = i / w,
        x = (i / Math.min(w, h)) * 3,
        y = (j / Math.min(w, h)) * 3;
      const distortion = cloud(x + 31, y);
      const n = cloud(x + distortion, y + distortion);
      const ridge =
        v -
        0.16 -
        u * 0.72 -
        0.21 * Math.sin(u * 6) +
        0.66 * (distortion - 0.5);
      const gas = Math.max(0, 1 - Math.abs(ridge) * 3.1);
      const haze = (gas * gas + 0.1) * n * n;
      const coral = Math.max(0, (v - 0.54) * 2.1) ** 2 * (0.6 + n);
      const glint = Math.max(0, n - 0.49) * gas * gas * 4;
      const grain = field[(p >> 2) & 65535] * 4;
      const depth = 0.55 + 1.7 * (u - 0.5) ** 2;
      pixels.data[p++] =
        9 + grain + depth * (haze * 117 + glint * 56 + coral * 230);
      pixels.data[p++] =
        10 + grain + depth * (haze * 48 + glint * 36 + coral * 66);
      pixels.data[p++] =
        39 + grain + 23 * v + depth * (haze * 185 + glint * 44 + coral * 85);
      pixels.data[p++] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return ctx.canvas;
}
function saturn(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.35);
  c.scale(r, r);
  function rings(front) {
    for (const [a, width, color] of [
      [1.48, 0.19, "#7853ad66"],
      [1.64, 0.065, "#ed92db80"],
      [1.78, 0.025, "#e3acff90"],
      [1.39, 0.02, "#ffc4ed99"],
    ]) {
      c.beginPath();
      c.ellipse(
        0,
        0,
        a,
        a * 0.17,
        0,
        front ? 0 : Math.PI,
        front ? Math.PI : tau,
      );
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  glow(c, 0, 0, 1.58, "#be6cff8a");
  rings(false);
  disk(
    c,
    0,
    0,
    1,
    stops(
      c.createRadialGradient(0.5, 0.4, 0.1, 0.38, 0.32, 1.48),
      "#121134",
      "#1e164d",
      "#372279",
      "#664298",
      "#f19be2",
    ),
  );
  c.save();
  c.clip();
  for (let i = 0; i < 32; i++) {
    c.beginPath();
    c.ellipse(0, -1 + i * 0.054, 1.5, 0.19, 0, 0, Math.PI);
    c.strokeStyle = i % 2 ? "#f9c4ff0d" : "#12062919";
    c.lineWidth = 0.004 + 0.045 * noise(i, 5);
    c.stroke();
  }
  c.restore();
  rings(true);
  c.restore();
}
function landscape(c, w, h) {
  const rand = randomStream(614);
  for (let layer = 0; layer < 4; layer++) {
    let x = 0,
      y = h;
    const base = h * (0.875 + layer * 0.036);
    const color = ["#6c407e", "#48296a", "#271849", "#100e2c"][layer];
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, h);
    const points = [];
    while (x < w + 16) {
      const edge = Math.abs(x / w - 0.5) * 2;
      y =
        base -
        (0.04 + 0.103 * edge * edge) *
          h *
          (noise((x / h) * 8, layer + 4) +
            0.26 * noise((31 * x) / h, 22) +
            rand() * 0.1);
      points.push([x, y]);
      c.lineTo(x, y);
      x += 1 + rand() * 4;
    }
    c.lineTo(x, h);
    c.fill();
    for (const [x, y] of points) {
      c.fillStyle = ["#ffa0bb55", "#db739f47", "#9a57a640", "#5a377a33"][layer];
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 4, y + 2);
      c.lineTo(
        x + (x > w * 0.5 ? -1 : 1) * rand() * h * 0.022,
        y + rand() * 0.044 * h,
      );
      c.fill();
    }
  }
}
let backdrop, stars, lastW, lastH;
function paint(w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2, 2048 / Math.max(w, h));
  const c = surface(w * dpr, h * dpr);
  c.scale(dpr, dpr);
  c.drawImage(mist(w, h), 0, 0, w, h);
  const rand = randomStream(351);
  stars = [];
  for (let i = 0; i < (w * h) / 770; i++) {
    const x = rand() * w,
      y = rand() * h,
      r = 0.24 + rand() ** 5 * 1.04;
    c.globalAlpha = 0.22 + rand() * 0.67;
    if (r > 1) glow(c, x, y, r * 5, "#938cff77");
    disk(c, x, y, r, i % 4 ? "#e4e6ff" : "#ffb9be");
    if (i % 37 === 0 && y < h * 0.78) stars.push({ x, y, r: 2 + rand() * 4 });
  }
  c.globalAlpha = 1;
  saturn(c, w * 0.977, h * 0.196, Math.min(w * 0.18, h * 0.164));
  landscape(c, w, h);
  backdrop = c.canvas;
  lastW = w;
  lastH = h;
}
export function sky(c, w, h, t, reduce) {
  if (w <= 0 || h <= 0) return;
  if (lastW !== w || lastH !== h) paint(w, h);
  c.save();
  c.drawImage(backdrop, 0, 0, w, h);
  c.fillStyle = "#ffedfb";
  for (const { x, y, r } of stars) {
    c.globalAlpha = reduce ? 0.64 : 0.58 + 0.37 * Math.sin(x + 1.63 * t);
    c.beginPath();
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r * 0.7, y);
    c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r * 0.7, y);
    c.quadraticCurveTo(x, y, x, y - r);
    c.fill();
  }
  c.restore();
}
const planets = [];
function planet(target) {
  const c = surface(384, 384);
  c.translate(192, 192);
  c.scale(120, 120);
  const colors = target
    ? ["#1ff7f9", "#0d909f", "#113973", "#22134a"]
    : ["#ffe889", "#ff9941", "#e93e32", "#68104d"];
  glow(c, 0, 0, 1.6, target ? "#05fffbab" : "#ff5328be");
  glow(c, 0, 0, 1.23, target ? "#05ffffb5" : "#ffd126ed");
  disk(
    c,
    0,
    0,
    1,
    stops(c.createLinearGradient(-0.36, -0.97, 0.25, 0.97), ...colors),
  );
  c.clip();
  c.rotate(-0.27);
  for (let i = 0; i < 80; i++) {
    const y = i / 37 - 1.22;
    c.beginPath();
    for (let j = -55; j <= 55; j++) {
      const x = j / 50;
      c.lineTo(
        x,
        y +
          0.22 * (1 - x * x) +
          0.07 * noise(x * 5, y * 9) +
          0.027 * noise(x * 17, y * 41),
      );
    }
    c.lineWidth = 0.006 + 0.066 * noise(i, 4);
    c.strokeStyle =
      i % 3 === 0 ? "#41063530" : target ? "#6bffe626" : "#fff88534";
    c.stroke();
  }
  disk(
    c,
    0,
    0,
    1,
    stops(
      c.createRadialGradient(-0.18, -0.21, 0.2, -0.18, -0.21, 1.34),
      "#ffffff00",
      "#ffffff00",
      "#19033160",
      "#170123ab",
    ),
  );
  disk(
    c,
    0,
    0,
    1,
    stops(
      c.createRadialGradient(0, 0, 0.84, 0, 0, 1),
      "#ffffff00",
      target ? "#5affff43" : "#ff984733",
      target ? "#befffa" : "#ffef9f",
    ),
  );
  glow(c, -0.37, -0.76, 0.49, "#fffada89");
  return c.canvas;
}
export function orb(c, x, y, r, t, target, perfectRatio = 0.4) {
  if (!(r > 0)) return;
  const i = target ? 1 : 0;
  planets[i] ??= planet(target);
  c.save();
  c.translate(x, y);
  c.drawImage(planets[i], -1.6 * r, -1.6 * r, 3.2 * r, 3.2 * r);
  if (target) {
    c.strokeStyle = "#b9ffff";
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.stroke();
    c.setLineDash([3, 3]);
    c.lineDashOffset = -t * 5;
    c.strokeStyle = "#fff";
    disk(c, 0, 0, r * perfectRatio, "#10245094");
    c.stroke();
    disk(c, 0, 0, Math.max(1.7, r * 0.06), "#fff");
  }
  c.restore();
}
const paths = new Map();
function shape(c, d, fill, stroke, width = 2) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  const path = paths.get(d);
  c.fillStyle = fill;
  c.fill(path);
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke(path);
  }
}
export function ship(c, x, y, size, angle, t) {
  const ink = "#21153d";
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 100, size / 100);
  c.lineJoin = "round";
  c.save();
  c.scale(1 + 0.075 * Math.sin(t * 35), 1);
  glow(c, -58, 0, 38, "#ff9943d4");
  shape(c, "M-40 -10 Q-57 -14 -98 0 Q-54 15 -40 10 Z", "#ff663a");
  shape(c, "M-40 -8 Q-58 -6 -84 0 Q-54 9 -40 8 Z", "#ffd958");
  shape(c, "M-40 -5 L-67 0 L-40 5Z", "#fffbe7");
  c.restore();
  for (let i = 0; i < 2; i++) {
    c.scale(1, -1);
    shape(c, "M-8 12 Q-24 34 -49 33 L-34 7Z", "#ff4146", ink, 3);
    shape(c, "M-16 17 Q-32 31 -44 30 L-28 23Z", "#ff9767");
  }
  shape(c, "M-46 -14 L-30 -10 V10 L-46 14 Z", "#586091", ink, 3);
  shape(
    c,
    "M-36 -14 Q11 -34 51 0 Q11 34 -36 14Z",
    stops(c.createLinearGradient(0, -20, 0, 20), "#fff", "#ffefcc", "#a68ebe"),
    ink,
    3,
  );
  shape(
    c,
    "M21 -16 Q41 -11 51 0 Q41 11 21 16 Q29 0 21 -16Z",
    "#ff443b",
    ink,
    2,
  );
  shape(c, "M26 -12 L42 -4 L28 -8Z", "#ffae75");
  disk(c, 3, 0, 13, ink);
  disk(
    c,
    3,
    0,
    9.5,
    stops(
      c.createLinearGradient(0, -10, 0, 10),
      "#c4ffff",
      "#28dffc",
      "#4564bd",
    ),
  );
  disk(c, 0, -4, 3.5, "white");
  shape(c, "M-14 0 Q-21 -6 -44 0 Q-21 6 -14 0Z", "#ec3345", ink, 2);
  c.restore();
}
