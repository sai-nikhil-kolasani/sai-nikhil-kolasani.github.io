// Original synthesized cues for the pipeline and the Ship the Release game.
// One palette: C major pentatonic, soft plucks, no samples, no network. Sound starts off.
type Name = "build" | "test" | "deploy" | "observe" | "ok" | "bad" | "win" | "start" | "handoff" | "done" | "scan" | "connect" | "commit" | "shimmer";

const N: Record<string, number> = { C3: 130.81, G3: 196, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, A3: 220, E3: 164.81 };
const BASE = 0.13;
let ctx: AudioContext | null = null, master: GainNode | null = null, enabled = false, speaking = false;
// Every scheduled cue node is tracked so an interrupted run can silence what is still queued.
const live = new Set<OscillatorNode | AudioBufferSourceNode>();
const track = <T extends OscillatorNode | AudioBufferSourceNode>(n: T) => { live.add(n); n.addEventListener("ended", () => live.delete(n)); return n; };

const level = () => BASE * (speaking ? 0.2 : 1);
const applyLevel = () => { if (master && ctx) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.08); };

// Cues requested before the context is running wait here (briefly) and play as soon as resume() completes.
const pending: { t: number; fn: (c: AudioContext) => void }[] = [];
function flush() {
  if (!ctx || ctx.state !== "running") return;
  const now = performance.now();
  for (const p of pending.splice(0)) if (enabled && now - p.t < 2000) p.fn(ctx);
}

function ensure() {
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = level();
    master.connect(ctx.destination);
    ctx.addEventListener("statechange", flush);
    // A silent one-sample buffer completes the unlock in browsers that need a played sound inside the gesture.
    const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
  }
  if (ctx.state !== "running") ctx.resume().then(flush).catch(() => {});
  return ctx;
}

// Runs fn once the context is really running. A context made inside a gesture may still be resuming.
function whenRunning(fn: (c: AudioContext) => void) {
  const c = ensure();
  if (c.state === "running") fn(c);
  else pending.push({ t: performance.now(), fn });
}

function pluck(c: AudioContext, t: number, f: number, o: { dur?: number; type?: OscillatorType; gain?: number; att?: number } = {}) {
  const osc = track(c.createOscillator()), g = c.createGain(), dur = o.dur ?? 0.35;
  osc.type = o.type ?? "triangle"; osc.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.gain ?? 0.6, t + (o.att ?? 0.012)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master!); osc.start(t); osc.stop(t + dur + 0.05);
}
function sweep(c: AudioContext, t: number, from: number, to: number, dur: number) {
  const osc = track(c.createOscillator()), f = c.createBiquadFilter(), g = c.createGain();
  osc.type = "sawtooth"; osc.frequency.value = 110; f.type = "lowpass"; f.Q.value = 2;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
  osc.connect(f); f.connect(g); g.connect(master!); osc.start(t); osc.stop(t + dur + 0.15);
}

