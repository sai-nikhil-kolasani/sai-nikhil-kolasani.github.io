// Original chapter cues for the control room, synthesized with the Web Audio API.
// No audio files, no network requests. Each chapter has its own short rising motif.

const MOTIFS = [[57, 64, 69], [60, 67, 72], [62, 69, 74], [64, 71, 76]];
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export function createCues() {
  let ctx: AudioContext | null = null;
  return {
    play(i: number) {
      try {
        ctx ??= new AudioContext();
        ctx.resume?.();
        const t = ctx.currentTime + 0.02, out = ctx.createGain();
        out.gain.value = 0.16; out.connect(ctx.destination);
        MOTIFS[i % MOTIFS.length].forEach((m, k) => {
          const o = ctx!.createOscillator(), g = ctx!.createGain(), s = t + k * 0.1;
          o.type = k === 2 ? "sine" : "triangle"; o.frequency.setValueAtTime(hz(m), s);
          g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.6, s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.5);
          o.connect(g); g.connect(out); o.start(s); o.stop(s + 0.55);
        });
        const n = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.4), ctx.sampleRate), d = n.getChannelData(0);
        for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length);
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
        src.buffer = n; f.type = "bandpass"; f.Q.value = 1.4; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.38);
        ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.25, t + 0.12); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        src.connect(f); f.connect(ng); ng.connect(out); src.start(t);
        return true;
      } catch { return false; }
    },
  };
}
