// Original low-poly landmark models, written for this site. No third-party assets.
// Local frame: x = east, y = north, z = up. A footprint of about 2 units spans each model.
export type V3 = [number, number, number];
export type Face = { p: V3[]; n: V3; c: [number, number, number] };
export type Landmark = { id: string; name: string; place: string; lat: number; lon: number; faces: Face[] };

type Poly = [number, number][];
const rgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

const ngon = (n: number, r: number, rotDeg = 0, sx = 1, sy = 1): Poly =>
  Array.from({ length: n }, (_, i) => { const a = ((i / n) * 360 + rotDeg) * Math.PI / 180; return [Math.cos(a) * r * sx, Math.sin(a) * r * sy] as [number, number]; });
const rect = (w: number, d: number): Poly => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
const place = (poly: Poly, ox: number, oy: number, rotDeg = 0): Poly => {
  const a = rotDeg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return poly.map(([x, y]) => [ox + x * c - y * s, oy + x * s + y * c]);
};

// Convex solid from a polygon footprint, extruded from z0 to z1 and tapered by k at the top (k = 0 is a pyramid).
function solid(poly: Poly, z0: number, z1: number, k: number, color: string): Face[] {
  const c = rgb(color);
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const bot: V3[] = poly.map(([x, y]) => [x, y, z0]);
  const top: V3[] = poly.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k, z1]);
  const centre: V3 = [cx, cy, (z0 + z1) / 2];
  const raw: V3[][] = [];
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length;
    raw.push(k > 0 ? [bot[i], bot[j], top[j], top[i]] : [bot[i], bot[j], top[0]]);
  }
  if (k > 0) raw.push(top);
  return raw.map((p) => {
    let n = unit(cross(sub(p[1], p[0]), sub(p[2], p[0])));
    const fc: V3 = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length, p.reduce((s, q) => s + q[2], 0) / p.length];
    if (dot(n, sub(fc, centre)) < 0) n = [-n[0], -n[1], -n[2]];
    return { p, n, c };
  });
}
const box = (cx: number, cy: number, z0: number, w: number, d: number, h: number, color: string, rot = 0) => solid(place(rect(w, d), cx, cy, rot), z0, z0 + h, 1, color);
const cyl = (n: number, cx: number, cy: number, z0: number, r0: number, r1: number, h: number, color: string) => solid(place(ngon(n, r0), cx, cy), z0, z0 + h, r0 ? r1 / r0 : 0, color);

function taj(): Face[] {
  const f: Face[] = [...box(0, 0, 0, 2.1, 2.1, 0.16, "#E9E2D2"), ...box(0, 0, 0.16, 1.05, 1.05, 0.56, "#F4F0E6")];
  f.push(...cyl(10, 0, 0, 0.72, 0.3, 0.3, 0.1, "#EDE7DA"), ...cyl(12, 0, 0, 0.82, 0.42, 0.38, 0.1, "#F8F5EE"), ...cyl(12, 0, 0, 0.92, 0.38, 0.24, 0.12, "#F8F5EE"), ...cyl(12, 0, 0, 1.04, 0.24, 0.05, 0.14, "#F8F5EE"), ...cyl(4, 0, 0, 1.18, 0.03, 0, 0.22, "#E7C873"));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    f.push(...cyl(6, sx * 0.42, sy * 0.42, 0.72, 0.1, 0.09, 0.1, "#EDE7DA"), ...cyl(6, sx * 0.42, sy * 0.42, 0.82, 0.12, 0, 0.14, "#F8F5EE"));
    f.push(...cyl(8, sx * 0.93, sy * 0.93, 0.16, 0.08, 0.065, 0.95, "#F1ECE0"), ...cyl(8, sx * 0.93, sy * 0.93, 1.11, 0.1, 0, 0.12, "#F8F5EE"));
  }
  f.push(...box(0, -0.54, 0.16, 0.44, 0.06, 0.46, "#C9C3B4"));
  return f;
}

function wall(): Face[] {
  const f: Face[] = solid(ngon(6, 1.25, 10, 1, 0.78), 0, 0.1, 0.95, "#6E8A5C");
  const pts: Poly = [[-1.05, -0.35], [-0.5, -0.05], [-0.05, -0.3], [0.45, 0.2], [0.95, 0.05]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    f.push(...box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.1, len + 0.1, 0.16, 0.26, "#D5C3A5", ang), ...box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.36, len, 0.1, 0.05, "#B9A486", ang));
  }
  for (const [x, y] of [pts[1], pts[3], pts[0], pts[4]]) f.push(...box(x, y, 0.1, 0.34, 0.34, 0.5, "#C7B08E"), ...box(x, y, 0.6, 0.4, 0.4, 0.07, "#A68E6D"));
  return f;
}

function petra(): Face[] {
  const f: Face[] = [...box(0, 0.35, 0, 2, 0.7, 1.35, "#B86C4E"), ...box(0, -0.05, 0, 1.3, 0.3, 0.95, "#D98F6C")];
  for (const x of [-0.46, -0.15, 0.15, 0.46]) f.push(...box(x, -0.24, 0, 0.1, 0.1, 0.72, "#EBB08C"));
  f.push(...box(0, -0.08, 0.95, 1.4, 0.34, 0.08, "#E7A27D"), ...cyl(8, 0, -0.06, 1.03, 0.3, 0.26, 0.3, "#E0996F"), ...cyl(8, 0, -0.06, 1.33, 0.28, 0, 0.16, "#EBB08C"));
  f.push(...box(0, -0.26, 0, 0.26, 0.1, 0.38, "#7A3F2D"));
  return f;
}

