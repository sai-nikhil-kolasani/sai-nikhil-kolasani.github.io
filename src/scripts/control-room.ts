// Original DevOps control room: a tiny 3D projection (yaw, pitch, perspective) drawn on a 2D canvas.
// The same scene data also renders the static poster that shows before any script runs.

export type V3 = [number, number, number];
export type Box = { c: V3; s: V3; col: string; grp: string; screen?: "front" | "top"; glow?: string };
export type Cam = { yaw: number; pitch: number; scale: number; cx: number; cy: number };

export const TINT = ["#B8AAFF", "#76E2C2", "#8CC4FF", "#FFC48A"];
// Which parts of the scene each chapter lights up, and the route its pulse follows.
export const CHAPTER_GROUPS = [["desk", "person", "source"], ["source", "build", "test"], ["test", "deploy", "k8s"], ["cloud", "k8s", "desk"]];
export const ROUTES: V3[][] = [
  [[-8, 1.3, 3.2], [-6.4, 0.3, 0.6], [-4.6, 0.3, 0.6], [-4.6, 1.9, -1.2]],
  [[-4.6, 0.3, 0.6], [-1.4, 0.3, 0.6], [1.8, 0.3, 0.6]],
  [[1.8, 0.3, 0.6], [5, 0.3, 0.6], [8.4, 0.3, 0.6], [8.4, 1.4, -1]],
  [[8.4, 3.7, -1.4], [8.4, 0.3, 2], [-7, 0.3, 2], [-8, 1.3, 3.2]],
];
const STAGE_COL: Record<string, string> = { source: "#B8AAFF", build: "#F5B14C", test: "#76E2C2", deploy: "#8CC4FF" };
export const BOXES: Box[] = [
  { c: [-8, 0, 3], s: [3.2, 0.9, 1.6], col: "#8a6d4a", grp: "desk" },
  { c: [-8.9, 0.9, 2.6], s: [0.3, 0.9, 0.3], col: "#36466a", grp: "desk" },
  { c: [-8, 1.3, 2.5], s: [1.9, 1.15, 0.12], col: "#0C1018", grp: "desk", screen: "front", glow: "#76E2C2" },
  { c: [-8, 0, 4.5], s: [0.9, 0.5, 0.9], col: "#36466a", grp: "person" },
  { c: [-8, 0.5, 4.5], s: [0.9, 1.05, 0.55], col: "#B8AAFF", grp: "person" },
  { c: [-8, 1.15, 3.85], s: [0.28, 0.28, 0.9], col: "#B8AAFF", grp: "person" },
  { c: [-8, 1.38, 3.45], s: [0.95, 0.07, 0.65], col: "#1b2840", grp: "person", screen: "top", glow: "#B8AAFF" },
  { c: [-4.6, 0, -1.2], s: [2.2, 1.7, 1.8], col: "#2c4a7a", grp: "source", screen: "front", glow: STAGE_COL.source },
  { c: [-1.4, 0, -1.2], s: [2.2, 1.7, 1.8], col: "#4a4a3a", grp: "build", screen: "front", glow: STAGE_COL.build },
  { c: [1.8, 0, -1.2], s: [2.2, 1.7, 1.8], col: "#2f5a5a", grp: "test", screen: "front", glow: STAGE_COL.test },
  { c: [5, 0, -1.2], s: [2.2, 1.7, 1.8], col: "#3a4f86", grp: "deploy", screen: "front", glow: STAGE_COL.deploy },
  { c: [0.9, 0, 0.6], s: [16, 0.14, 0.7], col: "#1b2a4a", grp: "belt" },
  { c: [8.5, 0, -1], s: [3.4, 0.16, 3], col: "#1b2a4a", grp: "k8s" },
  { c: [7.7, 0.16, -1.7], s: [0.85, 0.85, 0.85], col: "#326CE5", grp: "k8s" },
  { c: [8.7, 0.16, -1.7], s: [0.85, 0.85, 0.85], col: "#3f7bf0", grp: "k8s" },
  { c: [7.2, 0.16, -0.6], s: [0.85, 0.85, 0.85], col: "#2a5fcf", grp: "k8s" },
  { c: [8.2, 0.16, -0.6], s: [0.85, 0.85, 0.85], col: "#326CE5", grp: "k8s" },
  { c: [9.2, 0.16, -0.6], s: [0.85, 0.85, 0.85], col: "#3f7bf0", grp: "k8s" },
];
export const LABELS: { t: string; p: V3; grp: string }[] = [
  { t: "Source", p: [-4.6, 2.35, -1.2], grp: "source" },
  { t: "Build", p: [-1.4, 2.35, -1.2], grp: "build" },
  { t: "Test", p: [1.8, 2.35, -1.2], grp: "test" },
  { t: "Deploy", p: [4.6, 2.35, -1.2], grp: "deploy" },
  { t: "Kubernetes", p: [8.8, 0.2, 1.6], grp: "k8s" },
  { t: "Cloud", p: [8.5, 4.85, -1.4], grp: "cloud" },
  { t: "Workstation", p: [-6.6, 3.0, 2.5], grp: "desk" },
];
export const CLOUD: V3 = [8.5, 3.7, -1.4];
export const HEAD: V3 = [-8, 1.95, 4.5];