// Times follow the PipelineLab animation: steps at 0 / .25 / .5 s and the result at .8 s.
const CUES: Record<Name, (c: AudioContext, t: number, k: number) => void> = {
  // Soft bloom for a click or tap on the name: a short band of air that rises and thins out, with three quiet partials.
  shimmer: (c, t, k) => {
    const len = Math.floor(c.sampleRate * 0.8), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = track(c.createBufferSource()), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; bp.type = "bandpass"; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(1500, t); bp.frequency.exponentialRampToValueAtTime(3600, t + 0.55);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.8 * k, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    src.connect(bp); bp.connect(g); g.connect(master!); src.start(t); src.stop(t + 0.8);
    pluck(c, t + 0.01, N.A5, { type: "sine", dur: 0.6, gain: 0.42 * k, att: 0.05 });
    pluck(c, t + 0.07, N.E5 * 2, { type: "sine", dur: 0.55, gain: 0.28 * k, att: 0.05 });
    pluck(c, t + 0.13, N.C6, { type: "sine", dur: 0.5, gain: 0.2 * k, att: 0.05 });
  },
  build: (c, t) => { [N.G3, N.C4, N.E4].forEach((f, i) => pluck(c, t + i * 0.25, f, { dur: 0.3, gain: 0.7 })); pluck(c, t + 0.8, N.C5, { dur: 0.5 }); pluck(c, t + 0.8, N.E5, { dur: 0.5, gain: 0.35 }); },
  test: (c, t) => { [N.E5, N.G5, N.A5].forEach((f, i) => pluck(c, t + i * 0.25, f, { type: "sine", dur: 0.18, gain: 0.5 })); pluck(c, t + 0.8, N.C6, { type: "sine", dur: 0.6, gain: 0.45 }); },
  deploy: (c, t) => { sweep(c, t, 300, 2400, 0.8); [N.C4, N.D4, N.E4, N.G4].forEach((f, i) => pluck(c, t + i * 0.2, f, { dur: 0.25, gain: 0.4 })); pluck(c, t + 0.8, N.G4, { dur: 0.7 }); pluck(c, t + 0.8, N.C5, { dur: 0.7, gain: 0.45 }); },
  observe: (c, t) => { [0, 0.35, 0.7].forEach((d, i) => pluck(c, t + d, N.A4, { type: "sine", dur: 0.7, gain: 0.5 - i * 0.14 })); pluck(c, t + 0.8, N.E5, { type: "sine", dur: 0.9, gain: 0.3 }); },
  start: (c, t) => { pluck(c, t, N.G4, { dur: 0.2, gain: 0.55 }); pluck(c, t + 0.11, N.C5, { dur: 0.35, gain: 0.55 }); },
  handoff: (c, t) => { pluck(c, t, N.G4, { type: "sine", dur: 0.18, gain: 0.5 }); pluck(c, t + 0.1, N.D5, { type: "sine", dur: 0.18, gain: 0.5 }); pluck(c, t + 0.2, N.G5, { type: "sine", dur: 0.3, gain: 0.5 }); },
  done: (c, t) => { [N.C5, N.G5, N.C6].forEach((f, i) => pluck(c, t + i * 0.14, f, { dur: 0.7, gain: 0.4 })); },
  scan: (c, t) => { const o = track(c.createOscillator()), g = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1320, t + 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8); o.connect(g); g.connect(master!); o.start(t); o.stop(t + 0.85); pluck(c, t + 0.75, N.E5, { type: "sine", dur: 0.25, gain: 0.3 }); },
  connect: (c, t) => { pluck(c, t, N.C5, { type: "square", dur: 0.07, gain: 0.22 }); pluck(c, t + 0.2, N.G5, { type: "square", dur: 0.07, gain: 0.22 }); pluck(c, t + 0.4, N.E5, { type: "square", dur: 0.07, gain: 0.22 }); pluck(c, t + 0.55, N.A5, { type: "triangle", dur: 0.3, gain: 0.35 }); },
  commit: (c, t) => { [N.C5, N.E5, N.G5].forEach((f, i) => pluck(c, t + i * 0.1, f, { dur: 0.5, gain: 0.45 })); pluck(c, t + 0.5, N.C6, { type: "sine", dur: 0.8, gain: 0.4 }); },
  ok: (c, t) => { pluck(c, t, N.C5, { dur: 0.2 }); pluck(c, t + 0.1, N.G5, { dur: 0.35 }); },
  bad: (c, t) => { pluck(c, t, N.A3, { dur: 0.35, gain: 0.5 }); pluck(c, t + 0.18, N.E3, { dur: 0.5, gain: 0.5 }); },
  win: (c, t) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => pluck(c, t + i * 0.12, f, { dur: 0.6, gain: 0.5 })); pluck(c, t + 0.5, N.E5, { dur: 1, gain: 0.25 }); pluck(c, t + 0.5, N.G5, { dur: 1, gain: 0.25 }); },
};

