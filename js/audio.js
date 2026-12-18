// Nova Skip · « Poussière solaire ». All pitches below use MIDI note numbers.
let ac, master, score, music, fx, air;
let levels = [0.8, 0.65, 0.9];
let mode = "home",
  chain = 0,
  tick = 0,
  next = 0;
const voices = new Set();
const hz = (note) => 440 * 2 ** ((note - 69) / 12);

function fade(bus, value) {
  bus.gain.setTargetAtTime(value, ac.currentTime, 0.012);
}

export function volume(all, tune, effects) {
  levels = [all, tune, effects].map((x) =>
    Math.min(1, Math.max(0, Number(x) || 0)),
  );
  if (ac) [master, music, fx].forEach((bus, i) => fade(bus, levels[i]));
}

function bus(destination, level) {
  const node = ac.createGain();
  node.gain.value = level;
  node.connect(destination);
  return node;
}

export const running = () => ac?.state === "running";

export function unlock() {
  const Engine = window.AudioContext || window.webkitAudioContext;
  if (!Engine) return;
  if (!ac) {
    try {
      ac = new Engine({ latencyHint: "interactive" });
    } catch {
      return;
    }
    ac.onstatechange = () => window.dispatchEvent(new Event("nova-audio"));
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.connect(ac.destination);
    // Give the synth headroom for quiet notes, with the limiter after the mix.
    master = bus(bus(limiter, 2), levels[0]);
    music = bus(master, levels[1]);
    score = bus(music, musicLevel());
    fx = bus(master, levels[2]);
    // Short, softly filtered exhaust noise. Generated once on first gesture.
    air = ac.createBuffer(1, Math.ceil(ac.sampleRate * 0.5), ac.sampleRate);
    const samples = air.getChannelData(0);
    let low = 0;
    for (let i = 0; i < samples.length; i++) {
      low += (Math.random() * 2 - 1 - low) * 0.17;
      samples[i] = low;
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) ac.suspend().catch(() => {});
      else ac.resume().catch(() => {});
    });
    setInterval(schedule, 40);
  }
  if (!document.hidden && ac.state !== "running") ac.resume().catch(() => {});
}

function voice(
  out,
  at,
  note,
  duration,
  level,
  wave = "sine",
  bend = 0,
  attack = 0.006,
) {
  if (voices.size >= (out === score ? 17 : 32)) return;
  const noise = wave === "air";
  const source = noise ? ac.createBufferSource() : ac.createOscillator();
  if (noise) source.buffer = air;
  else {
    source.type = wave;
    source.frequency.setValueAtTime(hz(note), at);
    if (bend)
      source.frequency.exponentialRampToValueAtTime(
        hz(note + bend),
        at + duration * 0.7,
      );
  }
  const envelope = bus(out, 0);
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  source.connect(envelope);
  voices.add(source);
  source.onended = () => {
    source.disconnect();
    envelope.disconnect();
    voices.delete(source);
  };
  source.start(at);
  source.stop(at + duration);
}

function musicLevel() {
  return mode === "play" ? 1 : mode === "home" ? 0.72 : 0;
}

export function scene(state, combo = 0) {
  chain = combo;
  if (mode === state) return;
  const resume = mode === "pause" && state === "play";
  mode = state;
  if (!resume && musicLevel()) tick = 0;
  if (ac) {
    fade(score, musicLevel());
    next = ac.currentTime + 0.025;
  }
}

// Eight bars in D major. Add a pulsing bass and an upper counterline on streaks.
const chords = [
  [38, 57, 61, 66],
  [45, 59, 61, 64],
  [47, 57, 62, 66],
  [43, 59, 62, 69],
  [38, 57, 64, 66],
  [42, 57, 61, 69],
  [43, 59, 62, 66],
  [45, 57, 62, 64],
];
const melody = [
  74, 0, 0, 81, 78, 0, 76, 0, 0, 73, 76, 0, 0, 0, 71, 73, 74, 0, 0, 69, 0, 78,
  0, 76, 71, 0, 0, 0, 69, 0, 0, 0,
];
function schedule() {
  if (ac.state !== "running" || document.hidden || !musicLevel()) return;
  const active = mode === "play";
  const beat = active ? 0.285 : 0.425;
  if (next < ac.currentTime) next = ac.currentTime + 0.01;
  while (next < ac.currentTime + 0.1) {
    const chord = chords[tick >> 3];
    const step = tick % 8;
    if (!step) {
      chord.forEach((key, i) =>
        voice(score, next, key, beat * 9, i ? 0.048 : 0.11, "sine", 0, beat),
      );
    }
    if (active) {
      if (!(step % 4) || (chain >= 3 && step === 6)) {
        voice(score, next, chord[0], 0.56, 0.12, "triangle");
        voice(score, next, 47, 0.19, 0.13, "sine", -21);
      }
      if (step % 4 === 2) voice(score, next, 0, 0.13, 0.065, "air");
      if (chain >= 5 && step % 2)
        voice(score, next, chord[1 + (tick % 3)] + 12, 0.32, 0.037);
    }
    const key = melody[tick % 32];
    if (key && (active || step % 2 === 0)) {
      const pitch = tick >= 32 && step === 0 ? chord[2] + 12 : key;
      voice(score, next, pitch, beat * 3, 0.058, "triangle", 0, 0.025);
      voice(score, next + beat * 1.5, pitch, beat * 2, 0.019);
    }
    tick = (tick + 1) % 64;
    next += beat;
  }
}

export function sound(name, combo = 0) {
  if (!ac || document.hidden || !levels[0] || !levels[2]) return;
  const now = ac.currentTime;
  const play = (...args) => voice(fx, now, ...args);
  const chime = (notes, gap, level = 0.15) =>
    notes.forEach((pitch, i) => {
      voice(fx, now + i * gap, pitch, 0.55, level);
      voice(fx, now + i * gap, pitch + 12, 0.21, level * 0.26, "triangle");
    });
  switch (name) {
    case "click":
      play(78, 0.085, 0.1, "sine", 3);
      break;
    case "start":
      chime([62, 69, 76], 0.065);
      break;
    case "launch":
      play(0, 0.34, 0.34, "air", 0, 0.035);
      play(46, 0.28, 0.17, "triangle", 22);
      break;
    case "hit":
      play(53, 0.23, 0.3, "sine", -17);
      chime([62, 69], 0.04, 0.11);
      break;
    case "perfect": {
      const tonic = [66, 69, 71, 74, 76, 78, 81][
        Math.min(6, Math.max(0, combo - 1))
      ];
      play(55, 0.28, 0.23, "sine", -15);
      chime([tonic, tonic + 7, tonic + 12], 0.055);
      break;
    }
    case "warning":
      play(66, 0.24, 0.135, "triangle", -4);
      break;
    case "record":
      chime([62, 69, 74, 78, 81, 86], 0.092, 0.13);
      break;
    case "fail":
      play(0, 0.48, 0.3, "air");
      play(55, 0.76, 0.25, "triangle", -24);
      chime([69, 66, 62, 59], 0.13, 0.12);
      break;
  }
}