export function proj(cam: Cam, [x, y, z]: V3): [number, number, number] {
  const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), rx = x * c - z * s, rz = x * s + z * c;
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), ry = y * cp - rz * sp, d = rz * cp + y * sp, k = 46 / (46 - d);
  return [cam.cx + rx * cam.scale * k, cam.cy - ry * cam.scale * k, d];
}
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const shade = (h: string, k: number) => `rgb(${hex(h).map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join(",")})`;

type Face = { pts: [number, number][]; k: number; kind: string };
export function faces(cam: Cam, b: Box): Face[] {
  const [x, y, z] = b.c, [w, h, d] = b.s, x0 = x - w / 2, x1 = x + w / 2, y0 = y, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2;
  const defs: [V3[], number, string][] = [
    [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], 1, "front"],
    [[[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], 0.7, "back"],
    [[[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], 0.78, "right"],
    [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], 0.88, "left"],
    [[[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], 1.28, "top"],
  ];
  const out: Face[] = [];
  for (const [vs, k, kind] of defs) {
    const pts = vs.map((v) => proj(cam, v)), p2 = pts.map((p) => [p[0], p[1]] as [number, number]);
    let a = 0; for (let i = 0; i < 4; i++) { const p = p2[i], q = p2[(i + 1) % 4]; a += p[0] * q[1] - q[0] * p[1]; }
    if (a < 0) out.push({ pts: p2, k, kind });
  }
  return out;
}
const inset = (pts: [number, number][], f: number) => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / 4, cy = pts.reduce((s, p) => s + p[1], 0) / 4;
  return pts.map((p) => [p[0] + (cx - p[0]) * f, p[1] + (cy - p[1]) * f] as [number, number]);
};
const path = (c: CanvasRenderingContext2D, pts: [number, number][]) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };

export const camFor = (W: number, H: number, yaw: number, pitch = 0.5): Cam => {
  const scale = Math.min(W / 24, H / 8.8);
  return { yaw, pitch, scale, cx: W / 2 - 0.2 * scale, cy: H * 0.64 };
};

