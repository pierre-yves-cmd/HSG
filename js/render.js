import { sky, orb, ship } from "./art.js";
import { pathPoint, orbit, tau, ratio, flight, shot } from "./core.js";

function stroke(c, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function ring(c, x, y, r, color, width, start = 0, end = tau, ccw = false) {
  c.beginPath();
  c.arc(x, y, r, start, end, ccw);
  stroke(c, color, width);
}

function cover(c, w, h, t) {
  const size = Math.min(0.21 * w, 0.18 * h),
    radius = Math.min(0.19 * w, 0.27 * h);
  const x = 0.56 * w,
    y = 0.185 * h + size * 0.026 * Math.sin(2.4 * t);
  const ax = 0.01 * w,
    ay = 0.7 * h;
  const path = c.createLinearGradient(ax, ay, x, y);
  path.addColorStop(0, "#ff836000");
  path.addColorStop(0.57, "#ff8650ab");
  path.addColorStop(1, "#ffef9e");
  c.lineCap = "round";
  for (const [width, alpha] of [
    [0.24, 0.1],
    [0.14, 0.28],
    [0.058, 0.88],
    [0.016, 1],
  ]) {
    c.globalAlpha = alpha;
    c.beginPath();
    c.moveTo(ax, ay);
    c.bezierCurveTo(0.075 * w, 0.17 * h, 0.23 * w, 0.26 * h, x, y);
    stroke(c, path, size * width);
  }
  c.globalAlpha = 1;
  orb(c, ax, ay, radius, t, false);
  ship(c, x, y, size, -Math.atan2(0.075 * h, 0.33 * w), t);
}

function burst(c, d, time) {
  const f = Math.min(1, time / 0.5);
  c.save();
  c.globalAlpha = (1 - f) ** 2;
  ring(c, 0, 0, d * (0.19 + 0.45 * f), "#fffce6", 3);
  for (let i = 0; i < 32; i++) {
    c.rotate(2.4);
    c.beginPath();
    c.moveTo(d * (0.17 + (0.32 + 0.16 * Math.sin(i)) * f), 0);
    c.lineTo(d * (0.21 + (0.32 + 0.16 * Math.sin(i)) * f), 0);
    stroke(c, i % 2 ? "#ffcd61" : "#89ffff", 1 + (i % 3));
  }
  c.restore();
}

function play(c, w, h, t, reduce, g) {
  const { l, time, f } = g;
  const axis = (w < h ? -Math.PI / 2 : 0) + l.tilt;
  const dx = Math.cos(axis),
    dy = Math.sin(axis);
  // Fit both bounding discs even when a reversal tilts the two centres.
  const extent = 0.405,
    pad = l.r + 0.05;
  const bounds = (a) => [Math.min(-extent, a - pad), Math.max(extent, a + pad)];
  const [left, right] = bounds(dx),
    [top, bottom] = bounds(dy);
  const d = Math.min((0.94 * w) / (right - left), (0.7 * h) / (bottom - top));
  const tx = dx * d,
    ty = dy * d;
  c.translate(
    w * 0.5 - d * (left + right) * 0.5,
    h * 0.5 - d * (top + bottom) * 0.5,
  );
  const phase = time * l.speed,
    start = axis - l.dir * l.offset,
    angle = start + l.dir * phase;
  const r = d * orbit,
    size = d * 0.145;
  const aligned = shot(l, time, 0);
  const accent = aligned?.combo ? "#ffe87d" : aligned ? "#7bfff3" : "#e6e2ff";
  const launch = f != null;
  c.lineCap = "round";
  if (l.gravity) {
    // Spiral markers show the direction even with reduced motion.
    c.save();
    c.translate(tx, ty);
    c.scale(1, Math.sign(l.gravity));
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3);
      const radius = d * (l.r + 0.04);
      ring(c, 0, 0, radius, "#efabff", 2, -1.45, 0);
      c.beginPath();
      c.moveTo(radius - d * 0.014, -d * 0.012);
      c.lineTo(radius, d * 0.006);
      c.lineTo(radius + d * 0.014, -d * 0.012);
      stroke(c, "#fff1ff", 2);
    }
    c.restore();
  }
  if (l.rest) {
    c.setLineDash([2, 8]);
    ring(c, tx, ty, d * (l.r + 0.034), "#ffdf86", 2);
    c.setLineDash([]);
  }
  orb(c, tx, ty, d * l.r, t, true, ratio);
  if (aligned) {
    ring(c, tx, ty, d * l.r, accent, 3);
    if (aligned.combo) ring(c, tx, ty, d * l.r * ratio, accent, 3);
  }
  orb(c, 0, 0, d * 0.178, t, false);
  if (g.n > 0 && time < 0.5 && !reduce) burst(c, d, time);
  ring(c, 0, 0, r, "#c7c7ff42", 1.5);
  if (!launch) {
    const second = phase >= tau;
    if (!second) ring(c, 0, 0, r, "#ff935778", 2);
    ring(
      c,
      0,
      0,
      r,
      second ? "#ff9861" : "#fff1c4",
      2.4,
      angle,
      start + l.dir * (second ? 2 : 1) * tau,
      l.dir < 0,
    );
    for (let i = 1; i <= 21; i++) {
      const a = angle - l.dir * i * 0.028;
      c.globalAlpha = (1 - i / 22) * 0.88;
      ring(c, 0, 0, r, "#ffac4d", size * 0.18 * (1 - i / 22), a, a + 0.03);
    }
    c.globalAlpha = 1;
  }
  c.rotate(angle);
  const projection = Math.cos(angle + l.gravity - axis);
  const progress = launch ? Math.min(1, f / flight) : 0;
  const distance = aligned ? projection : launch ? 2.6 : 1.14;
  const pos = orbit + (distance - orbit) * progress;
  const end = pathPoint(l, launch ? pos : distance);
  const steps = l.gravity ? 52 : 1;
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const point = pathPoint(
      l,
      orbit + (((launch ? pos : distance) - orbit) * i) / steps,
    );
    c.lineTo(d * point.x, d * point.y);
  }
  if (!launch) {
    c.setLineDash([2, Math.max(6, d * 0.029)]);
    stroke(
      c,
      aligned ? accent : l.gravity ? "#f6caff" : "#faf6ffae",
      aligned ? 3 : 2,
    );
    c.setLineDash([]);
    if (aligned) {
      ring(c, end.x * d, end.y * d, d * 0.022, accent, 2);
      ring(c, r, 0, size * 0.68, accent, 1.8);
    }
  } else {
    const trail = c.createLinearGradient(r, 0, end.x * d, end.y * d);
    trail.addColorStop(0, "#ff654000");
    trail.addColorStop(1, l.gravity ? "#f9bfff" : "#fff688");
    stroke(c, trail, size * 0.11);
  }
  const rocket = pathPoint(l, pos);
  ship(c, d * rocket.x, d * rocket.y, size, rocket.heading, t);
}

export function draw(c, w, h, t, reduce, g) {
  if (!(w > 0 && h > 0)) return;
  c.save();
  if (reduce) t = 0;
  sky(c, w, h, t, reduce);
  if (g) play(c, w, h, t, reduce, g);
  else cover(c, w, h, t);
  c.restore();
}
