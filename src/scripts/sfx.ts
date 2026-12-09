// Original synthesized cues for the pipeline and the Ship the Release game.
// One palette: C major pentatonic, soft plucks, no samples, no network. Sound starts off.
type Name = "build" | "test" | "deploy" | "observe" | "ok" | "bad" | "win" | "start" | "handoff" | "done" | "scan" | "connect" | "commit" | "shimmer";

const N: Record<string, number> = { C3: 130.81, G3: 196, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, A3: 220, E3: 164.81 };
const BASE = 0.13;
let ctx: AudioContext | null = null, master: GainNode | null = null, enabled = false, speaking = false;

const level = () => BASE * (speaking ? 0.2 : 1);
const applyLevel = () => { if (master && ctx) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.08); };

function ensure() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = level();
    master.connect(ctx.destination);
  }
  ctx.resume?.();
  return ctx;
}

function pluck(c: AudioContext, t: number, f: number, o: { dur?: number; type?: OscillatorType; gain?: number } = {}) {
  const osc = c.createOscillator(), g = c.createGain(), dur = o.dur ?? 0.35;
  osc.type = o.type ?? "triangle"; osc.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.gain ?? 0.6, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master!); osc.start(t); osc.stop(t + dur + 0.05);
}
function sweep(c: AudioContext, t: number, from: number, to: number, dur: number) {
  const osc = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  osc.type = "sawtooth"; osc.frequency.value = 110; f.type = "lowpass"; f.Q.value = 2;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
  osc.connect(f); f.connect(g); g.connect(master!); osc.start(t); osc.stop(t + dur + 0.15);
}

// Times follow the PipelineLab animation: steps at 0 / .25 / .5 s and the result at .8 s.
const CUES: Record<Name, (c: AudioContext, t: number, k: number) => void> = {
  shimmer: (c, t, k) => { [N.E5, N.A5, N.C6, N.G5, N.E5 * 4].forEach((f, i) => pluck(c, t + i * 0.045, f, { type: "sine", dur: 0.28 + i * 0.05, gain: (0.2 - i * 0.025) * k })); },
  build: (c, t) => { [N.G3, N.C4, N.E4].forEach((f, i) => pluck(c, t + i * 0.25, f, { dur: 0.3, gain: 0.7 })); pluck(c, t + 0.8, N.C5, { dur: 0.5 }); pluck(c, t + 0.8, N.E5, { dur: 0.5, gain: 0.35 }); },
  test: (c, t) => { [N.E5, N.G5, N.A5].forEach((f, i) => pluck(c, t + i * 0.25, f, { type: "sine", dur: 0.18, gain: 0.5 })); pluck(c, t + 0.8, N.C6, { type: "sine", dur: 0.6, gain: 0.45 }); },
  deploy: (c, t) => { sweep(c, t, 300, 2400, 0.8); [N.C4, N.D4, N.E4, N.G4].forEach((f, i) => pluck(c, t + i * 0.2, f, { dur: 0.25, gain: 0.4 })); pluck(c, t + 0.8, N.G4, { dur: 0.7 }); pluck(c, t + 0.8, N.C5, { dur: 0.7, gain: 0.45 }); },
  observe: (c, t) => { [0, 0.35, 0.7].forEach((d, i) => pluck(c, t + d, N.A4, { type: "sine", dur: 0.7, gain: 0.5 - i * 0.14 })); pluck(c, t + 0.8, N.E5, { type: "sine", dur: 0.9, gain: 0.3 }); },
  start: (c, t) => { pluck(c, t, N.G4, { dur: 0.2, gain: 0.55 }); pluck(c, t + 0.11, N.C5, { dur: 0.35, gain: 0.55 }); },
  handoff: (c, t) => { pluck(c, t, N.G4, { type: "sine", dur: 0.18, gain: 0.5 }); pluck(c, t + 0.1, N.D5, { type: "sine", dur: 0.18, gain: 0.5 }); pluck(c, t + 0.2, N.G5, { type: "sine", dur: 0.3, gain: 0.5 }); },
  done: (c, t) => { [N.C5, N.G5, N.C6].forEach((f, i) => pluck(c, t + i * 0.14, f, { dur: 0.7, gain: 0.4 })); },
  scan: (c, t) => { const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1320, t + 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); o.connect(g); g.connect(master!); o.start(t); o.stop(t + 0.85); pluck(c, t + 0.75, N.E5, { type: "sine", dur: 0.25, gain: 0.3 }); },
  connect: (c, t) => { pluck(c, t, N.C5, { type: "square", dur: 0.07, gain: 0.22 }); pluck(c, t + 0.2, N.G5, { type: "square", dur: 0.07, gain: 0.22 }); pluck(c, t + 0.4, N.E5, { type: "square", dur: 0.07, gain: 0.22 }); pluck(c, t + 0.55, N.A5, { type: "triangle", dur: 0.3, gain: 0.35 }); },
  commit: (c, t) => { [N.C5, N.E5, N.G5].forEach((f, i) => pluck(c, t + i * 0.1, f, { dur: 0.5, gain: 0.45 })); pluck(c, t + 0.5, N.C6, { type: "sine", dur: 0.8, gain: 0.4 }); },
  ok: (c, t) => { pluck(c, t, N.C5, { dur: 0.2 }); pluck(c, t + 0.1, N.G5, { dur: 0.35 }); },
  bad: (c, t) => { pluck(c, t, N.A3, { dur: 0.35, gain: 0.5 }); pluck(c, t + 0.18, N.E3, { dur: 0.5, gain: 0.5 }); },
  win: (c, t) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => pluck(c, t + i * 0.12, f, { dur: 0.6, gain: 0.5 })); pluck(c, t + 0.5, N.E5, { dur: 1, gain: 0.25 }); pluck(c, t + 0.5, N.G5, { dur: 1, gain: 0.25 }); },
};

export const sfx = {
  get enabled() { return enabled; },
  set(on: boolean) {
    enabled = on;
    if (on) { const c = ensure(); master!.gain.cancelScheduledValues(c.currentTime); master!.gain.setValueAtTime(level(), c.currentTime); }
    else if (ctx && master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(0, ctx.currentTime); } // silences cues already scheduled
    document.dispatchEvent(new CustomEvent("sfx:change", { detail: on }));
  },
  play(name: Name, strength = 1) {
    if (!enabled) return;
    try { const c = ensure(); CUES[name](c, c.currentTime + 0.01, strength); } catch { /* sound is optional and never blocks the page */ }
  },
};

addEventListener("snk:speech", (e) => { speaking = !!(e as CustomEvent).detail; applyLevel(); });
