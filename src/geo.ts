export type LL = { lat: number; lon: number };
export const INDIA = { name: "India", lat: 17.5, lon: 79.5 };
export const USA = { name: "United States", lat: 37.7, lon: -97.3 };

// Illustrative points and routes only. They do not describe real infrastructure.
export const NODES: LL[] = [
  INDIA, USA,
  { lat: 51.5, lon: -0.1 }, { lat: 50.1, lon: 8.7 }, { lat: 1.35, lon: 103.8 }, { lat: 35.7, lon: 139.7 },
  { lat: -33.9, lon: 151.2 }, { lat: -23.5, lon: -46.6 }, { lat: 25.2, lon: 55.3 }, { lat: 40.7, lon: -74 },
  { lat: 37.8, lon: -122.4 }, { lat: -26.2, lon: 28 }, { lat: 43.7, lon: -79.4 },
];
export const ROUTES: [number, number][] = [[0, 8], [8, 3], [3, 2], [2, 9], [9, 1], [1, 10], [0, 4], [4, 5], [4, 6], [2, 7], [3, 11], [9, 12]];

export const CHAPTER_VIEWS = [
  { id: "about", lat: 31, lon: 68, zoom: 1.08 },
  { id: "experience", lat: 28, lon: -92, zoom: 1.05 },
  { id: "work", lat: 30, lon: -28, zoom: 0.95 },
  { id: "contact", lat: 30, lon: 28, zoom: 1.0 },
];
export const OVERVIEW = { lat: 55, lon: -12, zoom: 0.98 };

const rad = Math.PI / 180;
export const toVec = (p: LL): [number, number, number] => [Math.cos(p.lat * rad) * Math.sin(p.lon * rad), Math.sin(p.lat * rad), Math.cos(p.lat * rad) * Math.cos(p.lon * rad)];
export const fromVec = (v: number[]): LL => ({ lat: Math.asin(Math.max(-1, Math.min(1, v[1]))) / rad, lon: Math.atan2(v[0], v[2]) / rad });
export function slerp(a: LL, b: LL, t: number): LL {
  const u = toVec(a), v = toVec(b);
  const d = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])));
  if (d < 1e-6) return a;
  const s = Math.sin(d), k1 = Math.sin((1 - t) * d) / s, k2 = Math.sin(t * d) / s;
  return fromVec([k1 * u[0] + k2 * v[0], k1 * u[1] + k2 * v[1], k1 * u[2] + k2 * v[2]]);
}
export const lerpLon = (a: number, b: number, t: number) => {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * t;
};
