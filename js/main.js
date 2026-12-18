import { draw } from "./render.js";
import { level, shot, flight } from "./core.js";
import { words } from "./lang.js";
import { sound, scene, running, unlock, volume } from "./audio.js";
const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d"),
  ui = document.querySelector("main");
const date = () => new Date().toISOString().slice(0, 10);
let s = {
  en: !navigator.language.startsWith("fr"),
  master: 0.65,
  music: 0.45,
  fx: 0.8,
  mute: false,
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  games: 0,
  max: 0,
  combo: 0,
  classic: [],
  day: [],
  stamp: "",
};
try {
  const data = JSON.parse(localStorage.nova1);
  for (let k in s) {
    let v = data[k];
    if (Array.isArray(s[k])) {
      if (Array.isArray(v) && v.every((x) => Number.isSafeInteger(x) && x >= 0))
        s[k] = v.slice(0, 5);
    } else if (
      typeof v === typeof s[k] &&
      (typeof v !== "number" || (v >= 0 && Number.isFinite(v))) &&
      (k !== "stamp" || /^\d{4}-\d\d-\d\d$/.test(v))
    )
      s[k] = v;
  }
} catch {}
let lost = false;
function save() {
  try {
    localStorage.nova1 = JSON.stringify(s);
  } catch {
    lost = true;
  }
  volume(s.mute ? 0 : s.master, s.music, s.fx);
}
save();
let mode = "home",
  g,
  prev,
  unlocked,
  reason,
  w,
  h,
  clock = 0,
  last = performance.now();