// Cursor voice: soft airy noise plus a quiet shimmer tone whose level and brightness follow pointer speed.
let voice: { g: GainNode; bp: BiquadFilterNode; tone: OscillatorNode; tone2: OscillatorNode; src: AudioBufferSourceNode; pan: StereoPannerNode | null } | null = null, release = 0, killer = 0;
function startVoice(c: AudioContext) {
  const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = track(c.createBufferSource()), bp = c.createBiquadFilter(), g = c.createGain(), tone = track(c.createOscillator()), tone2 = track(c.createOscillator()), tg = c.createGain();
  src.buffer = buf; src.loop = true; bp.type = "bandpass"; bp.Q.value = 1.4; bp.frequency.value = 2200;
  tone.type = "sine"; tone.frequency.value = N.A5; tone2.type = "sine"; tone2.frequency.value = N.E5 * 2.01; tg.gain.value = 0.05;
  g.gain.value = 0.0001;
  const pan = c.createStereoPanner ? c.createStereoPanner() : null;
  src.connect(bp); bp.connect(g); tone.connect(tg); tone2.connect(tg); tg.connect(g); if (pan) { g.connect(pan); pan.connect(master!); } else g.connect(master!);
  src.start(); tone.start(); tone2.start();
  voice = { g, bp, tone, tone2, src, pan };
}
function endVoice() {
  if (!voice) return;
  const v = voice; voice = null;
  for (const n of [v.src, v.tone, v.tone2]) { try { n.stop(); } catch { /* already stopped */ } }
}
function fadeVoice() {
  if (!voice || !ctx) return;
  voice.g.gain.cancelScheduledValues(ctx.currentTime); voice.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.22);
  clearTimeout(killer); killer = window.setTimeout(endVoice, 1600);
}

export const sfx = {
  get enabled() { return enabled; },
  // Called from a click, tap or key press: browsers allow audio from then on. Sound stays off until the first one.
  unlock() { enabled = true; try { const c = ensure(); return c.state === "running" ? Promise.resolve() : c.resume().then(flush).catch(() => {}); } catch { return Promise.resolve(); } },
  play(name: Name, strength = 1) {
    if (!enabled) return;
    try { whenRunning((c) => CUES[name](c, c.currentTime + 0.01, strength)); } catch { /* sound is optional and never blocks the page */ }
  },
  // Intensity 0..1 follows pointer speed; the voice fades itself shortly after the calls stop.
  touch(i: number, pan = 0) {
    if (!enabled || !ctx) return;
    if (ctx.state !== "running") { ctx.resume().catch(() => {}); return; }
    try {
      i = Math.max(0, Math.min(1, i));
      clearTimeout(killer);
      if (!voice) startVoice(ctx);
      const v = voice!, t = ctx.currentTime;
      v.g.gain.setTargetAtTime(0.4 + 1.2 * i ** 1.4, t, 0.09);
      v.bp.frequency.setTargetAtTime(1300 + i * 2800, t, 0.09);
      v.tone.frequency.setTargetAtTime(N.A5 * (1 + i * 0.35), t, 0.08);
      v.pan?.pan.setTargetAtTime(pan, t, 0.06);
      clearTimeout(release); release = window.setTimeout(fadeVoice, 160);
    } catch { /* ignore */ }
  },
  touchEnd() { clearTimeout(release); fadeVoice(); },
  // Silence every cue still sounding or scheduled, e.g. when a guided run is interrupted.
  stop() {
    clearTimeout(release); clearTimeout(killer); endVoice();
    for (const n of live) { try { n.stop(); } catch { /* not started or already stopped */ } }
    live.clear();
  },
};

// Page-level unlock on the first click, tap or key press anywhere. Runs in the capture phase, before any handler on the page.
for (const ev of ["pointerdown", "pointerup", "mousedown", "mouseup", "touchend", "click", "keydown"]) addEventListener(ev, () => { void sfx.unlock(); }, { capture: true, passive: true });

addEventListener("snk:speech", (e) => { speaking = !!(e as CustomEvent).detail; applyLevel(); });

// Navigation silences everything and parks the context; the next click, tap or key press resumes it through unlock().
document.addEventListener("astro:before-swap", () => { sfx.stop(); pending.length = 0; void ctx?.suspend().catch(() => {}); });