// Static poster: the same scene as plain SVG, shown immediately and kept for reduced motion.
export function staticSvg(W = 640, H = 400): string {
  const cam = camFor(W, H, -0.36);
  const parts: string[] = [];
  const fl: V3[] = [[-11, 0, -4], [11, 0, -4], [11, 0, 6.4], [-11, 0, 6.4]];
  parts.push(`<polygon points="${fl.map((v) => proj(cam, v).slice(0, 2).map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="#101a2e" stroke="#1f3050"/>`);
  const items = BOXES.map((b) => ({ b, d: proj(cam, b.c)[2] })).sort((a, b) => a.d - b.d);
  const rt = ROUTES.map((r, i) => `<polyline class="cr-r cr-r-${i}" points="${r.map((v) => proj(cam, v).slice(0, 2).map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${TINT[i]}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`);
  for (const { b } of items) {
    for (const f of faces(cam, b)) {
      parts.push(`<polygon points="${f.pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="${shade(b.col, f.k)}"/>`);
      if (b.screen === f.kind && b.glow) parts.push(`<polygon points="${inset(f.pts, 0.14).map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ")}" fill="${b.glow}" opacity=".8"/>`);
    }
  }
  const h = proj(cam, HEAD), cl = proj(cam, CLOUD), r = cam.scale * 0.34;
  parts.push(`<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#e0a77f"/>`);
  for (const [dx, dy, k] of [[-0.9, 0.1, 0.7], [0, 0.35, 0.95], [0.9, 0.1, 0.7]]) parts.push(`<circle cx="${(cl[0] + dx * cam.scale * 0.8).toFixed(1)}" cy="${(cl[1] - dy * cam.scale * 0.5).toFixed(1)}" r="${(cam.scale * k).toFixed(1)}" fill="#d9e6ff" opacity=".9"/>`);
  parts.push(...rt);
  for (const l of LABELS) {
    const p = proj(cam, l.p), w = l.t.length * 7.4 + 16;
    parts.push(`<g class="cr-lab"><rect x="${(p[0] - w / 2).toFixed(1)}" y="${(p[1] - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11" fill="rgba(12,16,24,.92)" stroke="#76E2C2"/><text x="${p[0].toFixed(1)}" y="${(p[1] + 4.5).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#F5F1E8" font-family="Inter,system-ui,sans-serif">${l.t}</text></g>`);
  }
  return parts.join("");
}

export type Room = { setHover(i: number): void; pulse(i: number): void; setActive(v: boolean): void; resize(): void };

