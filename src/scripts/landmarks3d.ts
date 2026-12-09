import { LANDMARKS, TECH, type TechKind } from "../landmarks";
import type { Globe } from "./globe";

type V3 = [number, number, number];
const rad = Math.PI / 180;
const L: V3 = (() => { const v: V3 = [-0.62, 0.3, 0.72], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export type Hit = { id: string; x: number; y: number; r: number; top: number; kind: "landmark" | "tech"; title: string; sub: string };

// Surface frame in world space at a latitude and longitude.
const frame = (lat: number, lon: number) => {
  const la = lat * rad, lo = lon * rad;
  const up: V3 = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
  const east: V3 = [Math.cos(lo), 0, -Math.sin(lo)];
  const north: V3 = [-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)];
  return { up, east, north };
};

function glyph(ctx: CanvasRenderingContext2D, kind: TechKind, x: number, y: number, a: number, hi: boolean) {
  ctx.save(); ctx.globalAlpha = a * (hi ? 1 : 0.85); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 18);
  g.addColorStop(0, "rgba(118,226,194,.35)"); g.addColorStop(1, "rgba(118,226,194,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill();
  ctx.strokeStyle = hi ? "#F5F1E8" : "#76E2C2"; ctx.fillStyle = "rgba(12,16,24,.7)"; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (kind === "cloud") {
    ctx.beginPath(); ctx.moveTo(-8, 4); ctx.arc(-4.5, 0, 4.5, Math.PI * 0.55, Math.PI * 1.5); ctx.arc(1, -3, 5.2, Math.PI * 1.1, Math.PI * 1.95); ctx.arc(5.5, 1, 3.6, Math.PI * 1.5, Math.PI * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (kind === "pipeline") {
    for (const dx of [-8, 0, 8]) { ctx.beginPath(); ctx.roundRect(dx - 3, -3, 6, 6, 1.5); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-4.6, 0); ctx.lineTo(-3.4, 0); ctx.moveTo(3.4, 0); ctx.lineTo(4.6, 0); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.roundRect(-5, -5, 10, 10, 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (const p of [-2.5, 2.5]) { ctx.moveTo(p, -8); ctx.lineTo(p, -5); ctx.moveTo(p, 5); ctx.lineTo(p, 8); ctx.moveTo(-8, p); ctx.lineTo(-5, p); ctx.moveTo(5, p); ctx.lineTo(8, p); } ctx.stroke();
    ctx.fillStyle = "#76E2C2"; ctx.fillRect(-2, -2, 4, 4);
  }
  ctx.restore();
}

// Draws the landmark models (painter's algorithm, flat shading) and technology markers; returns hit targets.
export function drawWorld(ctx: CanvasRenderingContext2D, g: Globe, activeId: string | null): Hit[] {
  const hits: Hit[] = [];
  const R = g.radius, S = Math.max(0.082, 18 / R);
  const sx = (v: V3) => g.w / 2 + v[0] * R, sy = (v: V3) => g.h / 2 - v[1] * R;

  TECH.forEach((t) => {
    const f = frame(t.lat, t.lon), c = g.rot(f.up.map((q) => q * 1.035) as V3), vis = g.rot(f.up);
    if (vis[2] < 0.12) return;
    const a = Math.min(1, (vis[2] - 0.12) * 4), x = sx(c), y = sy(c);
    glyph(ctx, t.kind, x, y, a, activeId === t.id);
    hits.push({ id: t.id, x, y, r: 16, top: y - 14, kind: "tech", title: t.name, sub: t.note });
  });

  const order = LANDMARKS.map((m) => ({ m, f: frame(m.lat, m.lon) })).map((o) => ({ ...o, v: g.rot(o.f.up) })).filter((o) => o.v[2] > 0.1).sort((a, b) => a.v[2] - b.v[2]);
  for (const { m, f, v } of order) {
    const a = Math.min(1, (v[2] - 0.1) * 5), cx = sx(v), cy = sy(v);
    const uv = v, ev = g.rot(f.east), nv = g.rot(f.north);
    // Lean the model toward the camera so it reads as a building rather than a roof near the disc centre.
    const u = norm([uv[0], uv[1] + 1.35 * Math.max(0, uv[2]), uv[2]]);
    // The statue's arms must face the viewer; east-west arms would foreshorten to a pole near the limb.
    const ref: V3 = m.id.includes("christ") ? [1, 0, 0] : ev;
    let e = norm([ref[0] - dot(ref, u) * u[0], ref[1] - dot(ref, u) * u[1], ref[2] - dot(ref, u) * u[2]]);
    const n: V3 = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]];
    void nv;
    const hi = activeId === m.id;
    const day = Math.max(0, Math.min(1, dot(uv, L) * 1.6 + 0.45));

    ctx.save(); ctx.globalAlpha = a;
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * R * 2.2);
    halo.addColorStop(0, hi ? "rgba(245,241,232,.55)" : "rgba(245,241,232,.28)"); halo.addColorStop(1, "rgba(245,241,232,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.ellipse(cx, cy, S * R * 2.2, S * R * 1.5, 0, 0, 7); ctx.fill();

    const tf = m.faces.map((fc) => {
      const pts = fc.p.map((p) => {
        const o: V3 = [uv[0] + (e[0] * p[0] + n[0] * p[1] + u[0] * p[2]) * S, uv[1] + (e[1] * p[0] + n[1] * p[1] + u[1] * p[2]) * S, uv[2] + (e[2] * p[0] + n[2] * p[1] + u[2] * p[2]) * S];
        return o;
      });
      const nn: V3 = [e[0] * fc.n[0] + n[0] * fc.n[1] + u[0] * fc.n[2], e[1] * fc.n[0] + n[1] * fc.n[1] + u[1] * fc.n[2], e[2] * fc.n[0] + n[2] * fc.n[1] + u[2] * fc.n[2]];
      return { pts, nn, c: fc.c, z: pts.reduce((s, q) => s + q[2], 0) / pts.length };
    }).filter((q) => q.nn[2] > -0.02).sort((p, q) => p.z - q.z);

    let top = cy;
    for (const q of tf) {
      const lit = Math.max(0, dot(q.nn, L)), k = 0.34 + 0.8 * lit * (0.55 + 0.45 * day) + 0.14 * Math.max(0, q.nn[1]);
      ctx.fillStyle = `rgb(${Math.min(255, q.c[0] * k) | 0},${Math.min(255, q.c[1] * k) | 0},${Math.min(255, q.c[2] * k) | 0})`;
      ctx.strokeStyle = "rgba(10,14,24,.6)"; ctx.lineWidth = 0.7; ctx.lineJoin = "round";
      ctx.beginPath(); q.pts.forEach((p, i) => { const X = sx(p), Y = sy(p); top = Math.min(top, Y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    hits.push({ id: m.id, x: cx, y: cy - S * R * 0.8, r: Math.max(22, S * R * 1.7), top, kind: "landmark", title: m.name, sub: m.place });
  }
  return hits;
}