const t = (k) => words[k]?.[+s.en] || k;
const paths = {
  sound: "M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19",
  mute: "M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15",
  settings:
    "M4 6H9M13 6H20M4 12H14M18 12H20M4 18H6M10 18H20M9 4V8H13V4ZM14 10V14H18V10ZM6 16V20H10V16Z",
  stats:
    "M6 3H18V9Q18 15 12 15Q6 15 6 9ZM6 5H2Q2 12 7 11M18 5H22Q22 12 17 11M12 15V20M7 21H17",
  day: "M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M10 15L12 17L16 13",
  pause: "M8 5V19M16 5V19",
  full: "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>';
const btn = (k, v = t(k), cls = "") =>
  '<button id="' +
  k +
  '" title="' +
  t(k) +
  '" aria-label="' +
  t(k) +
  '" class="' +
  cls +
  '">' +
  v +
  "</button>";
const silent = () => s.mute || !running() || !s.master || !(s.music || s.fx);
const mute = () => btn("sound", icon(silent() ? "mute" : "sound"));
window.addEventListener("nova-audio", () => {
  const button = document.getElementById("sound");
  if (button) button.innerHTML = icon(silent() ? "mute" : "sound");
});
const badges = () =>
  [s.max >= 1, s.combo >= 3, s.max >= 16].map((x, i) =>
    x ? ["first", "chain", "far"][i] : null,
  );
const board = (k) => (k === "day" && date() !== s.stamp ? [] : s[k]);
function show(m) {
  mode = m;
  document.documentElement.lang = s.en ? "en" : "fr";
  scene(
    m === "play" || m === "pause" || m === "end" ? m : "home",
    g?.combo || 0,
  );
  let html = "";
  if (m === "home")
    html =
      '<nav class="left"><b>★ ' +
      t("best") +
      " " +
      (s.classic[0] || 0) +
      "</b></nav><nav>" +
      btn("language", s.en ? "EN" : "FR") +
      mute() +
      btn("settings", icon("settings")) +
      '</nav><h1>NOVA <i>SKIP</i></h1><div class="menu">' +
      btn("play", "&#9654;&#65038;  " + t("play"), "primary") +
      btn("day", icon("day") + "   " + t("day")) +
      "</div><footer>" +
      btn("stats", icon("stats") + " " + t("stats")) +
      btn("help", "?   " + t("help")) +
      "</footer>";
  else if (m === "play")
    html =
      '<nav class="left"><b>★ ' +
      Math.max(prev, g.score) +
      "</b></nav><nav>" +
      mute() +
      btn("pause", icon("pause")) +
      '</nav><div class="hud">' +
      g.score +
      '</div><div class="toast"></div><div class="hint">' +
      (g.n
        ? t("jumps") +
          " " +
          g.n +
          "   •   Combo " +
          g.combo +
          (g.l.gravity
            ? "<br><small>" +
              t("gravity") +
              (g.l.gravity > 0 ? " ↻" : " ↺") +
              "</small>"
            : "") +
          (g.l.rest ? "   ★ ×2" : "")
        : t("aim") + "<br><small>" + t("hint") + "</small>") +
      "</div>";
  else {
    let body = "";
    if (m === "pause")
      body = btn("resume", t("resume"), "primary") + mute() + btn("home");
    if (m === "settings")
      body =
        ["master", "music", "fx"]
          .map(
            (k) =>
              "<label>" +
              t(k) +
              '<input id="' +
              k +
              '" type="range" min="0" max="1" step=".01" value="' +
              s[k] +
              '"></label>',
          )
          .join("") +
        "<label>" +
        t("reduce") +
        '<input id="reduce" type="checkbox" ' +
        (s.reduce ? "checked" : "") +
        "></label>" +
        (document.fullscreenEnabled ? btn("full") : "");
    if (m === "help")
      body = ["rules", "curve", "points", "daily"]
        .map((k) => "<p>" + t(k) + "</p>")
        .join("");
    if (m === "stats")
      body =
        "<p>" +
        t("games") +
        " " +
        s.games +
        " · Combo " +
        s.combo +
        "</p><b>" +
        t("ach") +
        "</b>" +
        ["first", "chain", "far"]
          .map(
            (k, i) =>
              "<div>" + (badges()[i] ? "★" : "○") + " " + t(k) + "</div>",
          )
          .join("") +
        "<b>" +
        t("local") +
        "</b>" +
        ["classic", "day"]
          .map(
            (k) =>
              "<p>" +
              t(k) +
              "<br><small>" +
              (board(k).join(" · ") || "—") +
              "</small></p>",
          )
          .join("");
    if (m === "end")
      body =
        "<small>" +
        t(g.kind) +
        " · " +
        t(reason) +
        "</small><strong>" +
        g.score +
        "</strong><p>" +
        t("prior") +
        " " +
        prev +
        " (" +
        (g.score >= prev ? "+" : "") +
        (g.score - prev) +
        ")<br>" +
        t("jumps") +
        " " +
        g.n +
        "   •   Combo " +
        g.best +
        "</p>" +
        (unlocked ? "<b>★ " + unlocked + "</b>" : "") +
        btn("again", t("again"), "primary") +
        "<article>" +
        btn("home") +
        btn("share") +
        "</article>";
    html =
      "<section><h2>" +
      t(m === "end" && g.score > prev ? "new" : m) +
      "</h2>" +
      body +
      (lost ? "<small>" + t("lost") + "</small>" : "") +
      (["pause", "end"].includes(m) ? "" : btn("back")) +
      "</section>";
  }
  ui.innerHTML = html;
}
function start(kind) {
  const stamp = date(),
    seed =
      kind === "day"
        ? Number(stamp.replaceAll("-", ""))
        : (Math.random() * 2 ** 32) | 0;
  prev = board(kind)[0] || 0;
  g = {
    kind,
    stamp,
    seed,
    l: level(seed, 0),
    n: 0,
    score: 0,
    combo: 0,
    best: 0,
    time: 0,
    f: null,
  };
  last = performance.now();
  show("play");
  sound("start");
}
function finish(why) {
  reason = why;
  const before = badges();
  s.games++;
  s.max = Math.max(s.max, g.n);
  s.combo = Math.max(s.combo, g.best);
  if (g.kind === "day" && g.stamp !== s.stamp) {
    s.stamp = g.stamp;
    s.day = [];
  }
  s[g.kind] = [...s[g.kind], g.score].sort((a, b) => b - a).slice(0, 5);
  unlocked = badges()
    .filter((k) => k && !before.includes(k))
    .map(t)
    .join(" · ");
  save();
  show("end");
  sound("fail");
}
function launch() {
  unlock();
  if (mode !== "play" || g.f !== null) return;
  advance(performance.now());
  if (mode !== "play") return;
  g.hit = shot(g.l, g.time, g.combo);
  g.f = 0;
  sound("launch");
}
function advance(now) {
  let dt = Math.max(0, (now - last) / 1000);
  last = now;
  if (mode === "pause") return;
  clock += dt;
  if (mode !== "play") return;
  if (g.f !== null) {
    g.f += dt;
    if (g.f < flight) return;
    if (!g.hit) return finish("miss");
    g.combo = g.hit.combo;
    g.best = Math.max(g.combo, g.best);
    g.score += g.hit.points;
    g.l = level(g.seed, ++g.n);
    g.time = g.f - flight;
    g.f = null;
    g.record = g.score > prev && g.score - g.hit.points <= prev;
    show("play");
    sound(g.combo ? "perfect" : "hit", g.combo);
    if (g.record) sound("record");
  } else {
    if (g.time < g.l.limit / 2 && g.time + dt >= g.l.limit / 2)
      sound("warning");
    g.time += dt;
    if (g.time >= g.l.limit) return finish("timeout");
  }
}
function act(k) {
  // Read the state before the gesture unlocks the browser's audio context.
  if (k === "sound") {
    s.mute = !silent();
    if (!s.mute) {
      if (!s.master) s.master = 0.65;
      if (!s.music && !s.fx) {
        s.music = 0.45;
        s.fx = 0.8;
      }
      unlock();
    }
    save();
    if (!s.mute) sound("start");
    show(mode);
    return;
  }
  unlock();
  sound("click");
  if (k === "play" || k === "day") start(k === "play" ? "classic" : "day");
  else if (k === "again") start(g.kind);
  else if (k === "language") {
    s.en = !s.en;
    save();
    show(mode);
  } else if (k === "resume") {
    last = performance.now();
    show("play");
  } else if (k === "full")
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => {});
  else if (k === "share") {
    const text =
      "Nova Skip · " +
      t(g.kind) +
      (g.kind === "day" ? " " + g.stamp : "") +
      " · " +
      g.score +
      " pts · Combo " +
      g.best +
      " " +
      location.href;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else if (navigator.clipboard)
      navigator.clipboard
        .writeText(text)
        .then(() => {
          let b = document.querySelector("#share");
          if (b) b.textContent = t("copy");
        })
        .catch(() => prompt(t(k), text));
    else prompt(t(k), text);
  } else show(k === "back" ? "home" : k);
}
ui.onclick = (e) => {
  let b = e.target.closest("button");
  if (b) act(b.id);
};
ui.oninput = (e) => {
  let a = e.target;
  s[a.id] = a.type === "checkbox" ? a.checked : +a.value;
  save();
};
canvas.onpointerdown = (e) => {
  if (e.isPrimary && e.button === 0) launch();
};
window.onkeydown = (e) => {
  if (e.repeat) return;
  if (e.code === "Escape" || e.code === "KeyP") {
    if (mode === "play") act("pause");
    else if (mode === "pause") act("resume");
    else if (e.code === "Escape") act("home");
  }
  if (e.code === "Space" && e.target === document.body) {
    e.preventDefault();
    if (mode === "play") launch();
    else if (mode === "home") act("play");
    else if (mode === "end") act("again");
    else if (mode === "pause") act("resume");
  }
};
function pause() {
  if (mode === "play") show("pause");
}
window.onblur = pause;
document.onvisibilitychange = () => {
  if (document.hidden) pause();
};
window.onresize = () => {
  w = innerWidth;
  h = innerHeight;
  const d = Math.min(devicePixelRatio, 2);
  canvas.width = w * d;
  canvas.height = h * d;
  c.setTransform(d, 0, 0, d, 0, 0);
  draw(
    c,
    w,
    h,
    clock,
    s.reduce,
    mode === "play" || mode === "pause" ? g : null,
  );
};
function loop() {
  advance(performance.now());
  draw(
    c,
    w,
    h,
    s.reduce ? 0 : clock,
    s.reduce,
    mode === "play" || mode === "pause" ? g : null,
  );
  if (mode === "play") {
    const msg =
      g.time > g.l.limit / 2
        ? t("last")
        : g.n && g.f === null && g.time < 1.1
          ? (g.record ? t("new") + " · " : "") +
            (g.combo ? t("perfect") + " " : "") +
            "+" +
            g.hit.points
          : "";
    const el = ui.querySelector(".toast");
    if (el.textContent !== msg) el.textContent = msg;
  }
  requestAnimationFrame(loop);
}
window.onresize();
show("home");
loop();