function colosseum(): Face[] {
  const f: Face[] = solid(ngon(20, 0.95, 0, 1.2, 0.95), 0, 0.05, 1, "#8D7456");
  const n = 22, rx = 1.1, ry = 0.88;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI, am = (a0 + a1) / 2;
    const p0 = [Math.cos(a0) * rx, Math.sin(a0) * ry], p1 = [Math.cos(a1) * rx, Math.sin(a1) * ry];
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.04, ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI;
    const broken = Math.sin(am) > 0.55 && Math.cos(am) > -0.2 && Math.cos(am) < 0.75;
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
    f.push(...box(mx, my, 0.05, len, 0.2, broken ? 0.28 : 0.3, "#D9C7A0", ang));
    f.push(...box(mx, my, 0.35, len, 0.2, broken ? 0.1 : 0.28, "#C9B48A", ang));
    if (!broken) f.push(...box(mx, my, 0.63, len, 0.2, 0.2, "#D9C7A0", ang));
  }
  return f;
}

function chichen(): Face[] {
  const f: Face[] = [];
  [[2.1, "#9C9F8A"], [1.78, "#B0B39D"], [1.46, "#9C9F8A"], [1.14, "#B0B39D"], [0.82, "#9C9F8A"]].forEach(([w, c], i) => f.push(...box(0, 0, i * 0.2, w as number, w as number, 0.2, c as string)));
  f.push(...box(0, 0, 1, 0.5, 0.5, 0.3, "#C9CBB6"), ...box(0, 0, 1.3, 0.58, 0.58, 0.07, "#8C8F7B"), ...box(0, -0.27, 1.02, 0.18, 0.05, 0.2, "#4E5244"));
  f.push(...box(0, -0.78, 0, 0.3, 0.52, 0.12, "#D7D9C4"), ...box(0, -0.62, 0.12, 0.3, 0.3, 0.1, "#D7D9C4"));
  return f;
}

function machu(): Face[] {
  const f: Face[] = solid(ngon(7, 1.15, 12, 1.05, 0.85), 0, 0.22, 0.88, "#6A9B5F");
  f.push(...solid(ngon(7, 0.92, 12, 1.05, 0.8), 0.22, 0.42, 0.88, "#7BAA6B"), ...solid(ngon(7, 0.7, 12, 1, 0.75), 0.42, 0.6, 0.88, "#8CB679"));
  const peak = solid(place(ngon(6, 0.5, 20), 0.55, 0.65), 0, 1.5, 0.08, "#3F6B4C");
  const out: Face[] = [...f, ...peak];
  for (const [x, y, z] of [[-0.35, -0.2, 0.6], [-0.05, -0.35, 0.6], [-0.5, 0.15, 0.42], [0.1, -0.05, 0.6]] as V3[]) out.push(...box(x, y, z, 0.26, 0.2, 0.14, "#E3D7BE"), ...solid(place(rect(0.3, 0.24), x, y), z + 0.14, z + 0.24, 0.35, "#B58C5A"));
  return out;
}

function christ(): Face[] {
  const f: Face[] = solid(ngon(10, 1.15, 0, 1, 1), 0, 0.6, 0.22, "#5E7F69");
  f.push(...box(0, 0, 0.6, 0.46, 0.46, 0.34, "#D8D4CA"), ...cyl(8, 0, 0, 0.94, 0.17, 0.1, 0.62, "#F4F4EE"));
  f.push(...box(0, 0, 1.38, 1.15, 0.09, 0.09, "#F4F4EE"), ...cyl(6, 0, 0, 1.56, 0.075, 0.05, 0.14, "#F4F4EE"));
  return f;
}

const make = (id: string, name: string, place_: string, lat: number, lon: number, faces: () => Face[]): Landmark => ({ id, name, place: place_, lat, lon, faces: faces() });

export const LANDMARKS: Landmark[] = [
  make("taj", "Taj Mahal", "India", 27.175, 78.042, taj),
  make("wall", "Great Wall of China", "China", 40.36, 116.02, wall),
  make("petra", "Petra", "Jordan", 30.329, 35.444, petra),
  make("colosseum", "Colosseum", "Italy", 41.89, 12.492, colosseum),
  make("chichen", "Chichén Itzá", "Mexico", 20.683, -88.568, chichen),
  make("machu", "Machu Picchu", "Peru", -13.163, -72.545, machu),
  make("christ", "Christ the Redeemer", "Brazil", -22.952, -43.211, christ),
];

// Illustrative technology metaphors. They mark ideas, not real infrastructure.
export type TechKind = "cloud" | "pipeline" | "compute";
export const TECH: { id: string; kind: TechKind; name: string; note: string; lat: number; lon: number }[] = [
  { id: "cloud", kind: "cloud", name: "Cloud", note: "Illustrative", lat: 39, lon: -77.5 },
  { id: "pipeline", kind: "pipeline", name: "Delivery pipeline", note: "Illustrative", lat: 55, lon: -3 },
  { id: "compute", kind: "compute", name: "AI compute", note: "Illustrative", lat: 1.4, lon: 103.8 },
];
