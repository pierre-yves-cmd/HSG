export const tau = Math.PI * 2,
  ratio = 0.45,
  flight = 0.32;
export function level(seed, n) {
  let z = (seed + Math.imul(n, 2654435761)) | 0;
  function random() {
    z = Math.imul(z ^ (z >>> 16), 0x45d9f3b);
    z = Math.imul(z ^ (z >>> 16), 0x45d9f3b);
    return ((z ^ (z >>> 16)) >>> 0) / 4294967296;
  }
  const rest = n % 8 === 7,
    k = Math.min(n / 24, 1),
    dir = n >= 3 && random() < 0.45 ? -1 : 1;
  const offset = n ? 1.8 + random() * 3 : 2.6,
    speed = rest ? 1.7 : 1.55 + 1.55 * k;
  const tilt = n ? (random() - 0.5) * 0.96 : -0.32;
  // Signed deflection in radians. Leave the double-score breathers untouched.
  const gravity =
    n < 3 || rest || (n % 4 !== 3 && random() > 0.38)
      ? 0
      : (random() < 0.5 ? -1 : 1) * (0.32 + 0.22 * k * random());
  return {
    // Preserve at least the original 1.8 radians to read the first approach.
    gravity: offset - dir * gravity < 1.8 ? -gravity : gravity,
    dir,
    offset,
    speed,
    r: rest ? 0.29 : 0.26 - 0.1 * k,
    tilt,
    rest,
    limit: (2 * tau) / speed,
  };
}
export const orbit = 0.306;
export const aimTime = (l) => (l.offset - l.dir * l.gravity) / l.speed;

// Arcade gravity bends the ray inside a shell around the launch planet.
// Smooth entry/exit keeps the tangent continuous. Even the nearest edge
// of a target is outside the shell, so the final ray decides the hit.
export function pathPoint(l, radius) {
  const span = 0.7 - orbit;
  const u = Math.max(0, Math.min(1, (radius - orbit) / span));
  const a = l.gravity * u * u * (3 - 2 * u);
  return {
    x: radius * Math.cos(a),
    y: radius * Math.sin(a),
    heading: a + Math.atan((radius * l.gravity * 6 * u * (1 - u)) / span),
  };
}
export function shot(l, time, combo) {
  const a = time * l.speed - l.offset + l.dir * l.gravity,
    d = Math.abs(Math.sin(a)) / l.r;
  if (time >= l.limit || Math.cos(a) <= 0 || d > 1) return null;
  const next = d <= ratio ? combo + 1 : 0;
  return {
    combo: next,
    points:
      (100 + Math.round(100 * (1 - d)) + (time * l.speed < tau ? 50 : 0)) *
      Math.min(5, next + 1) *
      (l.rest ? 2 : 1),
  };
}
