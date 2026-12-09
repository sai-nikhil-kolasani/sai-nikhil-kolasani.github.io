// Original instrumental score for the career journey, synthesized in the browser with the Web Audio API.
// No audio files, no network requests, no samples: every note below is composed for this site.
// Layers fade in with journey progress: curious pads (ANU), pulse and bass (Valdel, Synchrony),
// open shimmer (flight), a brighter major lead (CEI). One continuous loop, never restarted between chapters.

const BPM = 84, STEP = 60 / BPM / 2, BAR = STEP * 8;
const MINOR = [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]];
const MAJOR = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const sm = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createMusic() {
  let ctx: AudioContext | null = null, master!: GainNode, verb!: GainNode, dly!: GainNode, noise!: AudioBuffer;
  let timer = 0, nextT = 0, step = 0, bar = 0;
  let on = false, active = false, ducked = false, p = 0;
  const level = 0.9;

  const target = () => (on && active ? level * (ducked ? 0.3 : 1) : 0);
  const apply = () => { if (ctx) master.gain.setTargetAtTime(target(), ctx.currentTime, ducked ? 0.15 : 0.5); };

  function build() {
    ctx = new AudioContext();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.connect(master);
    const rate = ctx.sampleRate, len = Math.floor(rate * 2.4), ir = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const conv = ctx.createConvolver(); conv.buffer = ir; verb = ctx.createGain(); verb.gain.value = 0.5; verb.connect(conv); conv.connect(comp);
    const delay = ctx.createDelay(1); delay.delayTime.value = STEP * 3; const fb = ctx.createGain(); fb.gain.value = 0.33;
    dly = ctx.createGain(); dly.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(comp); delay.connect(verb);
    (master as unknown as { dry: AudioNode }).dry = comp;
    noise = ctx.createBuffer(1, rate, rate); const nd = noise.getChannelData(0); for (let i = 0; i < rate; i++) nd[i] = Math.random() * 2 - 1;
  }
  const dry = () => (master as unknown as { dry: AudioNode }).dry;

  function tone(type: OscillatorType, f: number, t: number, dur: number, peak: number, atk: number, rel: number, cutoff: number, sends: { dry?: number; verb?: number; dly?: number }) {
    const c = ctx!, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = type; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + atk); g.gain.setTargetAtTime(0.0001, t + Math.max(atk, dur), rel / 3);
    o.connect(lp); lp.connect(g);
    if (sends.dry) { const d = c.createGain(); d.gain.value = sends.dry; g.connect(d); d.connect(dry()); }
    if (sends.verb) { const v = c.createGain(); v.gain.value = sends.verb; g.connect(v); v.connect(verb); }
    if (sends.dly) { const v = c.createGain(); v.gain.value = sends.dly; g.connect(v); v.connect(dly); }
    o.start(t); o.stop(t + dur + rel + 0.2);
  }
  function kick(t: number, v: number) {
    const c = ctx!, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); o.connect(g); g.connect(dry()); o.start(t); o.stop(t + 0.3);
  }
  function hat(t: number, v: number) {
    const c = ctx!, s = c.createBufferSource(), g = c.createGain(), hp = c.createBiquadFilter(); s.buffer = noise; hp.type = "highpass"; hp.frequency.value = 7000;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); s.connect(hp); hp.connect(g); g.connect(dry()); s.start(t, Math.random() * 0.5, 0.08);
  }

  function schedule(t: number) {
    const major = p >= 0.8, chords = major ? MAJOR : MINOR, ch = chords[bar % 4];
    const aArp = sm(p, 0.02, 0.1), aPulse = sm(p, 0.1, 0.2), aAir = sm(p, 0.2, 0.3), aLead = sm(p, 0.78, 0.86);
    const bright = 700 + 2400 * sm(p, 0.05, 0.9);
    if (step === 0) {
      ch.forEach((m, i) => { tone("sawtooth", hz(m - 12 + (i === 0 ? -12 : 0)), t, BAR * 0.95, 0.028 + 0.02 * aPulse + 0.02 * aLead, 1.4, 1.6, bright * 0.8, { dry: 0.7, verb: 0.55 }); tone("triangle", hz(m), t, BAR * 0.95, 0.03, 1.2, 1.6, bright, { dry: 0.6, verb: 0.5 }); });
      if (aAir > 0.05 && bar % 2 === 0) tone("sine", hz(ch[2] + 24), t, BAR * 1.7, 0.05 * aAir, 1.1, 2.8, 5000, { dry: 0.3, verb: 1, dly: 0.5 });
    }
    if (aArp > 0.02) {
      const pat = [0, 1, 2, 1, 2, 1, 0, 1], n = ch[pat[step]] + 12 + (step === 6 ? 12 : 0);
      tone("triangle", hz(n), t, 0.12, 0.05 * aArp, 0.01, 0.5, 3200, { dry: 0.8, dly: 0.5 });
    }
    if (aPulse > 0.02) {
      if (step % 4 === 0) tone("sine", hz(ch[0] - 24), t, STEP * 3, 0.16 * aPulse, 0.02, 0.5, 400, { dry: 1 });
      if (step % 2 === 0) kick(t, 0.2 * aPulse);
      if (step % 2 === 1 && p > 0.17) hat(t, 0.03 * aPulse);
    }
    if (aLead > 0.02 && step % 2 === 0) {
      const seq = [0, 1, 2, 1, 2, 3, 2, 1].map((i) => i); const idx = seq[step] % 4, note = idx === 3 ? ch[0] + 24 : ch[idx] + 12;
      tone("sawtooth", hz(note), t, STEP * 1.6, 0.045 * aLead, 0.02, 0.7, 2600, { dry: 0.7, verb: 0.6, dly: 0.4 });
    }
  }

  function tick() {
    if (!ctx || ctx.state !== "running") return;
    while (nextT < ctx.currentTime + 0.4) {
      if (nextT < ctx.currentTime - 0.1) nextT = ctx.currentTime + 0.05;
      schedule(nextT); nextT += STEP; step = (step + 1) % 8; if (step === 0) bar++;
    }
  }

  async function setOn(v: boolean) {
    on = v;
    if (v) {
      if (!ctx) build();
      await ctx!.resume(); nextT = ctx!.currentTime + 0.1; step = 0; bar = 0;
      if (!timer) timer = window.setInterval(tick, 90);
    } else if (timer) { clearInterval(timer); timer = 0; }
    apply();
    if (!v && ctx) setTimeout(() => { if (!on) ctx!.suspend(); }, 900);
  }
  return {
    setOn,
    get on() { return on; },
    setActive(v: boolean) {
      if (v === active) return; active = v; apply();
      if (!ctx || !on) return;
      if (v) { ctx.resume().then(() => { nextT = ctx!.currentTime + 0.05; }); if (!timer) timer = window.setInterval(tick, 90); }
      else setTimeout(() => { if (!active && ctx) ctx.suspend(); }, 900);
    },
    setDuck(v: boolean) { ducked = v; apply(); },
    setProgress(x: number) { p = x; },
    // Exposed for verification only: how loud the master bus currently is.
    get gain() { return ctx ? master.gain.value : 0; },
    get state() { return ctx ? ctx.state : "none"; },
  };
}