export function createRoom(canvas: HTMLCanvasElement, reduced: boolean): Room | null {
  const c = canvas.getContext("2d");
  if (!c) return null;
  let W = 0, H = 0, dpr = 1, raf = 0, active = false, hover = -1, px = 0, py = 0, tpx = 0, tpy = 0;
  const hl = [0, 0, 0, 0];
  const pulses: { i: number; t0: number }[] = [];
  const route = (i: number, cam: Cam) => ROUTES[i].map((v) => proj(cam, v));
  const along = (pts: [number, number, number][], u: number): [number, number] => {
    const seg = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1])), tot = seg.reduce((a, b) => a + b, 0);
    let d = Math.min(1, Math.max(0, u)) * tot;
    for (let k = 0; k < seg.length; k++) { if (d <= seg[k] || k === seg.length - 1) { const f = seg[k] ? d / seg[k] : 0; return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]; } d -= seg[k]; }
    return [pts[0][0], pts[0][1]];
  };
  const resize = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  };
  const lit = (grp: string) => Math.max(0, ...CHAPTER_GROUPS.map((g, i) => (g.includes(grp) ? hl[i] : 0)));
  const tintOf = (grp: string) => TINT[CHAPTER_GROUPS.findIndex((g, i) => g.includes(grp) && hl[i] > 0.05)] || "#76E2C2";

  function frame(now: number) {
    raf = 0; if (!active) return;
    const t = now / 1000;
    px += (tpx - px) * 0.06; py += (tpy - py) * 0.06;
    for (let i = 0; i < 4; i++) { const tg = hover === i ? 1 : 0; hl[i] += (tg - hl[i]) * 0.14; }
    const live = pulses.filter((p) => now - p.t0 < 1100); pulses.length = 0; pulses.push(...live);
    for (const p of pulses) hl[p.i] = Math.max(hl[p.i], 1 - (now - p.t0) / 1100);
    c!.setTransform(dpr, 0, 0, dpr, 0, 0); c!.clearRect(0, 0, W, H);
    const mob = W < 520, cam = camFor(W, H, (mob ? -0.3 : -0.38) + px * 0.22 + Math.sin(t * 0.25) * 0.04, 0.5 + py * 0.06);
    // floor and grid
    const P = (x: number, z: number) => proj(cam, [x, 0, z]);
    const fp = [P(-11, -4), P(11, -4), P(11, 6.4), P(-11, 6.4)];
    c!.beginPath(); fp.forEach((p, i) => (i ? c!.lineTo(p[0], p[1]) : c!.moveTo(p[0], p[1]))); c!.closePath(); c!.fillStyle = "rgba(16,26,46,.92)"; c!.fill(); c!.strokeStyle = "#1f3050"; c!.lineWidth = 1; c!.stroke();
    c!.strokeStyle = "rgba(118,226,194,.10)";
    for (let x = -10; x <= 10; x += 2) { const a = P(x, -4), b = P(x, 6.4); c!.beginPath(); c!.moveTo(a[0], a[1]); c!.lineTo(b[0], b[1]); c!.stroke(); }
    for (let z = -4; z <= 6; z += 2) { const a = P(-11, z), b = P(11, z); c!.beginPath(); c!.moveTo(a[0], a[1]); c!.lineTo(b[0], b[1]); c!.stroke(); }
    // routes under the objects, faint until highlighted
    for (let i = 0; i < 4; i++) {
      const pts = route(i, cam); c!.save(); c!.lineJoin = "round"; c!.lineCap = "round";
      c!.beginPath(); pts.forEach((p, k) => (k ? c!.lineTo(p[0], p[1]) : c!.moveTo(p[0], p[1])));
      c!.strokeStyle = TINT[i]; c!.globalAlpha = 0.1 + 0.9 * hl[i]; c!.lineWidth = 2 + 3 * hl[i]; c!.shadowColor = TINT[i]; c!.shadowBlur = 16 * hl[i];
      if (hl[i] > 0.05) c!.setLineDash([10, 8]), (c!.lineDashOffset = -t * 40);
      c!.stroke(); c!.restore();
    }
    type Item = { d: number; draw: () => void };
    const items: Item[] = [];
    for (const b of BOXES) {
      items.push({ d: proj(cam, b.c)[2], draw: () => {
        const L = lit(b.grp);
        for (const f of faces(cam, b)) {
          path(c!, f.pts); c!.fillStyle = shade(b.col, f.k); c!.fill();
          if (b.screen === f.kind && b.glow) { path(c!, inset(f.pts, 0.14)); c!.globalAlpha = 0.55 + 0.25 * Math.sin(t * 2 + b.c[0]) + 0.2 * L; c!.fillStyle = b.glow; c!.fill(); c!.globalAlpha = 1; }
          if (L > 0.05 && (f.kind === "top" || f.kind === "front")) { path(c!, f.pts); c!.strokeStyle = tintOf(b.grp); c!.globalAlpha = L; c!.lineWidth = 2; c!.shadowColor = tintOf(b.grp); c!.shadowBlur = 14; c!.stroke(); c!.shadowBlur = 0; c!.globalAlpha = 1; }
        }
      } });
    }
    const hd = proj(cam, HEAD), bob = Math.sin(t * 2) * 0.02 * cam.scale;
    items.push({ d: hd[2], draw: () => {
      const r = cam.scale * 0.34; c!.beginPath(); c!.arc(hd[0], hd[1] + bob, r, 0, 7); c!.fillStyle = "#e0a77f"; c!.fill();
      c!.beginPath(); c!.arc(hd[0], hd[1] + bob - r * 0.25, r, Math.PI * 1.05, Math.PI * 1.95); c!.fillStyle = "#2b1f1a"; c!.fill();
    } });
    const cl = proj(cam, CLOUD);
    items.push({ d: cl[2], draw: () => {
      const L = lit("cloud"), fy = Math.sin(t * 1.2) * 0.05 * cam.scale; c!.save(); c!.shadowColor = L > 0.05 ? tintOf("cloud") : "#8CC4FF"; c!.shadowBlur = 10 + 20 * L; c!.fillStyle = "#d9e6ff";
      for (const [dx, dy, k] of [[-0.9, 0.1, 0.7], [0, 0.35, 0.95], [0.9, 0.1, 0.7]]) { c!.beginPath(); c!.arc(cl[0] + dx * cam.scale * 0.8, cl[1] - dy * cam.scale * 0.5 + fy, cam.scale * k, 0, 7); c!.fill(); }
      c!.restore();
      c!.setLineDash([4, 5]); c!.strokeStyle = "rgba(140,196,255,.7)"; c!.lineWidth = 1.5;
      for (const x of [7.7, 8.5, 9.3]) { const a = proj(cam, [x, 3.0, -1.4]), b = proj(cam, [x, 1.1, -1.2]); c!.beginPath(); c!.moveTo(a[0], a[1]); c!.lineTo(b[0], b[1]); c!.lineDashOffset = -t * 20; c!.stroke(); }
      c!.setLineDash([]);
    } });
    // data packets rolling down the conveyor
    for (let k = 0; k < 4; k++) {
      const x = -6.4 + ((t * 2.2 + k * 4) % 15.4), col = x < -3 ? "#B8AAFF" : x < 0.2 ? "#F5B14C" : x < 3.4 ? "#76E2C2" : "#8CC4FF";
      const pk: Box = { c: [x, 0.14, 0.6], s: [0.5, 0.4, 0.4], col, grp: "belt" };
      items.push({ d: proj(cam, pk.c)[2], draw: () => faces(cam, pk).forEach((f) => { path(c!, f.pts); c!.fillStyle = shade(col, f.k * 0.85); c!.fill(); }) });
    }
    items.sort((a, b) => a.d - b.d).forEach((i) => i.draw());
    // pulses travelling along the selected route
    for (const p of pulses) {
      const u = Math.min(1, (now - p.t0) / 800), pts = route(p.i, cam);
      for (let k = 0; k < 6; k++) { const q = along(pts, u - k * 0.035); c!.beginPath(); c!.arc(q[0], q[1], Math.max(1, 6 - k), 0, 7); c!.fillStyle = k ? TINT[p.i] : "#F5F1E8"; c!.globalAlpha = 1 - k * 0.15; c!.shadowColor = TINT[p.i]; c!.shadowBlur = 14; c!.fill(); }
      c!.globalAlpha = 1; c!.shadowBlur = 0;
    }
    // labels stay in screen space so they remain readable at every angle
    const fs = Math.max(11, Math.min(14.5, cam.scale * 0.72));
    c!.font = `700 ${fs}px Inter, system-ui, sans-serif`; c!.textBaseline = "middle";
    for (const l of LABELS) {
      const p = proj(cam, l.p), w = c!.measureText(l.t).width + 16, h = fs + 9, L = lit(l.grp);
      c!.beginPath(); c!.roundRect(p[0] - w / 2, p[1] - h / 2, w, h, h / 2); c!.fillStyle = "rgba(12,16,24,.92)"; c!.fill();
      c!.strokeStyle = L > 0.05 ? tintOf(l.grp) : "#76E2C2"; c!.lineWidth = L > 0.05 ? 2 : 1; c!.stroke();
      c!.fillStyle = "#F5F1E8"; c!.textAlign = "center"; c!.fillText(l.t, p[0], p[1] + 0.5);
    }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && active) raf = requestAnimationFrame(frame); };
  resize();
  if (!reduced) addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect(); if (!r.width || e.pointerType === "touch") return;
    tpx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)); tpy = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
  }, { passive: true });
  return {
    setHover(i) { hover = i; kick(); },
    pulse(i) { pulses.push({ i, t0: performance.now() }); kick(); },
    setActive(v) { active = v; if (v) kick(); },
    resize,
  };
}
