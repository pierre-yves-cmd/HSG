// Exécuter avec node tests/sim.js, sans dépendance.
import assert from "node:assert/strict";
import {
  aimTime,
  pathPoint,
  level,
  shot,
  ratio,
  tau,
  flight,
} from "../js/core.js";

const samples = 5000;
const cap = 256;
const first = level(0, 0);
const center = first.offset / first.speed;
assert.deepEqual(shot(first, center, 0), { points: 500, combo: 1 });
assert.deepEqual(shot(first, center, 3), { points: 1250, combo: 4 });
assert.deepEqual(shot(first, center, 99), { points: 1250, combo: 100 });
assert.deepEqual(
  shot(first, center + Math.asin(0.99 * first.r) / first.speed, 3),
  { points: 151, combo: 0 },
);
assert.equal(
  shot(first, center + Math.asin(1.01 * first.r) / first.speed, 3),
  null,
);
assert.equal(shot(first, first.limit, 0), null);
assert.equal(shot(first, center + Math.PI / first.speed, 3), null);

let minimumLead = Infinity,
  minimumWidth = Infinity,
  minimumHeart = Infinity;
for (let seed = 0; seed < 100; seed++) {
  let ceiling = 0;
  for (let n = 0; n < cap; n++) {
    const l = level(seed, n);
    assert.deepEqual(l, level(seed, n));
    const half = Math.asin(l.r) / l.speed;
    const t = aimTime(l);
    assert(t * l.speed >= 1.8 - 1e-10);
    if (n < 3 || l.rest) assert.equal(l.gravity, 0);
    if (l.gravity) {
      const end = pathPoint(l, 1);
      assert(Math.abs(Math.atan2(end.y, end.x) - l.gravity) < 1e-10);
      assert.equal(shot(l, l.offset / l.speed, 0), null);
      assert(Math.sign(pathPoint(l, 0.55).y) === Math.sign(l.gravity));
    }
    minimumLead = Math.min(minimumLead, t - half);
    minimumWidth = Math.min(minimumWidth, 2 * half);
    minimumHeart = Math.min(
      minimumHeart,
      (2 * Math.asin(ratio * l.r)) / l.speed,
    );
    assert(t > half && t + half < tau / l.speed);
    assert(t + tau / l.speed + half < l.limit);
    assert.equal(l.rest, n % 8 === 7);
    for (const turn of [0, 1]) {
      const aim = t + (turn * tau) / l.speed;
      const mul = Math.min(n + 2, 5) * (l.rest ? 2 : 1);
      const best = shot(l, aim, n);
      assert.equal(best.points, (250 - 50 * turn) * mul);
      assert.equal(best.combo, n + 1);
      if (turn === 0) ceiling += best.points;
      for (const sign of [-1, 1]) {
        assert.equal(shot(l, aim + sign * 0.99 * half, n).combo, 0);
        assert.equal(shot(l, aim + sign * 1.01 * half, n), null);
      }
    }
  }
  assert.equal(ceiling, 1250 * (cap + Math.floor(cap / 8)) - 1500);
}
console.log(
  "Minima observés en ms (avance, disque, cœur)",
  [minimumLead, minimumWidth, minimumHeart].map((x) => Math.round(x * 1000)),
);

// Même suite d'erreurs pour les profils de visée sur une même tentative.
function play(seed, profile, sigma, turn = 0, fixedMap = false) {
  let state = seed;
  function uniform() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state + 0.5) / 4294967296;
  }
  let combo = 0,
    score = 0,
    duration = 0,
    n = 0;
  for (; n < cap; n++) {
    const l = level(fixedMap ? 42 : seed, n);
    let t;
    if (profile === "passif") t = l.limit;
    else if (profile === "hasard") t = uniform() * l.limit;
    else {
      const z = Math.sqrt(-2 * Math.log(uniform())) * Math.cos(tau * uniform());
      t = Math.max(
        0,
        Math.min(
          l.limit,
          aimTime(l) + (turn * tau) / l.speed + (z * sigma) / 1000,
        ),
      );
    }
    const result = shot(l, t, combo);
    duration += t + (t < l.limit ? flight : 0);
    if (!result) break;
    score += result.points;
    combo = result.combo;
  }
  return { score, duration, n };
}
const profiles = [
  ["passif"],
  ["hasard"],
  ["débutant", 105],
  ["régulier", 65],
  ["expert", 35],
  ["expert tour 2", 35, 1],
  ["expert carte fixe", 35, 0, true],
];
const quantile = (arr, p) => arr[Math.floor((arr.length - 1) * p)];
let previous;
for (const profile of profiles) {
  const runs = Array.from({ length: samples }, (_, i) =>
    play(Math.imul(i + 1, 2246822519), ...profile),
  );
  if (profile[1] === 35 && previous) {
    for (let i = 0; i < samples; i++) {
      assert.equal(runs[i].n, previous[i].n);
      if (profile[3]) assert.equal(runs[i].score, previous[i].score);
      else assert(runs[i].score <= previous[i].score);
    }
  }
  if (profile[0] === "expert") previous = runs;
  const sorted = (field) => runs.map((r) => r[field]).sort((a, b) => a - b);
  const scores = sorted("score"),
    times = sorted("duration"),
    hits = sorted("n");
  console.log(
    profile[0],
    JSON.stringify({
      mean: Math.round(scores.reduce((a, b) => a + b) / samples),
      scores: [0.1, 0.5, 0.9, 1].map((p) => quantile(scores, p)),
      hits: quantile(hits, 0.5),
      seconds: [0.5, 0.9].map((p) => Number(quantile(times, p).toFixed(1))),
      capped: hits.filter((n) => n === cap).length,
    }),
  );
}
